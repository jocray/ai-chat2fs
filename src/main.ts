import './styles/main.css';
import { parseAIChat } from './core/parser';
import { writeFilesToDirectory } from './core/fs-writer';
import {
  readDirectoryRecursive,
  buildTreeFromFileList,
  packFilesAsMarkdown,
  packFilesAsXml,
} from './core/fs-packer';
import { createZipFromFiles, downloadBlob } from './core/zip-fallback';
import { copyText } from './core/clipboard';
import { countDirectoryFiles, hasFileSystemAccess, pickDirectory } from './core/fs-access';
import { FileTreeView } from './ui/tree-view';
import { toast } from './ui/notifications';
import { applyTranslations, setLang, t, type Strings } from './ui/i18n';
import { AgentView } from './ui/agent-view';
import { LibraryView } from './ui/library-view';
import type {
  DirectoryNode,
  Language,
  PackFormat,
  ParsedFile,
  WorkspaceTab,
} from './types';

const PREVIEW_LIMIT = 40_000;
const STORAGE_KEY_LANG = 'ai-chat2fs:lang';
const STORAGE_KEY_THEME = 'ai-chat2fs:theme';
const STORAGE_KEY_SIDEBAR = 'ai-chat2fs:sidebar';
const FAQ_CLOSE_DELAY = 220;
const SUPPORTED_LANGUAGES: readonly Language[] = ['en', 'ru', 'zh', 'es', 'fr', 'ar'];

interface AppState {
  lang: Language;
  theme: 'light' | 'dark';
  tab: WorkspaceTab;
  files: ParsedFile[];
  previewFile: ParsedFile | null;
  packedTree: DirectoryNode | null;
  packedResult: string;
  packedFolder: { name: string; count: number } | null;
  format: PackFormat;
  sidebarCollapsed: boolean;
}

const state: AppState = {
  lang: 'en',
  theme: 'dark',
  tab: 'chat-to-folder',
  files: [],
  previewFile: null,
  packedTree: null,
  packedResult: '',
  packedFolder: null,
  format: 'markdown',
  sidebarCollapsed: false,
};

const TAB_TITLE_KEYS: Record<WorkspaceTab, keyof Strings> = {
  'chat-to-folder': 'tabChatToFolder',
  'folder-to-chat': 'tabFolderToChat',
  agent: 'tabAgent',
  library: 'tabLibrary',
};

function tabFromValue(value: string | undefined): WorkspaceTab {
  if (value === 'folder-to-chat' || value === 'agent' || value === 'library') return value;
  return 'chat-to-folder';
}

function isLanguage(value: string | undefined): value is Language {
  return typeof value === 'string' && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}

function qs<T extends HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`Missing element: ${selector}`);
  return el;
}

function hydrateStaticIcons(): void {
  document.querySelectorAll<HTMLElement>('[data-icon]').forEach((node) => {
    const name = node.dataset.icon;
    if (!name) return;
    node.style.setProperty(
      '--icon-url',
      `url('${import.meta.env.BASE_URL}image/icons/${name}.svg')`,
    );
  });
}

