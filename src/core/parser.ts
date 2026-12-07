import type { ParsedFile } from '../types';
import { extensionFromLanguage, languageFromPath } from './ignore';

let idCounter = 0;

function nextId(): string {
  return `f${idCounter++}`;
}

/** Sanitises a candidate path. Returns `null` if the path is invalid or unsafe. */
export function sanitizePath(candidate: string | null | undefined): string | null {
  if (!candidate) return null;
  let path = candidate.trim();
  if (!path) return null;

  // Strip surrounding backticks / quotes / asterisks.
  path = path.replace(/^[`'"*]+/, '').replace(/[`'"*]+$/, '').trim();
  if (!path) return null;

  // Strip leading `./` and `.\`.
  path = path.replace(/^\.\/+/, '').replace(/^\.\\+/, '');

  // Reject absolute paths and Windows drive letters.
  if (path.startsWith('/') || path.startsWith('\\')) return null;
  if (/^[a-zA-Z]:[\\/]/.test(path)) return null;

  // Reject path traversal segments.
  const segments = path.split(/[\\/]+/);
  if (segments.some((seg) => seg === '..' || seg === '.')) {
    if (segments.some((seg) => seg === '..')) return null;
  }

  const filtered = segments.filter((seg) => seg.length > 0 && seg !== '.');
  if (filtered.length === 0) return null;

  // Require a file name with an extension.
  const fileName = filtered[filtered.length - 1];
  if (!/\.[\w+-]+$/.test(fileName)) return null;

  return filtered.join('/');
}

interface FenceBlock {
  lang: string;
  content: string;
  precedingLines: string[];
}

/** Extracts fenced code blocks with their preceding lines for heading detection. */
function parseFences(text: string): FenceBlock[] {
  const lines = text.split('\n');
  const blocks: FenceBlock[] = [];

  let inFence = false;
  let fenceChar = '';
  let fenceLen = 0;
  let fenceLang = '';
  let content: string[] = [];
  let startLine = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!inFence) {
      const open = line.match(/^\s*(`{3,}|~{3,})\s*([\w+-]*)\s*$/);
      if (open) {
        inFence = true;
        fenceChar = open[1][0];
        fenceLen = open[1].length;
        fenceLang = open[2].toLowerCase();
        content = [];
        startLine = i;
      }
    } else {
      const close = line.match(/^\s*(`{3,}|~{3,})\s*$/);
      if (close && close[1][0] === fenceChar && close[1].length >= fenceLen) {
        blocks.push({
          lang: fenceLang,
          content: content.join('\n'),
          precedingLines: lines.slice(Math.max(0, startLine - 6), startLine),
        });
        inFence = false;
      } else {
        content.push(line);
      }
    }
  }

  return blocks;
}

/** Full-line heading patterns. */
function extractPathFromHeadingLine(line: string): string | null {
  const patterns: RegExp[] = [
    // ### 1. src/main.ts  /  ## src/main.ts
    /^\s*#{1,6}\s+(?:\d+[.)]\s+)?(?:\*\*|`)?([^\s*`]+?\.[\w+-]+)`?(?:\*\*)?\s*$/,
    // **src/main.ts**
    /^\s*\*\*([^\s*]+\.[\w+-]+)\*\*\s*$/,
    // `src/main.ts`
    /^\s*`([^\s`]+\.[\w+-]+)`\s*$/,
    // - src/main.ts  /  * src/main.ts
    /^\s*[-*+]\s+(?:\*\*|`)?([^\s*`]+\.[\w+-]+)`?(?:\*\*)?\s*$/,
    // Plain path on its own line: src/main.ts
    /^\s*([a-zA-Z0-9_\-./]+\.[\w+-]+)\s*$/,
  ];

  for (const re of patterns) {
    const m = line.match(re);
    if (m) return m[1];
  }
  return null;
}

