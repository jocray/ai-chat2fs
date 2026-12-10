# Changelog

All notable changes to AI Chat2FS will be documented in this file.

## [0.2.0] - 2026-12-11

### Added

- **Agent tab — BYOK AI coding chat.** A Cursor/ChatGPT-style workspace with multiple independent chat threads persisted in `localStorage` (`ai-chat2fs:chats`): create, switch, inline rename, delete with confirmation, empty-list hint, and auto-titles derived from the first user message.
- **Bring Your Own Key settings with live verification.** Stores the API key strictly in `localStorage` (`ai-chat2fs:api-settings`) and verifies the connection on save before unlocking composer tools, with a one-click Reset option. Provider presets: OpenAI, Anthropic (direct browser access), Google Gemini, DeepSeek, Qwen / DashScope, xAI Grok, Mistral, Groq, OpenRouter, local Ollama (keyless), plus custom OpenAI-compatible endpoints.
- **Streaming responses.** `src/core/llm-client.ts` streams `chat/completions` and Anthropic `/messages` with `stream: true` via `fetch` + `ReadableStream` SSE parsing, renders tokens smoothly as they arrive, and supports stopping generation mid-stream.
- **Rich Markdown renderer** (`src/ui/markdown.ts`): headings, bold, italic, bulleted and numbered lists, inline code, blockquotes and fenced code blocks with a language badge and a one-click Copy button. Built entirely from DOM nodes — raw HTML in model output is never injected, eliminating XSS.
- **Attach Folder context.** Reuses `readDirectoryRecursive` / `buildTreeFromFileList` + `packFilesAsMarkdown` to attach a local project as conversation context, shown as a removable badge with the folder name and file count.
- **Detected Files card under AI replies.** Every completed assistant message is automatically run through `parseAIChat`; when files are found, an interactive card appears with the existing file tree (checkboxes), quick preview, “Write to folder” (`writeFilesToDirectory`) and “Download ZIP” (`createZipFromFiles`).
- **Library tab.** A two-column gallery with right-side category tabs (Coding skills & UI designs/effects) and 8 presets localized across all 6 UN languages: 4 coding skills with static SVG icons and 4 interactive UI effects rendered inside sandboxed iframes, with “Copy prompt” and “Use in Agent”.
- **Full 6 UN languages + RTL support.** Localized the entire app, FAQ, and Library presets into English (`en`), Russian (`ru`), Chinese (`zh`), Spanish (`es`), French (`fr`), and Arabic (`ar` with automatic `dir="rtl"`).
- **Static SVG icon system.** Extracted all UI icons into `public/image/icons/*.svg` rendered via CSS `mask-image` for clean theme adaptation.
- **FAQ entries 05 “Agent & BYOK” and 06 “Library”** documenting key-handling privacy guarantees and preset workflows across all 6 languages.

### Changed

- Navigation now has four tabs: AI Reply → Folder, Folder → AI Prompt, Agent, Library, with hover tooltips when the desktop sidebar is collapsed.
- Compact composer input in AI Reply → Folder and updated “New session” activation rules (enabled only after parsing files or loading a folder).
- Privacy copy (README, FAQ) clarified across all 6 languages.

## [0.1.1] - 2026-12-08

### Added

- Extensionless files in the parser. `Dockerfile`, `Makefile`, `LICENSE`, `README`, `CHANGELOG`, `CMakeLists.txt`, `Procfile`, `Gemfile`, `Rakefile`, `.gitignore`, `.gitattributes`, `.dockerignore` and `.editorconfig` are now recognised both in the project root and in nested folders (`docker/Dockerfile`), in headings, inline prose and leading code comments.
- Folder → AI Prompt in every browser. When `showDirectoryPicker` is unavailable (Firefox, Safari), a hidden `webkitdirectory` input is used and a virtual directory tree is built from `webkitRelativePath`, applying the same ignore rules and the 1 MiB per-file limit.
- Copy button in the preview header. Copies the full content of the currently previewed file (not the truncated preview) with a toast confirmation and a legacy clipboard fallback.
- Language dropdown. The `EN | RU` switch is replaced by a compact globe button with an upward dropdown, a checkmark on the active language, keyboard navigation and closing on selection, outside click or `Escape`.

### Changed

- Compact composer: input height reduced from 150px to 96px (84px on mobile), padding `12px 14px 10px`.
- Compact packer output: `.text-output` height reduced from 300px to 190px, `min-height` from 180px to 130px.
- Reworked light theme palette for clear layer separation: grey workspace (`#f3f4f6`), denser sidebar (`#eaecef`), white cards, readable borders (`#d1d5db` / `#9ca3af`) and higher-contrast text tokens.
- Path candidates are now validated by file name instead of a hard "must have an extension" rule; unsafe characters, absolute paths and `..` traversal remain rejected.

### Fixed

- FAQ modal on narrow screens: the overlay is hard-centred (`position: fixed; inset: 0; padding: 12px`), the dialog is `width: 100%; height: auto; max-height: 85dvh`, and the horizontal tab strip can no longer stretch the dialog beyond the viewport.
- The Markdown packer now emits a fence longer than any backtick run inside a file, so packed Markdown files survive a parse → pack → parse round trip.
- XML packing escapes `&`, `<`, `>` and attribute quotes correctly and no longer leaves trailing indentation inside `<file>` bodies.

## [0.1.0] - 2026-12-07

### Added

- AI Reply → Folder mode: Multi-format parser supporting Markdown fenced code blocks, Repomix-style XML `<file path="...">` tags, and browser-rendered plain text copied directly from web pages.
- Direct Filesystem Writing: Recursive directory creation and selective file writing via the browser File System Access API, plus a client-side `.zip` download fallback (`JSZip`) for Firefox and Safari.
- Interactive File Tree & Code Preview: Select or deselect individual files and folders before writing, and inspect file contents in a live preview pane.
- Folder → AI Prompt mode: Recursive project reader that packs codebases into clean Markdown or XML prompts while automatically filtering out `node_modules`, `.git`, `dist`, `.env*`, lock files, and binary files.
- Interface & Localization: Minimalist graphite dark and light themes, one-click clipboard paste, bilingual UI (English and Russian), and a split-view interactive FAQ modal.