function detectInitialTheme(): 'light' | 'dark' {
  const saved = localStorage.getItem(STORAGE_KEY_THEME);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function detectInitialLanguage(): Language {
  const saved = localStorage.getItem(STORAGE_KEY_LANG);
  if (saved !== null && isLanguage(saved)) return saved;
  const nav = navigator.language.toLowerCase();
  const match = SUPPORTED_LANGUAGES.find((lang) => nav.startsWith(lang));
  return match ?? 'en';
}

const mobileQuery = window.matchMedia('(max-width: 860px)');

function isMobile(): boolean {
  return mobileQuery.matches;
}

const appShell = qs<HTMLDivElement>('#app-shell');
const sidebarCollapseBtn = qs<HTMLButtonElement>('#sidebar-collapse');
const sidebarOpenBtn = qs<HTMLButtonElement>('#sidebar-open');
const sidebarScrim = qs<HTMLDivElement>('#sidebar-scrim');
const newSessionBtn = qs<HTMLButtonElement>('#new-session-btn');
const workspaceTitle = qs<HTMLSpanElement>('#workspace-title');
const chatPanel = qs<HTMLElement>('#chat-panel');
const aiInput = qs<HTMLTextAreaElement>('#ai-input');
const pasteBtn = qs<HTMLButtonElement>('#paste-btn');
const parseBtn = qs<HTMLButtonElement>('#parse-btn');
const clearBtn = qs<HTMLButtonElement>('#clear-btn');
const resultLayout = qs<HTMLDivElement>('#result-layout');
const treeContainer = qs<HTMLDivElement>('#file-tree');
const selectAllBtn = qs<HTMLButtonElement>('#select-all-btn');
const deselectAllBtn = qs<HTMLButtonElement>('#deselect-all-btn');
const writeBtn = qs<HTMLButtonElement>('#write-btn');
const zipBtn = qs<HTMLButtonElement>('#zip-btn');
const previewPath = qs<HTMLSpanElement>('#preview-path');
const previewLang = qs<HTMLSpanElement>('#preview-lang');
const previewContent = qs<HTMLPreElement>('#preview-content');
const previewEmpty = qs<HTMLParagraphElement>('#preview-empty');
const previewCopyBtn = qs<HTMLButtonElement>('#preview-copy-btn');
const pickFolderBtn = qs<HTMLButtonElement>('#pick-folder-btn');
const folderFallbackInput = qs<HTMLInputElement>('#folder-fallback-input');
const formatSelect = qs<HTMLSelectElement>('#format-select');
const copyBtn = qs<HTMLButtonElement>('#copy-btn');
const packedOutput = qs<HTMLTextAreaElement>('#packed-output');
const folderMeta = qs<HTMLParagraphElement>('#folder-meta');
const themeToggle = qs<HTMLButtonElement>('#theme-toggle');
const langMenu = qs<HTMLDivElement>('#lang-menu');
const langMenuBtn = qs<HTMLButtonElement>('#lang-menu-btn');
const langMenuList = qs<HTMLDivElement>('#lang-menu-list');
const langMenuCurrent = qs<HTMLSpanElement>('#lang-menu-current');
const langOptions = Array.from(langMenuList.querySelectorAll<HTMLButtonElement>('.lang-option'));
const faqBtn = qs<HTMLButtonElement>('#faq-btn');
const faqModal = qs<HTMLDivElement>('#faq-modal');
const faqDialog = qs<HTMLDivElement>('#faq-dialog');
const faqCloseBtn = qs<HTMLButtonElement>('#faq-close');
const faqTabList = qs<HTMLDivElement>('#faq-tabs');
const faqTabs = Array.from(faqTabList.querySelectorAll<HTMLButtonElement>('.faq-tab'));
const faqCrumbCurrent = qs<HTMLSpanElement>('#faq-crumb-current');
const faqPane = qs<HTMLDivElement>('#faq-pane');
const faqPaneInner = qs<HTMLDivElement>('#faq-pane-inner');
const faqQuestion = qs<HTMLHeadingElement>('#faq-question');
const faqAnswer = qs<HTMLDivElement>('#faq-answer');

const treeView = new FileTreeView(treeContainer, {
  onFileClick: (file) => showPreview(file),
  onSelectionChange: () => updateSelectionStatus(),
});

const agentView = new AgentView(qs<HTMLDivElement>('#agent-root'));

const libraryView = new LibraryView(qs<HTMLDivElement>('#library-root'), {
  onUseInAgent: (preset) => {
    agentView.startWithPreset(preset);
    setActiveTab('agent');
    if (isMobile()) closeMobileSidebar();
    toast(t('agentPresetApplied'), 'success');
  },
});

function applyTheme(): void {
  document.documentElement.dataset.theme = state.theme;
  themeToggle.textContent = state.theme === 'dark' ? '☾' : '☀';
}

function updateWorkspaceTitle(): void {
  workspaceTitle.textContent = t(TAB_TITLE_KEYS[state.tab]);
}

function updateFolderMeta(): void {
  if (state.packedFolder) {
    folderMeta.textContent = t('folderLoaded', {
      n: state.packedFolder.count,
      folder: state.packedFolder.name,
    });
    folderMeta.classList.add('loaded');
  } else {
    folderMeta.textContent = t('noFolderSelected');
    folderMeta.classList.remove('loaded');
  }
}

function syncLangMenu(): void {
  langMenuCurrent.textContent = state.lang.toUpperCase();
  for (const option of langOptions) {
    const active = option.dataset.lang === state.lang;
    option.classList.toggle('active', active);
    option.setAttribute('aria-checked', String(active));
  }
}

function syncCollapsedTooltips(): void {
  document.querySelectorAll<HTMLElement>('.tab-btn').forEach((btn) => {
    btn.dataset.tooltip = t(TAB_TITLE_KEYS[tabFromValue(btn.dataset.tab)]);
  });
  newSessionBtn.dataset.tooltip = t('newSession');
  themeToggle.dataset.tooltip = t('themeToggle');
  langMenuBtn.dataset.tooltip = t('languageChoose');
  const labBadge = document.querySelector<HTMLElement>('.lab-badge');
  if (labBadge) labBadge.dataset.tooltip = 'JOCRAY Lab · GitHub';
}

function applyLanguage(): void {
  setLang(state.lang);
  applyTranslations();
  syncLangMenu();
  syncCollapsedTooltips();
  updateSelectionStatus();
  updateWorkspaceTitle();
  updateFolderMeta();
  selectFaqItem(faqActiveIndex);
  agentView.refreshLanguage();
  libraryView.refreshLanguage();
}

function updateSelectionStatus(): void {
  const el = document.getElementById('selection-status');
  if (!el) return;
  el.textContent = t('selectionStatus', {
    selected: treeView.getSelectedCount(),
    total: treeView.getTotalCount(),
  });
}

let langMenuOpen = false;

function openLangMenu(): void {
  if (langMenuOpen) return;
  langMenuOpen = true;
  langMenuList.hidden = false;
  langMenu.classList.add('lang-menu-open');
  langMenuBtn.setAttribute('aria-expanded', 'true');
  const active = langOptions.find((option) => option.dataset.lang === state.lang) ?? langOptions[0];
  if (active) active.focus();
}

function closeLangMenu(restoreFocus = false): void {
  if (!langMenuOpen) return;
  langMenuOpen = false;
  langMenuList.hidden = true;
  langMenu.classList.remove('lang-menu-open');
  langMenuBtn.setAttribute('aria-expanded', 'false');
  if (restoreFocus) langMenuBtn.focus();
}

function toggleLangMenu(): void {
  if (langMenuOpen) closeLangMenu(true);
  else openLangMenu();
}

function setSidebarCollapsed(collapsed: boolean): void {
  state.sidebarCollapsed = collapsed;
  appShell.classList.toggle('sidebar-collapsed', collapsed);
  sidebarCollapseBtn.setAttribute('aria-expanded', String(!collapsed));
  const labelKey = collapsed ? 'sidebarExpand' : 'sidebarToggle';
  sidebarCollapseBtn.dataset.i18nAria = labelKey;
  sidebarCollapseBtn.dataset.i18nTitle = labelKey;
  sidebarCollapseBtn.setAttribute('aria-label', t(labelKey));
  sidebarCollapseBtn.title = t(labelKey);
  localStorage.setItem(STORAGE_KEY_SIDEBAR, collapsed ? '1' : '0');
  if (collapsed) closeLangMenu();
}

function openMobileSidebar(): void {
  appShell.classList.add('sidebar-open');
  sidebarOpenBtn.setAttribute('aria-expanded', 'true');
}

function closeMobileSidebar(): void {
  appShell.classList.remove('sidebar-open');
  sidebarOpenBtn.setAttribute('aria-expanded', 'false');
  closeLangMenu();
}

sidebarCollapseBtn.addEventListener('click', () => {
  if (isMobile()) closeMobileSidebar();
  else setSidebarCollapsed(!state.sidebarCollapsed);
});

sidebarOpenBtn.addEventListener('click', () => {
  if (isMobile()) openMobileSidebar();
  else setSidebarCollapsed(false);
});

sidebarScrim.addEventListener('click', closeMobileSidebar);

mobileQuery.addEventListener('change', () => {
  closeMobileSidebar();
});

langMenuBtn.addEventListener('click', toggleLangMenu);

for (const option of langOptions) {
  option.addEventListener('click', () => {
    const value = option.dataset.lang;
    const lang: Language = isLanguage(value) ? value : 'en';
    state.lang = lang;
    localStorage.setItem(STORAGE_KEY_LANG, lang);
    applyLanguage();
    closeLangMenu(true);
  });
}

langMenuList.addEventListener('keydown', (event) => {
  const navKeys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
  if (!navKeys.includes(event.key)) return;
  event.preventDefault();
  const count = langOptions.length;
  if (count === 0) return;
  const activeIndex = langOptions.findIndex((option) => option === document.activeElement);
  const base = activeIndex === -1 ? 0 : activeIndex;
  let next = base;
  if (event.key === 'ArrowDown') next = (base + 1) % count;
  else if (event.key === 'ArrowUp') next = (base + count - 1) % count;
  else if (event.key === 'Home') next = 0;
  else next = count - 1;
  langOptions[next].focus();
});

langMenu.addEventListener('focusout', (event) => {
  const next = event.relatedTarget;
  if (next instanceof Node && langMenu.contains(next)) return;
  closeLangMenu();
});

document.addEventListener('pointerdown', (event) => {
  if (!langMenuOpen) return;
  if (event.target instanceof Node && langMenu.contains(event.target)) return;
  closeLangMenu();
});

interface FaqItem {
  tab: keyof Strings;
  question: keyof Strings;
  answer: keyof Strings;
}

const FAQ_ITEMS: readonly FaqItem[] = [
  { tab: 'faqTab1', question: 'faqQ1', answer: 'faqA1' },
  { tab: 'faqTab2', question: 'faqQ2', answer: 'faqA2' },
  { tab: 'faqTab3', question: 'faqQ3', answer: 'faqA3' },
  { tab: 'faqTab4', question: 'faqQ4', answer: 'faqA4' },
  { tab: 'faqTab5', question: 'faqQ5', answer: 'faqA5' },
  { tab: 'faqTab6', question: 'faqQ6', answer: 'faqA6' },
];

const faqLayoutQuery = window.matchMedia('(max-width: 640px)');
let faqActiveIndex = 0;
let faqCloseTimer: number | null = null;
let faqLastFocused: HTMLElement | null = null;
let faqBackdropPressed = false;

function isFaqOpen(): boolean {
  return !faqModal.hidden;
}

function renderFaqAnswer(container: HTMLElement, text: string): void {
  container.innerHTML = '';
  for (const block of text.split(/\n{2,}/)) {
    const lines = block
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    if (lines.length === 0) continue;
    if (lines.every((line) => /^\d+[.)]\s+/.test(line))) {
      const list = document.createElement('ol');
      list.className = 'faq-steps';
      for (const line of lines) {
        const li = document.createElement('li');
        li.textContent = line.replace(/^\d+[.)]\s+/, '');
        list.appendChild(li);
      }
      container.appendChild(list);
    } else {
      const p = document.createElement('p');
      p.className = 'faq-answer-p';
      p.textContent = lines.join(' ');
      container.appendChild(p);
    }
  }
}