/** Inline (within prose) patterns as a lower-priority fallback. */
function extractPathFromInlineLine(line: string): string | null {
  const backtick = line.match(/`([^\s`]+\.[\w+-]+)`/);
  if (backtick) return backtick[1];

  const bold = line.match(/\*\*([^\s*]+\.[\w+-]+)\*\*/);
  if (bold) return bold[1];

  return null;
}

/** Searches the lines immediately preceding a fence for a path. */
function extractPathFromPreceding(lines: string[]): string | null {
  if (lines.length === 0) return null;
  const tail = lines.slice(-6);

  // Pass 1: strict heading match, nearest first.
  for (let i = tail.length - 1; i >= 0; i--) {
    const p = extractPathFromHeadingLine(tail[i]);
    if (p) return p;
  }

  // Pass 2: inline match on the closest non-empty line.
  for (let i = tail.length - 1; i >= 0; i--) {
    const line = tail[i].trim();
    if (!line) continue;
    return extractPathFromInlineLine(line);
  }

  return null;
}

/** Checks the first line inside a fence for a leading comment path. */
function extractPathFromFirstLine(content: string): string | null {
  const firstLine = (content.split('\n')[0] ?? '').trim();
  if (!firstLine) return null;

  const patterns: RegExp[] = [
    /^\/\/\s*([^\s]+\.[\w+-]+)\s*$/,
    /^#\s*([^\s]+\.[\w+-]+)\s*$/,
    /^\/\*\s*([^\s*]+\.[\w+-]+)\s*\*\/\s*$/,
    /^<!--\s*([^\s-]+\.[\w+-]+)\s*-->\s*$/,
    /^--\s*([^\s]+\.[\w+-]+)\s*$/,
    /^;\s*([^\s]+\.[\w+-]+)\s*$/,
    /^%\s*([^\s]+\.[\w+-]+)\s*$/,
  ];

  for (const re of patterns) {
    const m = firstLine.match(re);
    if (m) return m[1];
  }
  return null;
}

/** Extracts `<file path="...">...</file>` blocks (Repomix format). */
function extractXmlBlocks(text: string): { xmlFiles: Array<{ path: string; content: string }>; stripped: string } {
  const xmlFiles: Array<{ path: string; content: string }> = [];
  const stripped = text.replace(/<file\s+path="([^"]+)"\s*>([\s\S]*?)<\/file>/g, (_match, path: string, content: string) => {
    xmlFiles.push({
      path,
      content: content.replace(/^\n+/, '').replace(/\n+$/, ''),
    });
    return '';
  });
  return { xmlFiles, stripped };
}

function makeParsedFile(path: string, content: string, language: string): ParsedFile {
  return {
    id: nextId(),
    path,
    language,
    content,
    selected: true,
  };
}

const SERVICE_LANGUAGE_WORDS = new Set<string>([
  'html',
  'htm',
  'css',
  'scss',
  'sass',
  'less',
  'javascript',
  'js',
  'mjs',
  'cjs',
  'jsx',
  'typescript',
  'ts',
  'tsx',
  'mts',
  'cts',
  'python',
  'py',
  'json',
  'jsonc',
  'json5',
  'bash',
  'sh',
  'shell',
  'zsh',
  'fish',
  'console',
  'text',
  'plaintext',
  'plain text',
  'markdown',
  'md',
  'yaml',
  'yml',
  'xml',
  'svg',
  'sql',
  'java',
  'c',
  'cpp',
  'c++',
  'csharp',
  'cs',
  'go',
  'rust',
  'rs',
  'ruby',
  'rb',
  'php',
  'swift',
  'kotlin',
  'kt',
  'dart',
  'lua',
  'perl',
  'r',
  'scala',
  'vue',
  'svelte',
  'astro',
  'dockerfile',
  'diff',
  'ini',
  'toml',
  'properties',
  'graphql',
  'gql',
]);

const COPY_SERVICE_RE = /^(?:copy|copy code|copycode|копировать|копировать код|скопировать|скопировать код)$/i;

const KNOWN_FILE_EXTENSIONS = new Set<string>([
  'html',
  'htm',
  'css',
  'scss',
  'sass',
  'less',
  'js',
  'mjs',
  'cjs',
  'jsx',
  'ts',
  'tsx',
  'mts',
  'cts',
  'json',
  'jsonc',
  'json5',
  'md',
  'mdx',
  'markdown',
  'txt',
  'py',
  'pyw',
  'java',
  'c',
  'h',
  'cc',
  'cpp',
  'cxx',
  'hpp',
  'hxx',
  'cs',
  'go',
  'rs',
  'rb',
  'php',
  'swift',
  'kt',
  'kts',
  'dart',
  'lua',
  'pl',
  'pm',
  'r',
  'scala',
  'sh',
  'bash',
  'zsh',
  'fish',
  'ps1',
  'bat',
  'cmd',
  'sql',
  'yaml',
  'yml',
  'xml',
  'svg',
  'toml',
  'ini',
  'cfg',
  'conf',
  'env',
  'vue',
  'svelte',
  'astro',
  'gradle',
  'properties',
  'proto',
  'graphql',
  'gql',
  'tf',
  'tfvars',
  'hcl',
  'ex',
  'exs',
  'erl',
  'hrl',
  'clj',
  'cljs',
  'fs',
  'fsx',
  'vb',
  'asm',
  's',
  'v',
  'vh',
  'sv',
  'vhd',
  'vhdl',
]);

function isServiceLine(line: string): boolean {
  const normalized = line.trim().toLowerCase().replace(/:$/, '');
  if (!normalized) return false;
  if (COPY_SERVICE_RE.test(normalized)) return true;
  return SERVICE_LANGUAGE_WORDS.has(normalized);
}

function trimLeadingServiceLines(lines: string[]): string[] {
  let start = 0;

  while (start < lines.length && lines[start].trim() === '') start++;

  while (start < lines.length && isServiceLine(lines[start])) {
    start++;
    while (start < lines.length && lines[start].trim() === '') start++;
  }

  return lines.slice(start);
}

function isSeparatorLine(line: string): boolean {
  return /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line);
}

function isLikelyPathCandidate(candidate: string): boolean {
  const value = candidate.trim();
  if (!value) return false;
  if (value.includes('/') || value.includes('\\')) return true;

  const dot = value.lastIndexOf('.');
  if (dot === -1 || dot === value.length - 1) return false;

  return KNOWN_FILE_EXTENSIONS.has(value.slice(dot + 1).toLowerCase());
}

/** Detects a path-like heading in already-rendered text without fences. */
function extractPlainPathHeading(line: string): string | null {
  const trimmed = line.trim();
  if (!trimmed || trimmed.length > 240) return null;

  const strongPatterns: RegExp[] = [
    /^\s*#{1,6}\s+(?:\d+[.)]\s+)?(?:\*\*|`)?([^\s*`]+\.[\w+-]+)`?(?:\*\*)?\s*$/,
    /^\s*\*\*([^\s*]+\.[\w+-]+)\*\*\s*$/,
    /^\s*`([^\s`]+\.[\w+-]+)`\s*$/,
    /^\s*[-*+]\s+(?:\*\*|`)?([^\s*`]+\.[\w+-]+)`?(?:\*\*)?\s*$/,
    /^\s*\d+[.)]\s+(?:\*\*|`)?([^\s*`]+\.[\w+-]+)`?(?:\*\*)?\s*$/,
    /^\s*(?:file|path|filename|файл|путь)\s*[:\-]\s*(?:\*\*|`)?([^\s*`]+\.[\w+-]+)`?(?:\*\*)?\s*$/i,
    /^\s*#{1,6}\s+(?:file|path|filename|файл|путь)\s*[:\-]\s*(?:\*\*|`)?([^\s*`]+\.[\w+-]+)`?(?:\*\*)?\s*$/i,
  ];

  for (const re of strongPatterns) {
    const match = trimmed.match(re);
    if (match) return match[1];
  }

  const weak = trimmed.match(/^([a-zA-Z0-9_\-./]+\.[\w+-]+)$/);
  if (weak && isLikelyPathCandidate(weak[1])) return weak[1];

  return null;
}

