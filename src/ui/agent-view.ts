import type {
  AgentContext,
  ApiSettings,
  ChatMessage,
  ChatMessageError,
  ChatThread,
  DirectoryNode,
  Language,
  LibraryPreset,
  LlmRequestMessage,
  ParsedFile,
  ProviderId,
} from '../types';
import {
  LlmError,
  PROVIDER_PRESETS,
  isSettingsReady,
  providerPreset,
  streamChatCompletion,
  verifyApiSettings,
} from '../core/llm-client';
import {
  createMessage,
  createThread,
  defaultApiSettings,
  deriveThreadTitle,
  loadApiSettings,
  loadApiVerified,
  loadChats,
  saveApiSettings,
  saveApiVerified,
  saveChats,
} from '../core/chat-store';
import { parseAIChat } from '../core/parser';
import {
  buildTreeFromFileList,
  packFilesAsMarkdown,
  readDirectoryRecursive,
} from '../core/fs-packer';
import { writeFilesToDirectory } from '../core/fs-writer';
import { createZipFromFiles, downloadBlob } from '../core/zip-fallback';
import { countDirectoryFiles, hasFileSystemAccess, pickDirectory } from '../core/fs-access';
import { copyText } from '../core/clipboard';
import { FileTreeView } from './tree-view';
import { renderMarkdown, type MarkdownOptions } from './markdown';
import { getLang, t, type Strings } from './i18n';
import { toast } from './notifications';
import { el, icon } from './dom';

const PROVIDER_LABEL_KEYS: Record<ProviderId, keyof Strings> = {
  openai: 'providerOpenai',
  anthropic: 'providerAnthropic',
  gemini: 'providerGemini',
  deepseek: 'providerDeepseek',
  qwen: 'providerQwen',
  xai: 'providerXai',
  mistral: 'providerMistral',
  groq: 'providerGroq',
  openrouter: 'providerOpenrouter',
  ollama: 'providerOllama',
  custom: 'providerCustom',
};

const TIME_LOCALES: Record<Language, string> = {
  en: 'en-US',
  ru: 'ru-RU',
  zh: 'zh-CN',
  es: 'es-ES',
  fr: 'fr-FR',
  ar: 'ar-EG',
};

const MAX_HISTORY = 60;
const DETECTED_PREVIEW_LIMIT = 6000;
const SETTINGS_CLOSE_DELAY = 220;

interface AgentDom {
  threadList: HTMLElement;
  messages: HTMLElement;
  input: HTMLTextAreaElement;
  sendBtn: HTMLButtonElement;
  status: HTMLElement;
  attachBtn: HTMLButtonElement;
  attachLabel: HTMLElement;
  settingsBtn: HTMLButtonElement;
  contextRow: HTMLElement;
  contextLabel: HTMLElement;
  contextRemove: HTMLButtonElement;
  systemRow: HTMLElement;
  systemLabel: HTMLElement;
  systemClear: HTMLButtonElement;
  newChatBtn: HTMLButtonElement;
  folderInput: HTMLInputElement;
}

interface SettingsDom {
  overlay: HTMLElement;
  dialog: HTMLElement;
  closeBtn: HTMLButtonElement;
  cancelBtn: HTMLButtonElement;
  saveBtn: HTMLButtonElement;
  resetBtn: HTMLButtonElement;
  errorBox: HTMLElement;
  provider: HTMLSelectElement;
  baseUrl: HTMLInputElement;
  apiKey: HTMLInputElement;
  keyToggle: HTMLButtonElement;
  model: HTMLInputElement;
  systemPrompt: HTMLTextAreaElement;
}

function miniBtn(iconName: string, label: string): HTMLButtonElement {
  const button = el('button', 'agent-mini-btn');
  button.type = 'button';
  button.setAttribute('aria-label', label);
  button.title = label;
  button.appendChild(icon(iconName));
  return button;
}

function toErrorInfo(err: unknown): ChatMessageError {
  if (err instanceof LlmError) return { code: err.code, detail: err.message };
  return { code: 'unknown', detail: err instanceof Error ? err.message : String(err) };
}