function revealActiveFaqTab(): void {
  const tab = faqTabs[faqActiveIndex];
  if (!tab) return;
  const listRect = faqTabList.getBoundingClientRect();
  const tabRect = tab.getBoundingClientRect();
  if (tabRect.left < listRect.left) {
    faqTabList.scrollLeft -= listRect.left - tabRect.left;
  } else if (tabRect.right > listRect.right) {
    faqTabList.scrollLeft += tabRect.right - listRect.right;
  }
}

function selectFaqItem(index: number, focusTab = false): void {
  const item = FAQ_ITEMS[index];
  const tab = faqTabs[index];
  if (!item || !tab) return;
  faqActiveIndex = index;
  faqTabs.forEach((btn, i) => {
    const active = i === index;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
    btn.tabIndex = active ? 0 : -1;
  });
  faqPane.setAttribute('aria-labelledby', tab.id);
  faqCrumbCurrent.textContent = t(item.tab);
  faqQuestion.textContent = t(item.question);
  renderFaqAnswer(faqAnswer, t(item.answer));
  faqPane.scrollTop = 0;
  faqPaneInner.classList.remove('faq-pane-in');
  void faqPaneInner.offsetWidth;
  faqPaneInner.classList.add('faq-pane-in');
  window.requestAnimationFrame(revealActiveFaqTab);
  if (focusTab) tab.focus();
}

