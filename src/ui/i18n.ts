import type { Language } from '../types';

export interface Strings {
  appTitle: string;
  tabChatToFolder: string;
  tabFolderToChat: string;
  chatToFolderHeading: string;
  chatToFolderHint: string;
  chatToFolderPlaceholder: string;
  parseButton: string;
  parsing: string;
  clearButton: string;
  noFilesDetected: string;
  filesDetected: string;
  nothingSelected: string;
  selectionStatus: string;
  selectAll: string;
  deselectAll: string;
  writeToFolder: string;
  writing: string;
  downloadZip: string;
  writeSuccess: string;
  writeError: string;
  zipReady: string;
  zipError: string;
  noPreview: string;
  previewTruncated: string;
  previewCopy: string;
  previewCopyAria: string;
  folderToChatHeading: string;
  folderToChatHint: string;
  selectFolder: string;
  readingFolder: string;
  readingError: string;
  folderLoaded: string;
  folderFallbackEmpty: string;
  formatLabel: string;
  formatMarkdown: string;
  formatXml: string;
  copyForAI: string;
  copiedToClipboard: string;
  copyFailed: string;
  resultPlaceholder: string;
  ignoredNotice: string;
  noFolderSelected: string;
  browserUnsupported: string;
  browserFallbackNotice: string;
  footerTagline: string;
  themeToggle: string;
  heroTitle: string;
  pasteFromClipboard: string;
  newSession: string;
  sessionCleared: string;
  clipboardEmpty: string;
  clipboardDenied: string;
  sidebarToggle: string;
  sidebarExpand: string;
  openSidebar: string;
  languageMenu: string;
  languageChoose: string;
  faqButton: string;
  faqTitle: string;
  faqClose: string;
  faqTab1: string;
  faqTab2: string;
  faqTab3: string;
  faqTab4: string;
  faqQ1: string;
  faqA1: string;
  faqQ2: string;
  faqA2: string;
  faqQ3: string;
  faqA3: string;
  faqQ4: string;
  faqA4: string;
}

