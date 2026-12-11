# Contributing to AI Chat2FS

Thank you for your interest in improving **AI Chat2FS** — an open-source tool by **JOCRAY Lab** designed to make working with AI coding assistants effortless.

## How You Can Help

- **Report edge cases in AI formatting:** If a specific AI model (ChatGPT, Claude, DeepSeek, Qwen, Gemini, etc.) formats file paths or code blocks in a way that isn't recognized properly, open an Issue with a sample snippet.
- **Suggest UX improvements:** Ideas that reduce clicks and keep the interface clean and distraction-free are always welcome.
- **Improve translations or documentation:** Help refine the six UN language localizations (`en`, `ru`, `zh`, `es`, `fr`, `ar`).
- **Submit Pull Requests:** Fix bugs, extend parser patterns, or improve accessibility.

## Project Principles

1. **100% Client-Side:** No backend servers, external APIs, or telemetry. Everything must run locally in the user's browser.
2. **Zero Bloat:** The project intentionally uses vanilla TypeScript and Vite without heavy UI frameworks.
3. **Six-Language Parity:** Any new UI label or user-facing message must be added to all six UN language dictionaries (`en`, `ru`, `zh`, `es`, `fr`, `ar`).

## Technical Setup

1. Fork the repository and create a branch from `main`.
2. Install dependencies and start the development server:

```bash
npm install
npm run dev
```

3. Before opening a Pull Request, verify that type checking and production bundling pass without warnings:

```bash
npm run typecheck
npm run build
```

- Core parsing and filesystem logic lives in `src/core/`.
- UI components and localization live in `src/ui/` and `src/styles/main.css`.

## Commit Messages

Keep commit messages short, imperative, and in present tense — for example, `fix markdown fence parsing`, `add Gemini preset`, `improve RTL layout`.

## License

By contributing, you agree that your contributions are released under the same [MIT License](LICENSE) that covers the project.