function syncFaqOrientation(): void {
  faqTabList.setAttribute(
    'aria-orientation',
    faqLayoutQuery.matches ? 'horizontal' : 'vertical',
  );
}

function openFaq(): void {
  if (faqCloseTimer !== null) {
    window.clearTimeout(faqCloseTimer);
    faqCloseTimer = null;
  }
  if (!faqModal.hidden && faqModal.classList.contains('modal-open')) return;
  closeLangMenu();
  closeMobileSidebar();
  faqLastFocused =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;
  selectFaqItem(0);
  faqModal.hidden = false;
  void faqModal.offsetHeight;
  faqModal.classList.add('modal-open');
  faqBtn.setAttribute('aria-expanded', 'true');
  syncFaqOrientation();
  const firstTab = faqTabs[0];
  if (firstTab) firstTab.focus();
}

function closeFaq(): void {
  if (faqModal.hidden || !faqModal.classList.contains('modal-open')) return;
  faqModal.classList.remove('modal-open');
  faqBtn.setAttribute('aria-expanded', 'false');
  if (faqCloseTimer !== null) window.clearTimeout(faqCloseTimer);
  faqCloseTimer = window.setTimeout(() => {
    faqModal.hidden = true;
    faqCloseTimer = null;
  }, FAQ_CLOSE_DELAY);
  if (faqLastFocused && document.contains(faqLastFocused)) {
    faqLastFocused.focus();
  }
  faqLastFocused = null;
}

