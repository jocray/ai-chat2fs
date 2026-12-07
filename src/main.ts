/**
 * Application entry point — wires the DOM, i18n, theming and both modes.
 */
import './styles/main.css';
import { parseAIChat } from './core/parser';
import { writeFilesToDirectory } from './core/fs-writer';
import { readDirectoryRecursive, packFilesAsMarkdown, packFilesAsXml } from './core/fs-packer';
import { createZipFromFiles, downloadBlob } from './core/zip-fallback';
import { FileTreeView } from './ui/tree-view';
import { toast } from './ui/notifications';
import { applyTranslations, setLang, t, type Strings } from './ui/i18n';
import type { DirectoryNode, Language, PackFormat, ParsedFile } from './types';

declare global {
  interface Window {
    showDirectoryPicker?: (options?: {
      id?: string;
      mode?: 'read' | 'readwrite';
      startIn?: FileSystemHandle | string;
    }) => Promise<FileSystemDirectoryHandle>;
  }
}

const PREVIEW_LIMIT = 40_000;
const STORAGE_KEY_LANG = 'ai-chat2fs:lang';
const STORAGE_KEY_THEME = 'ai-chat2fs:theme';
const STORAGE_KEY_SIDEBAR = 'ai-chat2fs:sidebar';

interface AppState {
  lang: Language;
  theme: 'light' | 'dark';
  tab: 'chat-to-folder' | 'folder-to-chat';
  files: ParsedFile[];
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
  packedTree: null,
  packedResult: '',
  packedFolder: null,
  format: 'markdown',
  sidebarCollapsed: false,
};

function qs<T extends HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`Missing element: ${selector}`);
  return el;
}

function hasFileSystemAccess(): boolean {
  return typeof window.showDirectoryPicker === 'function';
}

