# Changelog

All notable changes to **AI Chat2FS** will be documented in this file.

## [0.1.0] - 2026-12-07

### Added
- **AI Reply → Folder mode:** Multi-format parser supporting Markdown fenced code blocks, Repomix-style XML `<file path="...">` tags, and browser-rendered plain text copied directly from web pages.
- **Direct Filesystem Writing:** Recursive directory creation and selective file writing via the browser File System Access API, plus a client-side `.zip` download fallback (`JSZip`) for Firefox and Safari.
- **Interactive File Tree & Code Preview:** Select or deselect individual files and folders before writing, and inspect file contents in a live preview pane.
- **Folder → AI Prompt mode:** Recursive project reader that packs codebases into clean Markdown or XML prompts while automatically filtering out `node_modules`, `.git`, `dist`, `.env*`, lock files, and binary files.
- **Interface & Localization:** Minimalist graphite dark and light themes, one-click clipboard paste, bilingual UI (**English** and **Russian**), and a split-view interactive FAQ modal.
