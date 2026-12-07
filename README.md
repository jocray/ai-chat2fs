<div align="center">
  <img src="public/image/preview/ai-chat2fs-banner.png" alt="AI Chat2FS Banner" width="100%" />

  <h1>AI Chat2FS</h1>
  <p><strong>Turn AI chat replies into real project folders — and pack local folders into AI prompts.</strong></p>

  <p>
    <a href="https://jocray.github.io/ai-chat2fs/"><strong>Open Web App</strong></a> ·
    <a href="README_ru.md">Русская версия</a> ·
    <a href="CHANGELOG.md">Changelog</a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/version-0.1.0-7C6DF2?style=flat-square" alt="Version 0.1.0" />
    <img src="https://img.shields.io/badge/license-MIT-3FB950?style=flat-square" alt="MIT License" />
    <img src="https://img.shields.io/badge/privacy-100%25%20client--side-1E90D6?style=flat-square" alt="100% Client-Side" />
    <img src="https://img.shields.io/badge/by-JOCRAY%20Lab-171717?style=flat-square" alt="JOCRAY Lab" />
  </p>
</div>

---

## Why AI Chat2FS?

Working with AI assistants like ChatGPT, Claude, DeepSeek, or Qwen often turns into tedious manual work: copying 10–15 code blocks one by one, creating nested folders by hand, and overwriting existing files without making a mistake.

**AI Chat2FS** removes that friction. It acts as an instant, zero-setup bridge between your browser AI chat and your local filesystem — no installations, no accounts, and no subscriptions required.

### What You Can Do

- **AI Reply → Folder:** Paste an entire AI response (whether copied via the chat's *Copy* button or simply highlighted with your mouse), review the detected directory tree, preview files, uncheck anything unnecessary, and write everything straight to a folder on your disk in one click.
- **Folder → AI Prompt:** Select any local project folder to pack all relevant text files into a clean **Markdown** or **XML** prompt ready to paste into an AI chat.
- **Smart Junk Filtering:** Automatically skips `node_modules`, `.git`, `dist`, `.env*`, lock files, and binary assets so your secrets never leak into prompts.
- **Complete Privacy:** Everything runs 100% locally inside your browser tab. Your code never touches any external server.
- **Bilingual & Adaptive Interface:** Instant switching between **English** and **Russian**, plus **Dark** and **Light** themes.

---

## Interface & Workflow

### 1. Turning AI Replies into Files
Paste the response, inspect the auto-generated file tree, preview any file, and write directly to disk (or export as a `.zip` archive).

<p align="center">
  <img src="public/image/preview/screen-workspace.png" alt="AI Reply to Folder Workspace" width="100%" />
</p>

### 2. Packing a Local Project for AI
Load a folder to generate a structured prompt with a directory tree and syntax-labeled code blocks.

<p align="center">
  <img src="public/image/preview/screen-packer.png" alt="Folder to AI Prompt Packer" width="100%" />
</p>

### 3. Built-in Help & Browser Guidance
A clean split-view FAQ explains privacy guarantees, workflow steps, and browser capabilities right inside the app.

<p align="center">
  <img src="public/image/preview/screen-faq.png" alt="Split-view FAQ Modal" width="100%" />
</p>

---

## Browser Compatibility

| Browser | Direct Folder Write & Read | ZIP Download Fallback |
| :--- | :---: | :---: |
| **Google Chrome** (86+) | Yes | Yes |
| **Microsoft Edge** (86+) | Yes | Yes |
| **Yandex Browser / Opera / Brave** | Yes | Yes |
| **Mozilla Firefox** | No (API restricted) | Yes |
| **Apple Safari** | No (API restricted) | Yes |

> **Note:** Direct access to local directories uses the standard browser **File System Access API**, which requires explicit user permission via the native OS folder picker.

---

## Under the Hood & Local Development

For developers who want to inspect the architecture, run the project locally, or contribute:

- **Tech Stack:** Vanilla TypeScript (`strict: true`), Vite, CSS custom properties, and `JSZip` (for archive fallback). Zero UI frameworks, zero backend dependencies.
- **Architecture:**
  - `src/core/` — Pure business logic: multi-format parser (`parser.ts`), recursive directory writer (`fs-writer.ts`), project packer (`fs-packer.ts`), ignore filters (`ignore.ts`), and ZIP fallback (`zip-fallback.ts`).
  - `src/ui/` — Interactive file tree (`tree-view.ts`), toast notifications (`notifications.ts`), and bilingual localization (`i18n.ts`).
- **Run Locally:**

```bash
git clone https://github.com/jocray/ai-chat2fs.git
cd ai-chat2fs
npm install
npm run dev
```

---

## License

Released under the [MIT License](LICENSE) · Created by **JOCRAY Lab**.