faqBtn.addEventListener('click', openFaq);
faqCloseBtn.addEventListener('click', closeFaq);

faqTabs.forEach((btn, index) => {
  btn.addEventListener('click', () => selectFaqItem(index));
});

faqTabList.addEventListener('keydown', (event) => {
  const navKeys = ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];
  if (!navKeys.includes(event.key)) return;
  event.preventDefault();
  const count = faqTabs.length;
  if (count === 0) return;
  let next = faqActiveIndex;
  if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
    next = (faqActiveIndex + 1) % count;
  } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
    next = (faqActiveIndex + count - 1) % count;
  } else if (event.key === 'Home') {
    next = 0;
  } else {
    next = count - 1;
  }
  selectFaqItem(next, true);
});

faqLayoutQuery.addEventListener('change', () => {
  syncFaqOrientation();
  window.requestAnimationFrame(revealActiveFaqTab);
});

faqModal.addEventListener('pointerdown', (event) => {
  faqBackdropPressed = event.target === faqModal;
});

faqModal.addEventListener('click', (event) => {
  if (faqBackdropPressed && event.target === faqModal) closeFaq();
  faqBackdropPressed = false;
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (langMenuOpen) {
      closeLangMenu(true);
      return;
    }
    if (isFaqOpen()) {
      closeFaq();
      return;
    }
    closeMobileSidebar();
    return;
  }
  if (event.key === 'Tab' && isFaqOpen()) {
    const focusables = Array.from(
      faqDialog.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]',
      ),
    ).filter((el) => el.tabIndex >= 0 && !el.hasAttribute('disabled'));
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !faqDialog.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !faqDialog.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  }
});

function showPreview(file: ParsedFile): void {
  state.previewFile = file;
  previewEmpty.hidden = true;
  previewPath.textContent = file.path;
  previewLang.textContent = file.language;
  previewCopyBtn.hidden = false;
  previewCopyBtn.disabled = false;
  let content = file.content;
  if (content.length > PREVIEW_LIMIT) {
    content = `${content.slice(0, PREVIEW_LIMIT)}\n\n… ${t('previewTruncated')}`;
  }
  let code = previewContent.querySelector('code');
  if (!code) {
    code = document.createElement('code');
    previewContent.replaceChildren(code);
  }
  code.textContent = content;
}

function clearPreview(): void {
  state.previewFile = null;
  previewPath.textContent = '—';
  previewLang.textContent = '';
  previewCopyBtn.disabled = true;
  previewCopyBtn.hidden = true;
  previewContent.replaceChildren(document.createElement('code'));
  previewEmpty.hidden = false;
}

previewCopyBtn.addEventListener('click', async () => {
  const file = state.previewFile;
  if (!file) return;
  const copied = await copyText(file.content);
  if (copied) toast(t('copiedToClipboard'), 'success');
  else toast(t('copyFailed'), 'error');
});