function formatTime(timestamp: number): string {
  try {
    return new Date(timestamp).toLocaleTimeString(TIME_LOCALES[getLang()], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function settingsField(labelKey: keyof Strings, labelFor: string, control: HTMLElement): HTMLElement {
  const field = el('div', 'agent-field');
  const label = el('label', 'agent-field-label');
  label.htmlFor = labelFor;
  label.dataset.i18n = labelKey;
  label.textContent = t(labelKey);
  field.append(label, control);
  return field;
}

function buildAgentDom(container: HTMLElement): AgentDom {
  const layout = el('div', 'agent-layout');
  const sidebar = el('aside', 'agent-sidebar');
  const sideHead = el('div', 'agent-sidebar-head');
  const sideTitle = el('span', 'agent-sidebar-title');
  sideTitle.dataset.i18n = 'agentChatsTitle';
  sideTitle.textContent = t('agentChatsTitle');
  const newChatBtn = el('button', 'icon-btn agent-new-chat');
  newChatBtn.type = 'button';
  newChatBtn.dataset.i18nAria = 'agentNewChat';
  newChatBtn.dataset.i18nTitle = 'agentNewChat';
  newChatBtn.setAttribute('aria-label', t('agentNewChat'));
  newChatBtn.title = t('agentNewChat');
  newChatBtn.appendChild(icon('plus'));
  sideHead.append(sideTitle, newChatBtn);
  const threadList = el('div', 'agent-thread-list');
  sidebar.append(sideHead, threadList);
  const main = el('div', 'agent-main');
  const messages = el('div', 'agent-messages');
  const composer = el('div', 'agent-composer');
  const contextRow = el('div', 'agent-context-row');
  contextRow.hidden = true;
  const contextBadge = el('span', 'agent-badge');
  contextBadge.appendChild(icon('folder'));
  const contextLabel = el('span', 'agent-badge-label');
  const contextRemove = el('button', 'agent-badge-remove');
  contextRemove.type = 'button';
  contextRemove.dataset.i18nAria = 'agentDetachFolder';
  contextRemove.setAttribute('aria-label', t('agentDetachFolder'));
  contextRemove.appendChild(icon('close'));
  contextBadge.append(contextLabel, contextRemove);
  contextRow.appendChild(contextBadge);
  const systemRow = el('div', 'agent-context-row');
  systemRow.hidden = true;
  const systemBadge = el('span', 'agent-badge agent-badge-system');
  systemBadge.appendChild(icon('spark'));
  const systemLabel = el('span', 'agent-badge-label');
  systemLabel.dataset.i18n = 'agentSystemPromptChip';
  systemLabel.textContent = t('agentSystemPromptChip');
  const systemClear = el('button', 'agent-badge-remove');
  systemClear.type = 'button';
  systemClear.dataset.i18nAria = 'agentSystemPromptClear';
  systemClear.setAttribute('aria-label', t('agentSystemPromptClear'));
  systemClear.appendChild(icon('close'));
  systemBadge.append(systemLabel, systemClear);
  systemRow.appendChild(systemBadge);
  const input = el('textarea', 'agent-input');
  input.rows = 3;
  input.spellcheck = false;
  input.dataset.i18nPlaceholder = 'agentComposerPlaceholder';
  input.placeholder = t('agentComposerPlaceholder');
  const bar = el('div', 'agent-composer-bar');
  const attachBtn = el('button', 'pill-btn');
  attachBtn.type = 'button';
  attachBtn.hidden = true;
  attachBtn.appendChild(icon('folder'));
  const attachLabel = el('span', 'agent-btn-label');
  attachLabel.dataset.i18n = 'agentAttachFolder';
  attachLabel.textContent = t('agentAttachFolder');
  attachBtn.appendChild(attachLabel);
  const settingsBtn = el('button', 'pill-btn');
  settingsBtn.type = 'button';
  settingsBtn.hidden = true;
  settingsBtn.appendChild(icon('sliders'));
  const settingsLabel = el('span', 'agent-btn-label');
  settingsLabel.dataset.i18n = 'agentSettings';
  settingsLabel.textContent = t('agentSettings');
  settingsBtn.appendChild(settingsLabel);
  const spacer = el('span', 'agent-composer-spacer');
  const status = el('span', 'agent-status');
  status.hidden = true;
  const sendBtn = el('button', 'send-btn agent-send');
  sendBtn.type = 'button';
  sendBtn.appendChild(icon('send'));
  sendBtn.setAttribute('aria-label', t('agentSend'));
  bar.append(attachBtn, settingsBtn, spacer, status, sendBtn);
  composer.append(contextRow, systemRow, input, bar);
  main.append(messages, composer);
  layout.append(sidebar, main);
  const folderInput = document.createElement('input');
  folderInput.type = 'file';
  folderInput.className = 'folder-fallback-input';
  folderInput.setAttribute('webkitdirectory', '');
  folderInput.multiple = true;
  folderInput.hidden = true;
  folderInput.tabIndex = -1;
  folderInput.setAttribute('aria-hidden', 'true');
  container.replaceChildren(layout, folderInput);
  return {
    threadList,
    messages,
    input,
    sendBtn,
    status,
    attachBtn,
    attachLabel,
    settingsBtn,
    contextRow,
    contextLabel,
    contextRemove,
    systemRow,
    systemLabel,
    systemClear,
    newChatBtn,
    folderInput,
  };
}

function buildSettingsDom(): SettingsDom {
  const overlay = el('div', 'modal-overlay agent-settings-overlay');
  overlay.hidden = true;
  const dialog = el('div', 'agent-settings');
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'agent-settings-title');
  const head = el('div', 'agent-settings-head');
  const title = el('h2', 'agent-settings-title');
  title.id = 'agent-settings-title';
  title.dataset.i18n = 'agentSettingsTitle';
  title.textContent = t('agentSettingsTitle');
  const closeBtn = el('button', 'icon-btn');
  closeBtn.type = 'button';
  closeBtn.dataset.i18nAria = 'agentSettingsClose';
  closeBtn.setAttribute('aria-label', t('agentSettingsClose'));
  closeBtn.appendChild(icon('close'));
  head.append(title, closeBtn);
  const body = el('div', 'agent-settings-body');
  const note = el('p', 'agent-settings-note');
  note.dataset.i18n = 'agentSettingsHint';
  note.textContent = t('agentSettingsHint');
  body.appendChild(note);
  const provider = el('select', 'select');
  provider.id = 'agent-provider';
  for (const preset of PROVIDER_PRESETS) {
    const option = document.createElement('option');
    option.value = preset.id;
    const key = PROVIDER_LABEL_KEYS[preset.id];
    option.dataset.i18n = key;
    option.textContent = t(key);
    provider.appendChild(option);
  }
  body.appendChild(settingsField('agentProvider', 'agent-provider', provider));
  const baseUrl = el('input', 'agent-input-text');
  baseUrl.id = 'agent-base-url';
  baseUrl.type = 'text';
  baseUrl.setAttribute('inputmode', 'url');
  baseUrl.autocomplete = 'off';
  baseUrl.spellcheck = false;
  body.appendChild(settingsField('agentBaseUrl', 'agent-base-url', baseUrl));
  const keyRow = el('div', 'agent-key-row');
  const apiKey = el('input', 'agent-input-text');
  apiKey.id = 'agent-api-key';
  apiKey.type = 'password';
  apiKey.autocomplete = 'off';
  apiKey.spellcheck = false;
  apiKey.dataset.i18nPlaceholder = 'agentApiKeyPlaceholder';
  apiKey.placeholder = t('agentApiKeyPlaceholder');
  const keyToggle = el('button', 'btn btn-ghost agent-key-toggle');
  keyToggle.type = 'button';
  keyToggle.setAttribute('aria-label', t('agentShowKey'));
  keyToggle.appendChild(icon('eye'));
  keyRow.append(apiKey, keyToggle);
  body.appendChild(settingsField('agentApiKey', 'agent-api-key', keyRow));
  const model = el('input', 'agent-input-text');
  model.id = 'agent-model';
  model.type = 'text';
  model.autocomplete = 'off';
  model.spellcheck = false;
  body.appendChild(settingsField('agentModel', 'agent-model', model));
  const systemPrompt = el('textarea', 'agent-input-text agent-system-input');
  systemPrompt.id = 'agent-system-prompt';
  systemPrompt.rows = 3;
  systemPrompt.spellcheck = false;
  systemPrompt.dataset.i18nPlaceholder = 'agentSystemPromptPlaceholder';
  systemPrompt.placeholder = t('agentSystemPromptPlaceholder');
  body.appendChild(settingsField('agentSystemPrompt', 'agent-system-prompt', systemPrompt));
  const errorBox = el('p', 'agent-settings-error');
  errorBox.hidden = true;
  errorBox.setAttribute('role', 'alert');
  const actions = el('div', 'agent-settings-actions');
  const resetBtn = el('button', 'btn btn-ghost btn-warn agent-reset');
  resetBtn.type = 'button';
  resetBtn.dataset.i18n = 'agentReset';
  resetBtn.textContent = t('agentReset');
  resetBtn.hidden = true;
  const cancelBtn = el('button', 'btn btn-ghost');
  cancelBtn.type = 'button';
  cancelBtn.dataset.i18n = 'agentCancel';
  cancelBtn.textContent = t('agentCancel');
  const saveBtn = el('button', 'btn btn-primary');
  saveBtn.type = 'button';
  saveBtn.dataset.i18n = 'agentSettingsSave';
  saveBtn.textContent = t('agentSettingsSave');
  actions.append(resetBtn, cancelBtn, saveBtn);
  dialog.append(head, body, errorBox, actions);
  overlay.appendChild(dialog);
  document.body.appendChild(overlay);
  return {
    overlay,
    dialog,
    closeBtn,
    cancelBtn,
    saveBtn,
    resetBtn,
    errorBox,
    provider,
    baseUrl,
    apiKey,
    keyToggle,
    model,
    systemPrompt,
  };
}

export class AgentView {
  private readonly dom: AgentDom;
  private readonly settingsDom: SettingsDom;
  private threads: ChatThread[];
  private activeId: string;
  private settings: ApiSettings;
  private settingsVerified: boolean;
  private verifying = false;
  private verifyController: AbortController | null = null;
  private readonly contexts = new Map<string, AgentContext>();
  private readonly fileCache = new Map<string, ParsedFile[]>();
  private controller: AbortController | null = null;
  private streamingMessageId: string | null = null;
  private streamBody: HTMLElement | null = null;
  private streamBuffer = '';
  private autoScroll = true;
  private renamingId: string | null = null;
  private pendingDeleteId: string | null = null;
  private settingsOpen = false;
  private settingsCloseTimer: number | null = null;
  private settingsLastFocus: HTMLElement | null = null;
  private settingsBackdropPressed = false;
  private keyVisible = false;

  constructor(container: HTMLElement) {
    this.settings = loadApiSettings();
    this.settingsVerified = loadApiVerified() && isSettingsReady(this.settings);
    this.threads = loadChats();
    if (this.threads.length === 0) {
      this.threads.push(createThread(''));
      this.persist();
    }
    this.activeId = this.threads[0].id;
    this.dom = buildAgentDom(container);
    this.settingsDom = buildSettingsDom();
    this.dom.newChatBtn.addEventListener('click', () => this.createChat());
    this.dom.attachBtn.addEventListener('click', () => {
      void this.attachFolder();
    });
    this.dom.settingsBtn.addEventListener('click', () => this.openSettings());
    this.dom.contextRemove.addEventListener('click', () => {
      this.contexts.delete(this.activeId);
      this.updateComposerMeta();
    });
    this.dom.systemClear.addEventListener('click', () => {
      const thread = this.activeThread();
      thread.systemPrompt = '';
      thread.updatedAt = Date.now();
      this.persist();
      this.updateComposerMeta();
      toast(t('agentSystemPromptCleared'), 'info');
    });
    this.dom.input.addEventListener('input', () => this.syncSendState());
    this.dom.input.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
      event.preventDefault();
      if (this.controller) return;
      void this.send();
    });
    this.dom.sendBtn.addEventListener('click', () => {
      void this.send();
    });
    this.dom.messages.addEventListener('scroll', () => {
      this.autoScroll = this.isNearBottom();
    });
    this.dom.folderInput.addEventListener('change', () => {
      void this.handleFallbackFolder();
    });
    const sd = this.settingsDom;
    sd.closeBtn.addEventListener('click', () => this.closeSettings());
    sd.cancelBtn.addEventListener('click', () => this.closeSettings());
    sd.saveBtn.addEventListener('click', () => {
      void this.saveSettings();
    });
    sd.resetBtn.addEventListener('click', () => this.resetSettings());
    sd.provider.addEventListener('change', () => this.applyProviderSelection());
    sd.keyToggle.addEventListener('click', () => this.toggleKeyVisibility());
    sd.overlay.addEventListener('pointerdown', (event) => {
      this.settingsBackdropPressed = event.target === sd.overlay;
    });
    sd.overlay.addEventListener('click', (event) => {
      if (this.settingsBackdropPressed && event.target === sd.overlay) this.closeSettings();
      this.settingsBackdropPressed = false;
    });
    document.addEventListener('keydown', (event) => this.handleGlobalKeydown(event));
    this.renderThreads();
    this.renderMessages();
    this.updateComposerMeta();
    this.syncSendState();
  }

  refreshLanguage(): void {
    this.renderThreads();
    this.renderMessages('preserve');
    this.updateComposerMeta();
    this.syncSendState();
    this.syncProviderPlaceholders();
    this.settingsDom.keyToggle.setAttribute(
      'aria-label',
      t(this.keyVisible ? 'agentHideKey' : 'agentShowKey'),
    );
    if (this.verifying) this.settingsDom.saveBtn.textContent = t('agentVerifying');
  }

  startWithPreset(preset: LibraryPreset): void {
    const locale = preset.locales[getLang()];
    this.createChat(locale.prompt, locale.title);
  }

  private persist(): void {
    if (!saveChats(this.threads)) toast(t('agentStorageError'), 'warning');
  }

  private isVerified(): boolean {
    return this.settingsVerified && isSettingsReady(this.settings);
  }

  private activeThread(): ChatThread {
    const thread = this.threads.find((entry) => entry.id === this.activeId);
    if (thread) return thread;
    this.activeId = this.threads[0].id;
    return this.threads[0];
  }

  private createChat(systemPrompt = '', title = ''): void {
    const thread = createThread(title, systemPrompt);
    this.threads.unshift(thread);
    this.activeId = thread.id;
    this.renamingId = null;
    this.pendingDeleteId = null;
    this.persist();
    this.renderThreads();
    this.renderMessages();
    this.updateComposerMeta();
    this.syncSendState();
    this.dom.input.focus();
  }

  private switchChat(id: string): void {
    if (id === this.activeId) return;
    this.activeId = id;
    this.renamingId = null;
    this.pendingDeleteId = null;
    this.renderThreads();
    this.renderMessages();
    this.updateComposerMeta();
    this.syncSendState();
  }

  private deleteChat(id: string): void {
    const thread = this.threads.find((entry) => entry.id === id);
    if (!thread) return;
    if (
      this.controller &&
      this.streamingMessageId &&
      thread.messages.some((message) => message.id === this.streamingMessageId)
    ) {
      this.controller.abort();
    }
    for (const message of thread.messages) this.fileCache.delete(message.id);
    this.contexts.delete(id);
    this.threads = this.threads.filter((entry) => entry.id !== id);
    if (this.threads.length === 0) this.threads.push(createThread(''));
    if (this.activeId === id) this.activeId = this.threads[0].id;
    this.pendingDeleteId = null;
    this.renamingId = null;
    this.persist();
    this.renderThreads();
    this.renderMessages();
    this.updateComposerMeta();
    this.syncSendState();
    toast(t('agentChatDeleted'), 'info');
  }

  private renderThreads(): void {
    this.dom.threadList.replaceChildren();
    const settingsReady = this.isVerified();
    for (const thread of this.threads) {
      if (!settingsReady && thread.messages.length === 0) continue;
      const item = el('div', `agent-thread${thread.id === this.activeId ? ' active' : ''}`);
      if (this.renamingId === thread.id) {
        const row = el('div', 'agent-thread-rename-row');
        const input = el('input', 'agent-thread-input');
        input.type = 'text';
        input.value = thread.title;
        input.maxLength = 80;
        input.setAttribute('aria-label', t('agentRenameChat'));
        const save = miniBtn('check', t('agentRenameSave'));
        const cancel = miniBtn('close', t('agentRenameCancel'));
        const commit = (): void => {
          const value = input.value.trim();
          this.renamingId = null;
          if (value) {
            thread.title = value;
            thread.updatedAt = Date.now();
            this.persist();
          }
          this.renderThreads();
        };
        save.addEventListener('click', commit);
        cancel.addEventListener('click', () => {
          this.renamingId = null;
          this.renderThreads();
        });
        input.addEventListener('keydown', (event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            commit();
          } else if (event.key === 'Escape') {
            event.stopPropagation();
            this.renamingId = null;
            this.renderThreads();
          }
        });
        row.append(input, save, cancel);
        item.appendChild(row);
      } else {
        const main = el('button', 'agent-thread-main');
        main.type = 'button';
        const title = el('span', 'agent-thread-title');
        title.textContent = thread.title || t('agentNewChat');
        const meta = el('span', 'agent-thread-meta');
        meta.textContent = t('agentMessagesCount', { n: thread.messages.length });
        main.append(title, meta);
        main.addEventListener('click', () => this.switchChat(thread.id));
        item.appendChild(main);
        if (this.pendingDeleteId === thread.id) {
          const confirmRow = el('div', 'agent-thread-confirm');
          const question = el('span', 'agent-thread-confirm-text');
          question.textContent = t('agentDeleteConfirm');
          const yes = miniBtn('check', t('agentConfirmDelete'));
          yes.classList.add('agent-mini-danger');
          const no = miniBtn('close', t('agentCancel'));
          yes.addEventListener('click', () => this.deleteChat(thread.id));
          no.addEventListener('click', () => {
            this.pendingDeleteId = null;
            this.renderThreads();
          });
          confirmRow.append(question, yes, no);
          item.appendChild(confirmRow);
        } else {
          const actions = el('div', 'agent-thread-actions');
          const rename = miniBtn('pencil', t('agentRenameChat'));
          rename.addEventListener('click', () => {
            this.renamingId = thread.id;
            this.pendingDeleteId = null;
            this.renderThreads();
          });
          const remove = miniBtn('trash', t('agentDeleteChat'));
          remove.classList.add('agent-mini-danger');
          remove.addEventListener('click', () => {
            this.pendingDeleteId = thread.id;
            this.renamingId = null;
            this.renderThreads();
          });
          actions.append(rename, remove);
          item.appendChild(actions);
        }
      }
      this.dom.threadList.appendChild(item);
    }
    if (this.dom.threadList.children.length === 0) {
      const empty = el('p', 'agent-thread-empty');
      empty.dataset.i18n = 'agentThreadsEmpty';
      empty.textContent = t('agentThreadsEmpty');
      this.dom.threadList.appendChild(empty);
    }
    if (this.renamingId) {
      const input = this.dom.threadList.querySelector<HTMLInputElement>('.agent-thread-input');
      if (input) {
        input.focus();
        input.select();
      }
    }
  }

  private isNearBottom(): boolean {
    const box = this.dom.messages;
    return box.scrollHeight - box.scrollTop - box.clientHeight < 80;
  }

  private renderMessages(scroll: 'bottom' | 'preserve' = 'bottom'): void {
    const previousTop = this.dom.messages.scrollTop;
    const stick = scroll === 'bottom' || this.isNearBottom();
    this.streamBody = null;
    const thread = this.activeThread();
    this.dom.messages.replaceChildren();
    if (thread.messages.length === 0) {
      this.dom.messages.appendChild(this.renderEmptyState());
    } else {
      for (const message of thread.messages) {
        this.dom.messages.appendChild(this.renderMessage(message));
      }
    }
    if (stick) {
      this.dom.messages.scrollTop = this.dom.messages.scrollHeight;
      this.autoScroll = true;
    } else {
      this.dom.messages.scrollTop = previousTop;
    }
  }

  private renderEmptyState(): HTMLElement {
    const box = el('div', 'agent-empty');
    if (!this.isVerified()) {
      const bot = document.createElement('img');
      bot.className = 'agent-empty-bot';
      bot.src = `${import.meta.env.BASE_URL}image/agent/sad-bot.svg`;
      bot.alt = '';
      bot.draggable = false;
      const caption = el('p', 'agent-empty-caption');
      caption.dataset.i18n = 'agentWaitingKey';
      caption.textContent = t('agentWaitingKey');
      const cta = el('button', 'btn btn-primary');
      cta.type = 'button';
      cta.dataset.i18n = 'agentOpenSettings';
      cta.textContent = t('agentOpenSettings');
      cta.addEventListener('click', () => this.openSettings());
      box.append(bot, caption, cta);
      return box;
    }
    const glyph = el('span', 'agent-empty-icon');
    glyph.appendChild(icon('spark'));
    const title = el('h3', 'agent-empty-title');
    title.dataset.i18n = 'agentReadyTitle';
    title.textContent = t('agentReadyTitle');
    const hint = el('p', 'agent-empty-hint');
    hint.dataset.i18n = 'agentReadyHint';
    hint.textContent = t('agentReadyHint');
    box.append(glyph, title, hint);
    return box;
  }

  private markdownOptions(): MarkdownOptions {
    return {
      copyLabel: t('previewCopy'),
      copiedLabel: t('mdCopied'),
      failedLabel: t('mdCopyFailed'),
      onCopy: (text) => copyText(text),
    };
  }

  private filesFor(message: ChatMessage): ParsedFile[] {
    const cached = this.fileCache.get(message.id);
    if (cached) return cached;
    const files = parseAIChat(message.content);
    this.fileCache.set(message.id, files);
    return files;
  }

  private errorText(info: ChatMessageError): string {
    switch (info.code) {
      case 'settings':
        return t('agentErrorMissingSettings');
      case 'http':
        return t('agentErrorHttp', { detail: info.detail || '—' });
      case 'network':
        return info.detail ? `${t('agentErrorNetwork')} (${info.detail})` : t('agentErrorNetwork');
      case 'empty':
        return t('agentErrorEmpty');
      default:
        return t('agentErrorUnknown', { detail: info.detail || '—' });
    }
  }

  private renderMessage(message: ChatMessage): HTMLElement {
    const wrap = el('div', `agent-message agent-message-${message.role}`);
    const head = el('div', 'agent-message-head');
    const role = el('span', 'agent-message-role');
    role.textContent = t(message.role === 'user' ? 'agentRoleYou' : 'agentRoleAssistant');
    const time = el('span', 'agent-message-time');
    time.textContent = formatTime(message.createdAt);
    head.append(role, time);
    wrap.appendChild(head);
    if (message.error) {
      const errorBox = el('div', 'agent-message-error');
      errorBox.textContent = this.errorText(message.error);
      wrap.appendChild(errorBox);
    }
    const isStreaming = message.id === this.streamingMessageId;
    if (message.role === 'assistant' && !isStreaming && message.content.trim()) {
      wrap.appendChild(renderMarkdown(message.content, this.markdownOptions()));
      const files = this.filesFor(message);
      if (files.length > 0) wrap.appendChild(this.renderDetectedCard(files));
    } else if (isStreaming || message.content.trim()) {
      const plain = el('div', 'agent-message-plain');
      plain.textContent = isStreaming && !message.content ? '…' : message.content;
      if (isStreaming) this.streamBody = plain;
      wrap.appendChild(plain);
    }
    return wrap;
  }

  private renderDetectedCard(files: ParsedFile[]): HTMLElement {
    const card = el('div', 'detected-card');
    const head = el('div', 'detected-head');
    const glyph = el('span', 'detected-icon');
    glyph.appendChild(icon('file'));
    const title = el('span', 'detected-title');
    title.textContent = t('agentDetectedFiles');
    const count = el('span', 'detected-count');
    head.append(glyph, title, count);
    const treeBox = el('div', 'detected-tree');
    const preview = el('div', 'detected-preview');
    preview.hidden = true;
    const previewHead = el('div', 'detected-preview-head');
    const previewPath = el('span', 'detected-preview-path');
    const hideBtn = miniBtn('close', t('agentPreviewHide'));
    hideBtn.addEventListener('click', () => {
      preview.hidden = true;
    });
    previewHead.append(previewPath, hideBtn);
    const previewCode = el('pre', 'detected-preview-code');
    preview.append(previewHead, previewCode);
    const actions = el('div', 'detected-actions');
    const writeBtn = el('button', 'btn btn-primary');
    writeBtn.type = 'button';
    writeBtn.textContent = t('writeToFolder');
    const zipBtn = el('button', 'btn btn-secondary');
    zipBtn.type = 'button';
    zipBtn.textContent = t('downloadZip');
    actions.append(writeBtn, zipBtn);
    const tree = new FileTreeView(treeBox, {
      onFileClick: (file) => {
        previewPath.textContent = file.path;
        let content = file.content;
        if (content.length > DETECTED_PREVIEW_LIMIT) {
          content = `${content.slice(0, DETECTED_PREVIEW_LIMIT)}\n\n… ${t('previewTruncated')}`;
        }
        previewCode.textContent = content;
        preview.hidden = false;
      },
      onSelectionChange: () => {
        const selected = tree.getSelectedCount();
        count.textContent = t('agentDetectedCount', { n: selected });
        writeBtn.disabled = selected === 0;
        zipBtn.disabled = selected === 0;
      },
    });
    tree.setFiles(files);
    count.textContent = t('agentDetectedCount', { n: files.length });
    writeBtn.addEventListener('click', () => {
      void this.writeDetected(tree, files, writeBtn);
    });
    zipBtn.addEventListener('click', () => {
      void this.zipDetected(tree, files);
    });
    card.append(head, treeBox, preview, actions);
    return card;
  }

  private async writeDetected(
    tree: FileTreeView,
    files: ParsedFile[],
    button: HTMLButtonElement,
  ): Promise<void> {
    if (tree.getSelectedCount() === 0) {
      toast(t('nothingSelected'), 'warning');
      return;
    }
    if (!hasFileSystemAccess()) {
      toast(t('browserUnsupported'), 'error', { duration: 6000 });
      return;
    }
    let handle: FileSystemDirectoryHandle | null;
    try {
      handle = await pickDirectory('readwrite');
    } catch (err) {
      toast(t('writeError'), 'error');
      console.error(err);
      return;
    }
    if (!handle) return;
    button.disabled = true;
    try {
      const result = await writeFilesToDirectory(handle, files);
      if (result.written > 0) toast(t('writeSuccess', { n: result.written }), 'success');
      else toast(t('writeError'), 'error');
      if (result.errors.length > 0) console.warn(result.errors);
    } catch (err) {
      toast(t('writeError'), 'error');
      console.error(err);
    } finally {
      button.disabled = tree.getSelectedCount() === 0;
    }
  }

  private async zipDetected(tree: FileTreeView, files: ParsedFile[]): Promise<void> {
    if (tree.getSelectedCount() === 0) {
      toast(t('nothingSelected'), 'warning');
      return;
    }
    try {
      const blob = await createZipFromFiles(files);
      downloadBlob(blob, 'ai-chat2fs-agent.zip');
      toast(t('zipReady'), 'success');
    } catch (err) {
      toast(t('zipError'), 'error');
      console.error(err);
    }
  }

  private updateComposerMeta(): void {
    const thread = this.activeThread();
    const context = this.contexts.get(thread.id);
    const verified = this.isVerified();
    this.dom.attachBtn.hidden = !verified;
    this.dom.settingsBtn.hidden = !verified;
    if (context && verified) {
      this.dom.contextLabel.textContent = t('agentContextBadge', {
        folder: context.folderName,
        n: context.fileCount,
      });
      this.dom.contextRow.hidden = false;
    } else {
      this.dom.contextRow.hidden = true;
    }
    if (thread.systemPrompt.trim()) {
      this.dom.systemLabel.title = thread.systemPrompt;
      this.dom.systemRow.hidden = false;
    } else {
      this.dom.systemRow.hidden = true;
    }
  }

  private syncSendState(): void {
    const streaming = this.controller !== null;
    this.dom.sendBtn.replaceChildren(icon(streaming ? 'stop' : 'send'));
    this.dom.sendBtn.setAttribute('aria-label', t(streaming ? 'agentStop' : 'agentSend'));
    this.dom.sendBtn.disabled = !streaming && this.dom.input.value.trim().length === 0;
    this.dom.status.hidden = !streaming;
    if (streaming) this.dom.status.textContent = t('agentStreaming');
  }

  private async attachFolder(): Promise<void> {
    if (!hasFileSystemAccess()) {
      this.dom.folderInput.value = '';
      this.dom.folderInput.click();
      return;
    }
    let handle: FileSystemDirectoryHandle | null;
    try {
      handle = await pickDirectory('read');
    } catch (err) {
      toast(t('readingError'), 'error');
      console.error(err);
      return;
    }
    if (!handle) return;
    const picked = handle;
    await this.loadContext(this.activeId, async () => ({
      tree: await readDirectoryRecursive(picked),
      name: picked.name,
    }));
  }

  private async handleFallbackFolder(): Promise<void> {
    const list = this.dom.folderInput.files;
    if (!list || list.length === 0) return;
    await this.loadContext(this.activeId, async () => {
      const tree = buildTreeFromFileList(list);
      return { tree, name: tree.name };
    });
    this.dom.folderInput.value = '';
  }

  private async loadContext(
    threadId: string,
    read: () => Promise<{ tree: DirectoryNode; name: string }>,
  ): Promise<void> {
    this.dom.attachBtn.disabled = true;
    this.dom.attachLabel.textContent = t('readingFolder');
    try {
      const { tree, name } = await read();
      const count = countDirectoryFiles(tree);
      if (count === 0) {
        toast(t('folderFallbackEmpty'), 'warning', { duration: 5000 });
        return;
      }
      const markdown = await packFilesAsMarkdown(tree);
      this.contexts.set(threadId, { folderName: name, fileCount: count, markdown });
      if (this.activeId === threadId) this.updateComposerMeta();
      toast(t('agentContextAttached', { folder: name, n: count }), 'success');
    } catch (err) {
      toast(t('readingError'), 'error');
      console.error(err);
    } finally {
      this.dom.attachBtn.disabled = false;
      this.dom.attachLabel.textContent = t('agentAttachFolder');
    }
  }

  private buildRequestMessages(thread: ChatThread): LlmRequestMessage[] {
    const list: LlmRequestMessage[] = [];
    const system = thread.systemPrompt.trim() || this.settings.systemPrompt.trim();
    if (system) list.push({ role: 'system', content: system });
    const context = this.contexts.get(thread.id);
    if (context) {
      list.push({
        role: 'system',
        content: `Local project context (folder: ${context.folderName}). Treat it as the primary source of truth.\n\n${context.markdown}`,
      });
    }
    const history = thread.messages.filter(
      (message) => message.id !== this.streamingMessageId && message.content.trim().length > 0,
    );
    for (const message of history.slice(-MAX_HISTORY)) {
      list.push({ role: message.role, content: message.content });
    }
    return list;
  }

  private async send(): Promise<void> {
    if (this.controller) {
      this.controller.abort();
      return;
    }
    const text = this.dom.input.value.trim();
    if (!text) return;
    if (!this.isVerified()) {
      toast(t('agentErrorMissingSettings'), 'warning', { duration: 5000 });
      this.openSettings();
      return;
    }
    const thread = this.activeThread();
    thread.messages.push(createMessage('user', text));
    if (!thread.title) thread.title = deriveThreadTitle(text);
    const assistant = createMessage('assistant', '');
    thread.messages.push(assistant);
    thread.updatedAt = Date.now();
    this.streamingMessageId = assistant.id;
    this.streamBuffer = '';
    this.dom.input.value = '';
    const requestMessages = this.buildRequestMessages(thread);
    const controller = new AbortController();
    this.controller = controller;
    this.persist();
    this.renderThreads();
    this.renderMessages();
    this.syncSendState();
    try {
      const full = await streamChatCompletion({
        settings: this.settings,
        messages: requestMessages,
        signal: controller.signal,
        onToken: (delta) => {
          this.streamBuffer += delta;
          assistant.content = this.streamBuffer;
          if (this.activeId === thread.id && this.streamBody) {
            this.streamBody.textContent = this.streamBuffer;
            if (this.autoScroll) this.dom.messages.scrollTop = this.dom.messages.scrollHeight;
          }
        },
      });
      assistant.content = full;
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        assistant.content = this.streamBuffer;
        if (!assistant.content.trim()) {
          thread.messages = thread.messages.filter((message) => message.id !== assistant.id);
        }
        toast(t('agentStopped'), 'info');
      } else {
        assistant.content = this.streamBuffer;
        assistant.error = toErrorInfo(err);
      }
    } finally {
      this.controller = null;
      this.streamingMessageId = null;
      this.streamBody = null;
      thread.updatedAt = Date.now();
      this.fileCache.delete(assistant.id);
      this.persist();
      this.renderThreads();
      if (this.activeId === thread.id) this.renderMessages('preserve');
      this.syncSendState();
    }
  }

  private currentProviderId(): ProviderId {
    return (
      PROVIDER_PRESETS.find((preset) => preset.id === this.settingsDom.provider.value)?.id ??
      'custom'
    );
  }

  private syncProviderPlaceholders(): void {
    const preset = providerPreset(this.currentProviderId());
    this.settingsDom.baseUrl.placeholder = preset.baseUrl || t('agentBaseUrlPlaceholder');
    this.settingsDom.model.placeholder = preset.defaultModel || t('agentModelPlaceholder');
  }

  private applyProviderSelection(): void {
    const preset = providerPreset(this.currentProviderId());
    if (preset.id !== 'custom') {
      this.settingsDom.baseUrl.value = preset.baseUrl;
      this.settingsDom.model.value = preset.defaultModel;
    }
    this.syncProviderPlaceholders();
  }

  private toggleKeyVisibility(): void {
    this.keyVisible = !this.keyVisible;
    this.settingsDom.apiKey.type = this.keyVisible ? 'text' : 'password';
    this.settingsDom.keyToggle.setAttribute(
      'aria-label',
      t(this.keyVisible ? 'agentHideKey' : 'agentShowKey'),
    );
  }

  private showSettingsError(message: string): void {
    const box = this.settingsDom.errorBox;
    box.textContent = message;
    box.hidden = false;
  }

  private hideSettingsError(): void {
    const box = this.settingsDom.errorBox;
    box.textContent = '';
    box.hidden = true;
  }

  private setSettingsBusy(busy: boolean): void {
    const sd = this.settingsDom;
    sd.provider.disabled = busy;
    sd.baseUrl.disabled = busy;
    sd.apiKey.disabled = busy;
    sd.keyToggle.disabled = busy;
    sd.model.disabled = busy;
    sd.systemPrompt.disabled = busy;
    sd.saveBtn.disabled = busy;
    sd.resetBtn.disabled = busy;
    sd.saveBtn.textContent = t(busy ? 'agentVerifying' : 'agentSettingsSave');
  }

  private openSettings(): void {
    if (this.verifying) return;
    if (this.settingsCloseTimer !== null) {
      window.clearTimeout(this.settingsCloseTimer);
      this.settingsCloseTimer = null;
    }
    const sd = this.settingsDom;
    sd.provider.value = this.settings.provider;
    sd.baseUrl.value = this.settings.baseUrl;
    sd.apiKey.value = this.settings.apiKey;
    sd.apiKey.type = 'password';
    this.keyVisible = false;
    sd.keyToggle.setAttribute('aria-label', t('agentShowKey'));
    sd.model.value = this.settings.model;
    sd.systemPrompt.value = this.settings.systemPrompt;
    sd.resetBtn.hidden = !this.settingsVerified;
    this.hideSettingsError();
    this.syncProviderPlaceholders();
    if (!sd.overlay.hidden && sd.overlay.classList.contains('modal-open')) return;
    this.settingsLastFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    sd.overlay.hidden = false;
    void sd.overlay.offsetHeight;
    sd.overlay.classList.add('modal-open');
    this.settingsOpen = true;
    sd.provider.focus();
  }

  private closeSettings(): void {
    const sd = this.settingsDom;
    if (sd.overlay.hidden || !sd.overlay.classList.contains('modal-open')) return;
    if (this.verifyController) {
      this.verifyController.abort();
      this.verifyController = null;
    }
    sd.overlay.classList.remove('modal-open');
    this.settingsOpen = false;
    if (this.settingsCloseTimer !== null) window.clearTimeout(this.settingsCloseTimer);
    this.settingsCloseTimer = window.setTimeout(() => {
      sd.overlay.hidden = true;
      this.settingsCloseTimer = null;
    }, SETTINGS_CLOSE_DELAY);
    if (this.settingsLastFocus && document.contains(this.settingsLastFocus)) {
      this.settingsLastFocus.focus();
    }
    this.settingsLastFocus = null;
  }

  private async saveSettings(): Promise<void> {
    if (this.verifying) return;
    const sd = this.settingsDom;
    const candidate: ApiSettings = {
      provider: this.currentProviderId(),
      baseUrl: sd.baseUrl.value.trim(),
      apiKey: sd.apiKey.value.trim(),
      model: sd.model.value.trim(),
      systemPrompt: sd.systemPrompt.value.trim(),
    };
    this.hideSettingsError();
    if (!isSettingsReady(candidate)) {
      this.showSettingsError(t('agentErrorMissingSettings'));
      return;
    }
    const controller = new AbortController();
    this.verifyController = controller;
    this.verifying = true;
    this.setSettingsBusy(true);
    try {
      await verifyApiSettings(candidate, controller.signal);
      this.settings = candidate;
      this.settingsVerified = true;
      const stored = saveApiSettings(this.settings) && saveApiVerified(true);
      this.verifying = false;
      this.verifyController = null;
      this.setSettingsBusy(false);
      if (stored) toast(t('agentSettingsVerified'), 'success');
      else toast(t('agentStorageError'), 'warning');
      this.renderThreads();
      this.renderMessages('preserve');
      this.updateComposerMeta();
      this.syncSendState();
      this.closeSettings();
    } catch (err) {
      this.verifying = false;
      this.verifyController = null;
      this.setSettingsBusy(false);
      if (err instanceof DOMException && err.name === 'AbortError') return;
      this.showSettingsError(this.errorText(toErrorInfo(err)));
      toast(t('agentVerifyFailed'), 'error');
    }
  }

  private resetSettings(): void {
    if (this.verifying) return;
    this.settings = defaultApiSettings();
    this.settingsVerified = false;
    const stored = saveApiSettings(this.settings) && saveApiVerified(false);
    this.renderThreads();
    this.renderMessages('preserve');
    this.updateComposerMeta();
    this.syncSendState();
    this.closeSettings();
    if (!stored) toast(t('agentStorageError'), 'warning');
    toast(t('agentSettingsReset'), 'info');
  }

  private handleGlobalKeydown(event: KeyboardEvent): void {
    if (!this.settingsOpen) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.closeSettings();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusables = Array.from(
      this.settingsDom.dialog.querySelectorAll<HTMLElement>(
        'button, input, select, textarea, [href], [tabindex]',
      ),
    ).filter((node) => node.tabIndex >= 0 && !node.hasAttribute('disabled'));
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !this.settingsDom.dialog.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !this.settingsDom.dialog.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  }
}