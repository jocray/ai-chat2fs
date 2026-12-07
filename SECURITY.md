# Security Policy

## Privacy & Architecture Guarantee

**AI Chat2FS** is designed as a 100% client-side web application hosted on GitHub Pages:

- **No Server Processing:** There is no backend server, database, or cloud storage. All parsing, packing, and file writing happen strictly in your browser's memory.
- **Explicit OS Permissions:** Access to your local filesystem relies on the standard browser **File System Access API** (`window.showDirectoryPicker()`). The app can only read or write inside the specific directory you explicitly select and approve.
- **Automatic Secret Exclusion:** When packing a local folder into an AI prompt, sensitive files and directories (`.env`, `.env.*`, `.git`, `node_modules`, lock files, and binary assets) are excluded by default.
- **Path Traversal Protection:** Every parsed file path is sanitized before writing to block parent-directory escapes (`..`), absolute paths, or drive-letter prefixes.

## Supported Versions

| Version | Supported |
| :--- | :---: |
| `0.1.x` | Yes |

## Reporting a Vulnerability

If you discover a security issue (such as a path sanitization bypass or unintended file exposure), please report it responsibly:

- Open a private security advisory via the **Security** tab on [GitHub](https://github.com/jocray/ai-chat2fs/security), or contact **JOCRAY Lab** directly before disclosing the issue publicly.
- Please include steps to reproduce and a sample input if applicable.