export const translations: Record<Language, Strings> = {
  en: {
    appTitle: 'AI Chat2FS',
    tabChatToFolder: 'AI Reply → Folder',
    tabFolderToChat: 'Folder → AI Prompt',
    chatToFolderHeading: 'Paste the AI reply',
    chatToFolderHint:
      'Paste a response from ChatGPT, Claude, DeepSeek or Qwen. Code blocks and file paths are detected automatically.',
    chatToFolderPlaceholder: 'Paste the AI reply here…',
    parseButton: 'Parse',
    parsing: 'Parsing…',
    clearButton: 'Clear',
    noFilesDetected: 'No code blocks or file paths detected.',
    filesDetected: '{n} file(s) detected',
    nothingSelected: 'No files selected.',
    selectionStatus: '{selected} of {total} selected',
    selectAll: 'Select all',
    deselectAll: 'Deselect all',
    writeToFolder: 'Write to folder',
    writing: 'Writing…',
    downloadZip: 'Download ZIP',
    writeSuccess: 'Written {n} file(s).',
    writeError: 'Failed to write files.',
    zipReady: 'ZIP archive is ready.',
    zipError: 'Failed to build ZIP archive.',
    noPreview: 'Select a file to preview it.',
    previewTruncated: 'Preview truncated (file too large).',
    previewCopy: 'Copy',
    previewCopyAria: 'Copy file content',
    folderToChatHeading: 'Load a local project',
    folderToChatHint:
      'Pick a folder — every text file is read and packed into a single prompt you can paste into your favourite AI.',
    selectFolder: 'Select folder',
    readingFolder: 'Reading folder…',
    readingError: 'Failed to read folder.',
    folderLoaded: 'Loaded {n} file(s) from “{folder}”.',
    folderFallbackEmpty: 'No readable text files found in the selected folder.',
    formatLabel: 'Format',
    formatMarkdown: 'Markdown',
    formatXml: 'XML',
    copyForAI: 'Copy for AI',
    copiedToClipboard: 'Copied to clipboard.',
    copyFailed: 'Failed to copy.',
    resultPlaceholder: 'Packed output will appear here…',
    ignoredNotice:
      'Automatically ignored: node_modules, .git, dist, .env*, lock files, binary files.',
    noFolderSelected: 'No folder loaded yet.',
    browserUnsupported:
      'This browser cannot write to a folder directly. Use “Download ZIP” instead.',
    browserFallbackNotice:
      'Direct writing is unavailable in this browser — use “Download ZIP”. Folder packing works through the standard folder picker.',
    footerTagline: 'An independent tool by JOCRAY Lab · MIT License',
    themeToggle: 'Toggle theme',
    heroTitle: 'Turn AI replies into files?',
    pasteFromClipboard: 'Paste from clipboard',
    newSession: 'New session',
    sessionCleared: 'Session cleared.',
    clipboardEmpty: 'Clipboard is empty.',
    clipboardDenied: 'Clipboard access is unavailable. Paste manually with Ctrl+V.',
    sidebarToggle: 'Toggle sidebar',
    sidebarExpand: 'Expand sidebar',
    openSidebar: 'Open menu',
    languageMenu: 'Language',
    languageChoose: 'Choose interface language',
    faqButton: 'FAQ',
    faqTitle: 'FAQ',
    faqClose: 'Close',
    faqTab1: 'Privacy',
    faqTab2: 'AI Reply → Folder',
    faqTab3: 'Browsers',
    faqTab4: 'Folder → Prompt',
    faqQ1: 'Security & privacy: how are my files handled?',
    faqA1:
      'Everything is processed 100% locally in your browser. Your code and files are never uploaded or sent anywhere — there is no backend at all.\n\nOnce the page has loaded, all parsing, packing and writing happen on your device — no account, no telemetry, no network requests with your content.',
    faqQ2: 'How do I turn an AI reply into files?',
    faqA2:
      'Copy the full reply from your AI chat, then follow four quick steps:\n1. Click “Paste from clipboard” — the reply is parsed automatically.\n2. Review the detected file tree and preview any file.\n3. Untick anything you do not need.\n4. Click “Write to folder” and pick a destination.\n\nFolders are created on demand, so you never have to prepare the directory structure manually. Files without an extension — Dockerfile, Makefile, LICENSE, .gitignore — are recognised too.',
    faqQ3: 'Which browsers are supported?',
    faqA3:
      'Direct writing to a folder uses the File System Access API. It is available in Chrome, Edge, Yandex Browser and Opera (desktop).\n\nIn Firefox and Safari direct writing is unavailable — use the “Download ZIP” button instead: it builds the same file tree as a regular archive, entirely in your browser.\n\nThe “Folder → AI Prompt” mode works everywhere: when the File System Access API is missing, the standard folder picker is used instead.',
    faqQ4: 'What does the “Folder → AI Prompt” mode do?',
    faqA4:
      'It packs your whole project into a single Markdown or XML text you can paste into an AI chat, so the model sees the full context of your codebase.\n\nJunk is skipped automatically: node_modules, .git, dist, .env* files, lock files and binary assets never make it into the prompt. Files larger than 1 MiB are skipped as well.',
  },
  ru: {
    appTitle: 'AI Chat2FS',
    tabChatToFolder: 'Ответ ИИ → В папку',
    tabFolderToChat: 'Папка → В промпт',
    chatToFolderHeading: 'Вставьте ответ ИИ',
    chatToFolderHint:
      'Вставьте ответ из ChatGPT, Claude, DeepSeek или Qwen. Блоки кода и пути к файлам распознаются автоматически.',
    chatToFolderPlaceholder: 'Вставьте ответ ИИ сюда…',
    parseButton: 'Разобрать',
    parsing: 'Разбор…',
    clearButton: 'Очистить',
    noFilesDetected: 'Не найдено блоков кода или путей к файлам.',
    filesDetected: 'Найдено файлов: {n}',
    nothingSelected: 'Не выбрано ни одного файла.',
    selectionStatus: 'Выбрано {selected} из {total}',
    selectAll: 'Выбрать все',
    deselectAll: 'Снять всё',
    writeToFolder: 'Записать в папку',
    writing: 'Запись…',
    downloadZip: 'Скачать ZIP',
    writeSuccess: 'Записано файлов: {n}.',
    writeError: 'Не удалось записать файлы.',
    zipReady: 'ZIP-архив готов.',
    zipError: 'Не удалось собрать ZIP-архив.',
    noPreview: 'Выберите файл для предпросмотра.',
    previewTruncated: 'Предпросмотр обрезан (файл слишком большой).',
    previewCopy: 'Скопировать',
    previewCopyAria: 'Скопировать содержимое файла',
    folderToChatHeading: 'Загрузите локальный проект',
    folderToChatHint:
      'Выберите папку — все текстовые файлы будут прочитаны и собраны в единый промпт для вашего ИИ.',
    selectFolder: 'Выбрать папку',
    readingFolder: 'Чтение папки…',
    readingError: 'Не удалось прочитать папку.',
    folderLoaded: 'Загружено файлов: {n} из «{folder}».',
    folderFallbackEmpty: 'В выбранной папке не найдено читаемых текстовых файлов.',
    formatLabel: 'Формат',
    formatMarkdown: 'Markdown',
    formatXml: 'XML',
    copyForAI: 'Скопировать для ИИ',
    copiedToClipboard: 'Скопировано в буфер обмена.',
    copyFailed: 'Не удалось скопировать.',
    resultPlaceholder: 'Здесь появится результат сборки…',
    ignoredNotice:
      'Автоисключения: node_modules, .git, dist, .env*, lock-файлы, бинарные файлы.',
    noFolderSelected: 'Папка ещё не выбрана.',
    browserUnsupported:
      'Браузер не умеет записывать файлы в папку напрямую. Используйте «Скачать ZIP».',
    browserFallbackNotice:
      'Прямая запись недоступна в этом браузере — используйте «Скачать ZIP». Сборка папки в промпт работает через обычный выбор папки.',
    footerTagline: 'Независимый инструмент JOCRAY Lab · лицензия MIT',
    themeToggle: 'Переключить тему',
    heroTitle: 'Превратим ответ ИИ в файлы?',
    pasteFromClipboard: 'Вставить из буфера',
    newSession: 'Новая сессия',
    sessionCleared: 'Сессия очищена.',
    clipboardEmpty: 'Буфер обмена пуст.',
    clipboardDenied: 'Нет доступа к буферу обмена. Вставьте вручную через Ctrl+V.',
    sidebarToggle: 'Свернуть панель',
    sidebarExpand: 'Развернуть панель',
    openSidebar: 'Открыть меню',
    languageMenu: 'Язык',
    languageChoose: 'Выбрать язык интерфейса',
    faqButton: 'FAQ',
    faqTitle: 'Частые вопросы',
    faqClose: 'Закрыть',
    faqTab1: 'Приватность',
    faqTab2: 'Ответ ИИ → Папка',
    faqTab3: 'Браузеры',
    faqTab4: 'Папка → Промпт',
    faqQ1: 'Безопасность и приватность: как работают мои файлы?',
    faqA1:
      'Всё обрабатывается на 100% локально в вашем браузере. Код и файлы никуда не отправляются — сервера нет вообще.\n\nПосле загрузки страницы весь разбор, сборка и запись происходят на вашем устройстве: без аккаунта, без телеметрии и без сетевых запросов с вашим содержимым.',
    faqQ2: 'Как перенести ответ ИИ в папку?',
    faqA2:
      'Скопируйте полный ответ нейросети и выполните четыре простых шага:\n1. Нажмите «Вставить из буфера» — ответ разберётся автоматически.\n2. Проверьте дерево файлов и откройте предпросмотр.\n3. Снимите галочки с того, что не нужно.\n4. Нажмите «Записать в папку» и выберите папку назначения.\n\nВложенные папки создаются автоматически — готовить структуру каталогов вручную не нужно. Файлы без расширения — Dockerfile, Makefile, LICENSE, .gitignore — тоже распознаются.',
    faqQ3: 'Какие браузеры поддерживаются?',
    faqA3:
      'Прямая запись в папку использует File System Access API. Он доступен в Chrome, Edge, Яндекс Браузере и Opera (десктоп).\n\nВ Firefox и Safari прямая запись недоступна — используйте кнопку «Скачать ZIP»: она соберёт то же дерево файлов в обычный архив, полностью в вашем браузере.\n\nРежим «Папка → В промпт» работает везде: если File System Access API отсутствует, используется обычный системный выбор папки.',
    faqQ4: 'Что делает режим «Папка → В промпт»?',
    faqA4:
      'Он собирает весь проект в один текст в формате Markdown или XML для отправки в чат ИИ, чтобы модель видела полный контекст кодовой базы.\n\nМусор пропускается автоматически: node_modules, .git, dist, файлы .env*, lock-файлы и бинарные ассеты не попадают в промпт. Файлы больше 1 МиБ тоже пропускаются.',
  },
};