/** Detects explanatory prose that starts after a rendered code block. */
function isExplanatoryLine(line: string, blockLines: string[]): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  if (blockLines.length === 0) return false;
  if (blockLines[blockLines.length - 1].trim() !== '') return false;

  if (/^#{2,6}\s+(?:note|notes|explanation|summary|changes|usage|example|important|warning|примечание|объяснение|пояснение|итог|изменения|использование|важно)\b/i.test(trimmed)) {
    return true;
  }

  if (/^(?:note|notes|explanation|summary|changes|usage|example|important|warning|примечание|объяснение|пояснение|итог|изменения|использование|важно)\s*:/i.test(trimmed)) {
    return true;
  }

  if (/^(?:This|These|The above|The following|Below|Вот|Это|Данный|Данное|Данные|Эти|Ниже)(?:\s|$)/.test(trimmed)) {
    return true;
  }

  return false;
}

function makeUniquePath(path: string, existing: ParsedFile[]): string {
  let candidate = path;
  let n = 2;
  const original = path;

  while (existing.some((file) => file.path === candidate)) {
    const dot = original.lastIndexOf('.');
    if (dot === -1) {
      candidate = `${original}-${n++}`;
    } else {
      candidate = `${original.slice(0, dot)}-${n++}${original.slice(dot)}`;
    }
  }

  return candidate;
}