function detectInitialTheme(): 'light' | 'dark' {
  const saved = localStorage.getItem(STORAGE_KEY_THEME);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function detectInitialLanguage(): Language {
  const saved = localStorage.getItem(STORAGE_KEY_LANG);
  if (saved === 'en' || saved === 'ru') return saved;
  const nav = navigator.language.toLowerCase();
  if (nav.startsWith('ru')) return 'ru';
  return 'en';
}

const mobileQuery = window.matchMedia('(max-width: 860px)');

function isMobile(): boolean {
  return mobileQuery.matches;
}

/* ---------- DOM references ---------- */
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
const pickFolderBtn = qs<HTMLButtonElement>('#pick-folder-btn');
const formatSelect = qs<HTMLSelectElement>('#format-select');
const copyBtn = qs<HTMLButtonElement>('#copy-btn');
const packedOutput = qs<HTMLTextAreaElement>('#packed-output');
const folderMeta = qs<HTMLParagraphElement>('#folder-meta');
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

/* ---------- Tree view ---------- */
const treeView = new FileTreeView(treeContainer, {
  onFileClick: (file) => showPreview(file),
  onSelectionChange: () => updateSelectionStatus(),
});

/* ---------- Theme, language, status ---------- */
function applyTheme(): void {
  document.documentElement.dataset.theme = state.theme;
  const toggle = document.getElementById('theme-toggle');
  if (toggle) toggle.textContent = state.theme === 'dark' ? '☾' : '☀';
}

function updateWorkspaceTitle(): void {
  workspaceTitle.textContent = t(
    state.tab === 'chat-to-folder' ? 'tabChatToFolder' : 'tabFolderToChat',
  );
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

function applyLanguage(): void {
  setLang(state.lang);
  applyTranslations();
  document.querySelectorAll<HTMLElement>('.lang-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === state.lang);
  });
  updateSelectionStatus();
  updateWorkspaceTitle();
  updateFolderMeta();
  selectFaqItem(faqActiveIndex);
}

function updateSelectionStatus(): void {
  const el = document.getElementById('selection-status');
  if (!el) return;
  const selected = treeView.getSelectedCount();
  const total = treeView.getTotalCount();
  el.textContent = t('selectionStatus', { selected, total });
}

/* ---------- Sidebar (collapse on desktop, drawer on mobile) ---------- */
function setSidebarCollapsed(collapsed: boolean): void {
  state.sidebarCollapsed = collapsed;
  appShell.classList.toggle('sidebar-collapsed', collapsed);
  sidebarCollapseBtn.setAttribute('aria-expanded', String(!collapsed));
  localStorage.setItem(STORAGE_KEY_SIDEBAR, collapsed ? '1' : '0');
}

function openMobileSidebar(): void {
  appShell.classList.add('sidebar-open');
  sidebarOpenBtn.setAttribute('aria-expanded', 'true');
}

function closeMobileSidebar(): void {
  appShell.classList.remove('sidebar-open');
  sidebarOpenBtn.setAttribute('aria-expanded', 'false');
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

/* ---------- FAQ modal (split-view help window) ---------- */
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
];

const FAQ_CLOSE_DELAY = 220;
const faqLayoutQuery = window.matchMedia('(max-width: 640px)');
let faqActiveIndex = 0;
let faqCloseTimer: number | null = null;
let faqLastFocused: HTMLElement | null = null;
let faqBackdropPressed = false;

function isFaqOpen(): boolean {
  return !faqModal.hidden;
}

/**
 * Renders an answer string into the pane. Blank-line-separated blocks become
 * paragraphs; a block made entirely of "1. …" lines becomes a numbered list.
 */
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
  faqLastFocused =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;
  selectFaqItem(0);
  faqModal.hidden = false;
  // Force a reflow so the entrance transition always plays.
  void faqModal.offsetHeight;
  faqModal.classList.add('modal-open');
  faqBtn.setAttribute('aria-expanded', 'true');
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

// Roving-tabindex arrow navigation across the question list.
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

faqLayoutQuery.addEventListener('change', syncFaqOrientation);

// Close on backdrop click — but only when the press started on the backdrop,
// so dragging a text selection out of the dialog never dismisses it.
faqModal.addEventListener('pointerdown', (event) => {
  faqBackdropPressed = event.target === faqModal;
});

faqModal.addEventListener('click', (event) => {
  if (faqBackdropPressed && event.target === faqModal) closeFaq();
  faqBackdropPressed = false;
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (isFaqOpen()) {
      closeFaq();
      return;
    }
    closeMobileSidebar();
    return;
  }
  // Keep keyboard focus inside the FAQ dialog while it is open.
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

/* ---------- Preview ---------- */
function showPreview(file: ParsedFile): void {
  previewEmpty.hidden = true;
  previewPath.textContent = file.path;
  previewLang.textContent = file.language;
  let content = file.content;
  if (content.length > PREVIEW_LIMIT) {
    content = content.slice(0, PREVIEW_LIMIT) + `\n\n/* ${t('previewTruncated')} */`;
  }
  const code = previewContent.querySelector('code') ?? document.createElement('code');
  code.textContent = content;
  if (!code.parentElement) {
    previewContent.innerHTML = '';
    previewContent.appendChild(code);
  }
}

function clearPreview(): void {
  previewPath.textContent = '—';
  previewLang.textContent = '';
  previewContent.innerHTML = '<code></code>';
  previewEmpty.hidden = false;
}

/* ---------- Tab switching ---------- */
function setActiveTab(tab: AppState['tab']): void {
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

/* ---------- Chat → Folder ---------- */
function syncSendButton(): void {
  parseBtn.disabled = aiInput.value.trim().length === 0;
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
  toast(t('filesDetected', { n: files.length }), 'success');
}

parseBtn.addEventListener('click', runParse);

aiInput.addEventListener('input', syncSendButton);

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
  copyBtn.disabled = true;
  updateSelectionStatus();
  updateFolderMeta();
  syncSendButton();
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
  try {
    const dirHandle = await window.showDirectoryPicker!({ mode: 'readwrite' });
    writeBtn.disabled = true;
    const originalLabel = writeBtn.textContent ?? '';
    const result = await writeFilesToDirectory(dirHandle, state.files, {
      onProgress: ({ index, total }) => {
        writeBtn.textContent = `${t('writing')} ${index}/${total}`;
      },
    });
    writeBtn.disabled = false;
    writeBtn.textContent = originalLabel;
    if (result.written > 0) {
      toast(t('writeSuccess', { n: result.written }), 'success');
    } else {
      toast(t('writeError'), 'error');
    }
  } catch (err) {
    writeBtn.disabled = false;
    writeBtn.textContent = t('writeToFolder');
    if (err instanceof DOMException && err.name === 'AbortError') return;
    toast(t('writeError'), 'error');
    console.error(err);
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

/* ---------- Folder → Chat ---------- */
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

pickFolderBtn.addEventListener('click', async () => {
  if (!hasFileSystemAccess()) {
    toast(t('browserUnsupported'), 'error', { duration: 6000 });
    return;
  }
  try {
    const dirHandle = await window.showDirectoryPicker!({ mode: 'read' });
    pickFolderBtn.disabled = true;
    pickFolderBtn.textContent = t('readingFolder');
    const tree = await readDirectoryRecursive(dirHandle);
    state.packedTree = tree;
    await regeneratePacked();
    const fileCount = countFiles(tree);
    state.packedFolder = { name: dirHandle.name, count: fileCount };
    updateFolderMeta();
    toast(t('folderLoaded', { n: fileCount, folder: dirHandle.name }), 'success');
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      // user cancelled
    } else {
      toast(t('readingError'), 'error');
      console.error(err);
    }
  } finally {
    pickFolderBtn.disabled = false;
    pickFolderBtn.textContent = t('selectFolder');
  }
});

function countFiles(node: DirectoryNode): number {
  let count = 0;
  for (const child of node.children) {
    if (child.kind === 'file') count++;
    else count += countFiles(child);
  }
  return count;
}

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
  try {
    await navigator.clipboard.writeText(state.packedResult);
    toast(t('copiedToClipboard'), 'success');
  } catch (err) {
    // Fallback for insecure contexts
    packedOutput.select();
    const ok = document.execCommand('copy');
    if (ok) toast(t('copiedToClipboard'), 'success');
    else {
      toast(t('copyFailed'), 'error');
      console.error(err);
    }
  }
});

/* ---------- Header buttons ---------- */
const themeToggle = qs<HTMLButtonElement>('#theme-toggle');

themeToggle.addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem(STORAGE_KEY_THEME, state.theme);
  applyTheme();
});