let currentLang: Language = 'en';

export function getLang(): Language {
  return currentLang;
}

export function setLang(lang: Language): void {
  currentLang = lang;
}

export function t(key: keyof Strings, vars?: Record<string, string | number>): string {
  let str = translations[currentLang][key] ?? String(key);
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      str = str.replace(new RegExp(`\\{${name}\\}`, 'g'), String(value));
    }
  }
  return str;
}

export function applyTranslations(doc: Document = document): void {
  doc.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n as keyof Strings | undefined;
    if (key) el.textContent = t(key);
  });
  doc
    .querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-i18n-placeholder]')
    .forEach((el) => {
      const key = el.dataset.i18nPlaceholder as keyof Strings | undefined;
      if (key) el.placeholder = t(key);
    });
  doc.querySelectorAll<HTMLElement>('[data-i18n-aria]').forEach((el) => {
    const key = el.dataset.i18nAria as keyof Strings | undefined;
    if (key) el.setAttribute('aria-label', t(key));
  });
  doc.querySelectorAll<HTMLElement>('[data-i18n-title]').forEach((el) => {
    const key = el.dataset.i18nTitle as keyof Strings | undefined;
    if (key) el.title = t(key);
  });
  const titleEl = doc.querySelector('title');
  if (titleEl) titleEl.textContent = t('appTitle');
  doc.documentElement.lang = currentLang;
}