function setActiveTab(tab: WorkspaceTab): void {
  state.tab = tab;
  document.querySelectorAll<HTMLElement>('.tab-btn').forEach((btn) => {
    const active = btn.dataset.tab === tab;
    btn.classList.toggle('active', active);
    if (active) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
  document.querySelectorAll<HTMLElement>('.tab-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.dataset.panel === tab);
  });
  updateWorkspaceTitle();
}

function syncSendButton(): void {
  parseBtn.disabled = aiInput.value.trim().length === 0;
}

function hasActiveSession(): boolean {
  return (
    state.files.length > 0 ||
    state.packedTree !== null ||
    state.packedResult.length > 0
  );
}

function syncNewSessionButton(): void {
  newSessionBtn.disabled = !hasActiveSession();
}

function runParse(): void {
  const raw = aiInput.value;
  if (!raw.trim()) {
    toast(t('noFilesDetected'), 'warning');
    return;
  }
  const files = parseAIChat(raw);
  if (files.length === 0) {
    toast(t('noFilesDetected'), 'warning');
    return;
  }
  state.files = files;
  treeView.setFiles(files);
  resultLayout.hidden = false;
  chatPanel.classList.add('has-files');
  clearPreview();
  updateSelectionStatus();
  syncNewSessionButton();
  toast(t('filesDetected', { n: files.length }), 'success');
}

parseBtn.addEventListener('click', runParse);

aiInput.addEventListener('input', () => {
  syncSendButton();
  syncNewSessionButton();
});

aiInput.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
  if (!aiInput.value.trim()) return;
  event.preventDefault();
  runParse();
});

pasteBtn.addEventListener('click', async () => {
  try {
    if (!navigator.clipboard || typeof navigator.clipboard.readText !== 'function') {
      throw new Error('Clipboard API unavailable');
    }
    const text = await navigator.clipboard.readText();
    if (!text.trim()) {
      toast(t('clipboardEmpty'), 'warning');
      return;
    }
    aiInput.value = text;
    syncSendButton();
    syncNewSessionButton();
    runParse();
  } catch (err) {
    toast(t('clipboardDenied'), 'warning', { duration: 5000 });
    aiInput.focus();
    console.warn(err);
  }
});

clearBtn.addEventListener('click', () => {
  aiInput.value = '';
  state.files = [];
  treeView.clear();
  resultLayout.hidden = true;
  chatPanel.classList.remove('has-files');
  clearPreview();
  updateSelectionStatus();
  syncSendButton();
  syncNewSessionButton();
  aiInput.focus();
});

newSessionBtn.addEventListener('click', () => {
  aiInput.value = '';
  state.files = [];
  treeView.clear();
  resultLayout.hidden = true;
  chatPanel.classList.remove('has-files');
  clearPreview();
  state.packedTree = null;
  state.packedResult = '';
  state.packedFolder = null;
  packedOutput.value = '';
  folderFallbackInput.value = '';
  copyBtn.disabled = true;
  updateSelectionStatus();
  updateFolderMeta();
  syncSendButton();
  syncNewSessionButton();
  setActiveTab('chat-to-folder');
  if (isMobile()) closeMobileSidebar();
  toast(t('sessionCleared'), 'info');
  aiInput.focus();
});

selectAllBtn.addEventListener('click', () => {
  treeView.selectAll(true);
  updateSelectionStatus();
});

deselectAllBtn.addEventListener('click', () => {
  treeView.selectAll(false);
  updateSelectionStatus();
});

writeBtn.addEventListener('click', async () => {
  if (!hasFileSystemAccess()) {
    toast(t('browserUnsupported'), 'error', { duration: 6000 });
    return;
  }
  if (treeView.getSelectedCount() === 0) {
    toast(t('nothingSelected'), 'warning');
    return;
  }
  let dirHandle: FileSystemDirectoryHandle | null;
  try {
    dirHandle = await pickDirectory('readwrite');
  } catch (err) {
    toast(t('writeError'), 'error');
    console.error(err);
    return;
  }
  if (!dirHandle) return;
  writeBtn.disabled = true;
  try {
    const result = await writeFilesToDirectory(dirHandle, state.files, {
      onProgress: ({ index, total }) => {
        writeBtn.textContent = `${t('writing')} ${index}/${total}`;
      },
    });
    if (result.written > 0) toast(t('writeSuccess', { n: result.written }), 'success');
    else toast(t('writeError'), 'error');
    if (result.errors.length > 0) console.warn(result.errors);
  } catch (err) {
    toast(t('writeError'), 'error');
    console.error(err);
  } finally {
    writeBtn.disabled = false;
    writeBtn.textContent = t('writeToFolder');
  }
});

zipBtn.addEventListener('click', async () => {
  if (treeView.getSelectedCount() === 0) {
    toast(t('nothingSelected'), 'warning');
    return;
  }
  try {
    const blob = await createZipFromFiles(state.files);
    downloadBlob(blob, 'ai-chat2fs.zip');
    toast(t('zipReady'), 'success');
  } catch (err) {
    toast(t('zipError'), 'error');
    console.error(err);
  }
});