document.querySelectorAll<HTMLElement>('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const lang = btn.dataset.lang === 'ru' ? 'ru' : 'en';
    state.lang = lang;
    localStorage.setItem(STORAGE_KEY_LANG, lang);
    applyLanguage();
  });
});

/* ---------- Sidebar navigation (tab buttons) ---------- */
document.querySelectorAll<HTMLElement>('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab === 'folder-to-chat' ? 'folder-to-chat' : 'chat-to-folder';
    setActiveTab(tab);
    if (isMobile()) closeMobileSidebar();
  });
});

/* ---------- Boot ---------- */
function boot(): void {
  state.theme = detectInitialTheme();
  state.lang = detectInitialLanguage();
  state.sidebarCollapsed = localStorage.getItem(STORAGE_KEY_SIDEBAR) === '1';
  appShell.classList.toggle('sidebar-collapsed', state.sidebarCollapsed);
  sidebarCollapseBtn.setAttribute('aria-expanded', String(!state.sidebarCollapsed));
  applyTheme();
  applyLanguage();
  setActiveTab(state.tab);
  clearPreview();
  formatSelect.value = state.format;
  copyBtn.disabled = true;
  syncSendButton();
  updateFolderMeta();
  syncFaqOrientation();
  if (!hasFileSystemAccess()) {
    writeBtn.classList.add('btn-warn');
    pickFolderBtn.classList.add('btn-warn');
    setTimeout(() => {
      toast(t('browserUnsupported'), 'warning', { duration: 7000 });
    }, 800);
  }
}

boot();