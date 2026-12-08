# Changelog

All notable changes to AI Chat2FS will be documented in this file.

## [0.1.1] - 2026-12-08

### Added
- **Extensionless files in the parser.** `Dockerfile`, `Makefile`, `LICENSE`, `README`, `CHANGELOG`, `CMakeLists.txt`, `Procfile`, `Gemfile`, `Rakefile`, `.gitignore`, `.gitattributes`, `.dockerignore` and `.editorconfig` are now recognised both in the project root and in nested folders (`docker/Dockerfile`), in headings, inline prose and leading code comments.
- **Folder → AI Prompt in every browser.** When `showDirectoryPicker` is unavailable (Firefox, Safari), a hidden `webkitdirectory` input is used and a virtual directory tree is built from `webkitRelativePath`, applying the same ignore rules and the 1 MiB per-file limit.
- **Copy button in the preview header.** Copies the full content of the currently previewed file (not the truncated preview) with a toast confirmation and a legacy clipboard fallback.
- **Language dropdown.** The `EN | RU` switch is replaced by a compact globe button with an upward dropdown, a checkmark on the active language, keyboard navigation and closing on selection, outside click or `Escape`.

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