async function regeneratePacked(): Promise<void> {
  if (!state.packedTree) {
    state.packedResult = '';
    packedOutput.value = '';
    copyBtn.disabled = true;
    return;
  }
  const content =
    state.format === 'xml'
      ? await packFilesAsXml(state.packedTree)
      : await packFilesAsMarkdown(state.packedTree);
  state.packedResult = content;
  packedOutput.value = content;
  copyBtn.disabled = content.length === 0;
}

async function loadPackedTree(tree: DirectoryNode, folderName: string): Promise<void> {
  const fileCount = countDirectoryFiles(tree);
  if (fileCount === 0) {
    toast(t('folderFallbackEmpty'), 'warning', { duration: 5000 });
    return;
  }
  state.packedTree = tree;
  await regeneratePacked();
  state.packedFolder = { name: folderName, count: fileCount };
  updateFolderMeta();
  syncNewSessionButton();
  toast(t('folderLoaded', { n: fileCount, folder: folderName }), 'success');
}

pickFolderBtn.addEventListener('click', async () => {
  if (!hasFileSystemAccess()) {
    folderFallbackInput.value = '';
    folderFallbackInput.click();
    return;
  }
  let dirHandle: FileSystemDirectoryHandle | null;
  try {
    dirHandle = await pickDirectory('read');
  } catch (err) {
    toast(t('readingError'), 'error');
    console.error(err);
    return;
  }
  if (!dirHandle) return;
  pickFolderBtn.disabled = true;
  pickFolderBtn.textContent = t('readingFolder');
  try {
    const tree = await readDirectoryRecursive(dirHandle);
    await loadPackedTree(tree, dirHandle.name);
  } catch (err) {
    toast(t('readingError'), 'error');
    console.error(err);
  } finally {
    pickFolderBtn.disabled = false;
    pickFolderBtn.textContent = t('selectFolder');
  }
});

folderFallbackInput.addEventListener('change', async () => {
  const list = folderFallbackInput.files;
  if (!list || list.length === 0) return;
  pickFolderBtn.disabled = true;
  pickFolderBtn.textContent = t('readingFolder');
  try {
    const tree = buildTreeFromFileList(list);
    await loadPackedTree(tree, tree.name);
  } catch (err) {
    toast(t('readingError'), 'error');
    console.error(err);
  } finally {
    pickFolderBtn.disabled = false;
    pickFolderBtn.textContent = t('selectFolder');
    folderFallbackInput.value = '';
  }
});

formatSelect.addEventListener('change', async () => {
  state.format = formatSelect.value === 'xml' ? 'xml' : 'markdown';
  if (!state.packedTree) return;
  try {
    await regeneratePacked();
  } catch (err) {
    toast(t('readingError'), 'error');
    console.error(err);
  }
});

copyBtn.addEventListener('click', async () => {
  if (!state.packedResult) {
    toast(t('noFolderSelected'), 'warning');
    return;
  }
  const copied = await copyText(state.packedResult);
  if (copied) {
    toast(t('copiedToClipboard'), 'success');
  } else {
    toast(t('copyFailed'), 'error');
    packedOutput.focus();
    packedOutput.select();
  }
});

themeToggle.addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem(STORAGE_KEY_THEME, state.theme);
  applyTheme();
});

document.querySelectorAll<HTMLElement>('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    setActiveTab(tabFromValue(btn.dataset.tab));
    if (isMobile()) closeMobileSidebar();
  });
});

function boot(): void {
  hydrateStaticIcons();
  state.theme = detectInitialTheme();
  state.lang = detectInitialLanguage();
  state.sidebarCollapsed = localStorage.getItem(STORAGE_KEY_SIDEBAR) === '1';
  applyTheme();
  applyLanguage();
  setSidebarCollapsed(state.sidebarCollapsed);
  setActiveTab(state.tab);
  clearPreview();
  formatSelect.value = state.format;
  copyBtn.disabled = true;
  syncSendButton();
  syncNewSessionButton();
  updateFolderMeta();
  syncFaqOrientation();
  if (!hasFileSystemAccess()) {
    writeBtn.classList.add('btn-warn');
    window.setTimeout(() => {
      toast(t('browserFallbackNotice'), 'warning', { duration: 7000 });
    }, 800);
  }
}

boot();