/** Fallback parser for already-rendered text where fences were stripped by the browser. */
function parsePlainRenderedText(text: string): ParsedFile[] {
  const lines = text.split('\n');
  const result: ParsedFile[] = [];
  let current: { path: string; lines: string[] } | null = null;

  const flush = () => {
    if (!current) return;

    const block = current;
    current = null;

    const content = trimLeadingServiceLines(block.lines)
      .join('\n')
      .replace(/^\n+/, '')
      .replace(/\n+$/, '');

    if (!content.trim()) return;

    const uniquePath = makeUniquePath(block.path, result);
    result.push(makeParsedFile(uniquePath, content, languageFromPath(uniquePath)));
  };

  for (const line of lines) {
    const heading = extractPlainPathHeading(line);
    if (heading) {
      const safe = sanitizePath(heading);
      if (safe) {
        flush();
        current = { path: safe, lines: [] };
        continue;
      }
    }

    if (!current) continue;

    if (isSeparatorLine(line)) {
      flush();
      continue;
    }

    if (isExplanatoryLine(line, current.lines)) {
      flush();
      continue;
    }

    current.lines.push(line);
  }

  flush();
  return result;
}

/**
 * Parses an AI chat reply into a list of {@link ParsedFile} entries.
 * The returned files are ordered as they appear in the reply: XML blocks
 * are emitted first (in order of appearance), followed by fenced blocks.
 * If neither XML nor fenced blocks produce files, a fallback parser for
 * already-rendered plain text is used.
 */
export function parseAIChat(raw: string): ParsedFile[] {
  if (!raw || !raw.trim()) return [];
  const normalised = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  const result: ParsedFile[] = [];
  let untitledCounter = 1;

  const { xmlFiles, stripped } = extractXmlBlocks(normalised);

  for (const xml of xmlFiles) {
    const safe = sanitizePath(xml.path);
    if (!safe) continue;
    result.push(makeParsedFile(safe, xml.content, languageFromPath(safe)));
  }

  const fences = parseFences(stripped);

  for (const fence of fences) {
    let candidate =
      extractPathFromPreceding(fence.precedingLines) ??
      extractPathFromFirstLine(fence.content);

    let safe = sanitizePath(candidate);

    if (!safe) {
      const ext = extensionFromLanguage(fence.lang);
      safe = `untitled-${untitledCounter++}.${ext}`;
      while (result.some((f) => f.path === safe)) {
        safe = `untitled-${untitledCounter++}.${ext}`;
      }
    } else {
      // Deduplicate collisions by suffixing.
      let n = 2;
      const original = safe;
      while (result.some((f) => f.path === safe)) {
        const dot = original.lastIndexOf('.');
        if (dot === -1) {
          safe = `${original}-${n++}`;
        } else {
          safe = `${original.slice(0, dot)}-${n++}${original.slice(dot)}`;
        }
      }
    }

    const language = fence.lang || languageFromPath(safe);
    result.push(makeParsedFile(safe, fence.content, language));
  }

  if (result.length === 0) {
    result.push(...parsePlainRenderedText(normalised));
  }

  return result;
}