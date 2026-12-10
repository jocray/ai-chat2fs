<div align="center">
  <img src="public/image/preview/ai-chat2fs-banner.png" alt="AI Chat2FS Banner" width="100%" />
  <h1>AI Chat2FS</h1>
  <p><strong>Turn AI chat replies into real project folders, pack local folders into AI prompts — and code with a BYOK agent that writes files straight to disk.</strong></p>
  <p>
    <a href="https://jocray.github.io/ai-chat2fs/"><strong>Open Web App</strong></a> ·
    <a href="README_ru.md">Русская версия</a> ·
    <a href="CHANGELOG.md">Changelog</a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/version-0.2.0-7C6DF2?style=flat-square" alt="Version 0.2.0" />
    <img src="https://img.shields.io/badge/license-MIT-3FB950?style=flat-square" alt="MIT License" />
    <img src="https://img.shields.io/badge/privacy-100%25%20client--side-1E90D6?style=flat-square" alt="100% Client-Side" />
    <img src="https://img.shields.io/badge/by-JOCRAY%20Lab-171717?style=flat-square" alt="JOCRAY Lab" />
  </p>
</div>

## Why AI Chat2FS?

Working with AI assistants like ChatGPT, Claude, DeepSeek, or Qwen often turns into tedious manual work: copying 10–15 code blocks one by one, creating nested folders by hand, and overwriting existing files without making a mistake.

AI Chat2FS removes that friction. It acts as an instant, zero-setup bridge between your browser AI chat and your local filesystem — no installations, no accounts, and no subscriptions required.

## What You Can Do

- **AI Reply → Folder**: Paste an entire AI response (whether copied via the chat's Copy button or simply highlighted with your mouse), review the detected directory tree, preview files, uncheck anything unnecessary, and write everything straight to a folder on your disk in one click.
- **Folder → AI Prompt**: Select any local project folder to pack all relevant text files into a clean Markdown or XML prompt ready to paste into an AI chat.
- **Agent (BYOK)** *(new in 0.2.0)*: A built-in AI coding chat that uses **your own API key** with instant connection verification. Multiple persistent chat threads, streaming responses, rich Markdown rendering, an “Attach folder” context badge — and every reply is automatically scanned for files you can write to disk or download as a ZIP without leaving the tab.
- **Library** *(new in 0.2.0)*: A curated gallery of coding skills and interactive UI design effects with live visual previews. Copy a prompt to any AI chat, or press “Use in Agent” to start a new chat with the preset as its system prompt.
- **Smart Junk Filtering**: Automatically skips `node_modules`, `.git`, `dist`, `.env*`, lock files, and binary assets so your secrets never leak into prompts.
- **6 UN Languages & Adaptive Interface**: Instant switching between English, Russian, Chinese, Spanish, French, and Arabic (with full RTL layout support), plus Dark and Light themes.

## Agent: Bring Your Own Key

The Agent tab is a compact Cursor-style workspace that runs entirely in your browser:

1. Open **API settings** and pick a provider preset — **OpenAI**, **Anthropic**, **Google Gemini**, **DeepSeek**, **Qwen / DashScope**, **xAI Grok**, **Mistral**, **Groq**, **OpenRouter**, **Ollama (local)** — or enter any **custom OpenAI-compatible endpoint**.
2. Click **Save settings** — the app runs a live verification check to confirm your key, endpoint, and model work before unlocking the chat tools.
3. Optionally **attach a project folder**: it is packed with the same ignore rules as the prompt packer and attached to the conversation as context.
4. Ask anything. Responses stream token-by-token; when the reply contains files, a **Detected files** card appears right under the message — review the tree, preview, then **Write to folder** or **Download ZIP**.

**Privacy guarantee:** your API key is stored only in your browser's `localStorage` (`ai-chat2fs:api-settings`) and is sent **directly to the provider you choose** — there is no AI Chat2FS server in the middle, no telemetry and no key logging. Chat threads live in `localStorage` (`ai-chat2fs:chats`); attached folders are packed in memory for the current session only.

## Library: Prompts & Design Effects

Eight practical presets localized across all 6 UN languages:

- **Coding skills**: Strict TypeScript Architect, Clean Refactoring, Security Audit, Unit Test Engineer.
- **UI designs & effects**: Glassmorphism Card, Bento Grid Layout, Swiss Monochrome Brutalism, Ambient Glow Hero — each rendered as an interactive live miniature inside a sandboxed preview.

Every preset asks the model to answer with path headings and fenced code blocks, so results flow straight into the Agent's detected-files card and onto your disk.

## Interface & Workflow

Paste an AI response, pack local folders, chat with a BYOK coding agent, and test interactive UI presets in one workspace:

<p align="center">
  <img src="public/image/preview/ai-chat2fs-demo.gif" alt="AI Chat2FS Demo" width="100%" />
</p>

## Browser Compatibility

| Browser | Direct Folder Write & Read | ZIP Download Fallback | Agent (streaming chat) |
| --- | --- | --- | --- |
| Google Chrome (86+) | Yes | Yes | Yes |
| Microsoft Edge (86+) | Yes | Yes | Yes |
| Yandex Browser / Opera / Brave | Yes | Yes | Yes |
| Mozilla Firefox | No (API restricted) | Yes | Yes |
| Apple Safari | No (API restricted) | Yes | Yes |

Note: Direct access to local directories uses the standard browser File System Access API, which requires explicit user permission via the native OS folder picker. The Agent only needs `fetch` + `ReadableStream`, so it works in any modern browser.

## Under the Hood & Local Development

For developers who want to inspect the architecture, run the project locally, or contribute:

**Tech Stack**: Vanilla TypeScript (`strict: true`), Vite, CSS custom properties, and `JSZip` (for archive fallback). Zero UI frameworks, zero backend dependencies.

**Architecture**:

- `src/core/` — Pure business logic: multi-format parser (`parser.ts`), recursive directory writer (`fs-writer.ts`), project packer (`fs-packer.ts`), ignore filters (`ignore.ts`), ZIP fallback (`zip-fallback.ts`), streaming & verification BYOK LLM client (`llm-client.ts`), chat persistence (`chat-store.ts`), clipboard (`clipboard.ts`) and directory-picker helpers (`fs-access.ts`).
- `src/ui/` — Interactive file tree (`tree-view.ts`), toast notifications (`notifications.ts`), 6-language localization + RTL (`i18n.ts`), safe Markdown renderer (`markdown.ts`), Agent workspace (`agent-view.ts`), Library gallery (`library-view.ts`) and shared DOM helpers (`dom.ts`).
- `src/data/` — Fully localized Library presets (`library-presets.ts`).

**Run Locally**:

```bash
git clone https://github.com/jocray/ai-chat2fs.git
cd ai-chat2fs
npm install
npm run dev
```

Before opening a Pull Request, verify `npm run typecheck` and `npm run build` pass without warnings.

## License

Released under the [MIT License](LICENSE) · Created by JOCRAY Lab.