/**
 * Multi-format parser for AI chat replies: Repomix-style XML blocks,
 * Markdown fenced code blocks and already-rendered plain text.
 */
import type { ParsedFile } from '../types';
import { extensionFromLanguage, languageFromPath } from './ignore';

let idCounter = 0;

function nextId(): string {
  return `f${idCounter++}`;
}

const EXTENSIONLESS_FILE_NAMES: ReadonlySet<string> = new Set([
  'dockerfile',
  'makefile',
  'license',
  'readme',
  'changelog',
  'cmakelists.txt',
  'procfile',
  'gemfile',
  'rakefile',
  '.gitignore',
  '.gitattributes',
  '.dockerignore',
  '.editorconfig',
]);

const KNOWN_FILE_EXTENSIONS: ReadonlySet<string> = new Set([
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

const SERVICE_LANGUAGE_WORDS: ReadonlySet<string> = new Set([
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
  'makefile',
  'diff',
  'ini',
  'toml',
  'properties',
  'graphql',
  'gql',
]);

const COPY_SERVICE_RE =
  /^(?:copy|copy code|copycode|копировать|копировать код|скопировать|скопировать код)$/i;

const FILE_NAME_WITH_EXTENSION_RE = /\.[\w+-]+$/;

const BARE_PATH_RE = /^\s*([A-Za-z0-9._\-/\\]+)\s*$/;

const DECORATED_PATH_PATTERNS: readonly RegExp[] = [
  /^\s*#{1,6}\s+(?:\d+[.)]\s+)?(?:\*\*|`)?([^\s`*]+)`?(?:\*\*)?\s*$/,
  /^\s*\*\*([^\s*]+)\*\*\s*$/,
  /^\s*`([^\s`]+)`\s*$/,
  /^\s*[-*+]\s+(?:\*\*|`)?([^\s`*]+)`?(?:\*\*)?\s*$/,
  /^\s*\d+[.)]\s+(?:\*\*|`)?([^\s`*]+)`?(?:\*\*)?\s*$/,
  /^\s*(?:file|path|filename|файл|путь)\s*[:-]\s+(?:\*\*|`)?([^\s`*]+)`?(?:\*\*)?\s*$/i,
  /^\s*#{1,6}\s+(?:file|path|filename|файл|путь)\s*[:\-]\s+(?:\*\*|`)?([^\s`*]+)`?(?:\*\*)?\s*$/i,
];

const FIRST_LINE_PATH_PATTERNS: readonly RegExp[] = [
  /^\/\/\s*([^\s]+)\s*$/,
  /^#\s*([^\s]+)\s*$/,
  /^\/\*\s*([^\s*]+)\s*\*\/\s*$/,
  /^<!--\s*([^\s-]+)\s*-->\s*$/,
  /^--\s*([^\s]+)\s*$/,
  /^;\s*([^\s]+)\s*$/,
  /^%\s*([^\s]+)\s*$/,
];

function fileNameOf(candidate: string): string {
  const segments = candidate.split(/[\\/]+/);
  return segments[segments.length - 1] ?? '';
}

function trimPathCandidate(candidate: string): string {
  return candidate
    .trim()
    .replace(/^[`'"*]+/, '')
    .replace(/[`'"*:,;]+$/, '')
    .trim();
}

function isExtensionlessFileName(fileName: string): boolean {
  return EXTENSIONLESS_FILE_NAMES.has(fileName.toLowerCase());
}

function hasRecognisedFileName(fileName: string): boolean {
  if (!fileName) return false;
  if (isExtensionlessFileName(fileName)) return true;
  return FILE_NAME_WITH_EXTENSION_RE.test(fileName);
}

/** Sanitises a candidate path. Returns `null` if the path is invalid or unsafe. */
export function sanitizePath(candidate: string | null | undefined): string | null {
  if (!candidate) return null;
  const path = trimPathCandidate(candidate).replace(/^(?:\.[\\/])+/, '');
  if (!path) return null;
  if (path.startsWith('/') || path.startsWith('\\')) return null;
  if (/^[a-zA-Z]:[\\/]/.test(path)) return null;

  const segments = path.split(/[\\/]+/);
  if (segments.some((segment) => segment === '..')) return null;

  const filtered = segments.filter((segment) => segment.length > 0 && segment !== '.');
  if (filtered.length === 0) return null;
  if (filtered.some((segment) => /[<>:"|?*\u0000-\u001f]/.test(segment))) return null;
  if (!hasRecognisedFileName(filtered[filtered.length - 1])) return null;

  return filtered.join('/');
}

interface FenceBlock {
  lang: string;
  content: string;
  precedingLines: string[];
}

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
      continue;
    }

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

  return blocks;
}

function matchDecoratedPath(line: string): string | null {
  for (const pattern of DECORATED_PATH_PATTERNS) {
    const match = line.match(pattern);
    if (!match) continue;
    const candidate = trimPathCandidate(match[1]);
    if (hasRecognisedFileName(fileNameOf(candidate))) return candidate;
  }
  return null;
}

function extractPathFromHeadingLine(line: string): string | null {
  const decorated = matchDecoratedPath(line);
  if (decorated) return decorated;

  const bare = line.match(BARE_PATH_RE);
  if (bare) {
    const candidate = trimPathCandidate(bare[1]);
    if (hasRecognisedFileName(fileNameOf(candidate))) return candidate;
  }
  return null;
}

function extractPathFromInlineLine(line: string): string | null {
  const backtick = line.match(/`([^\s`]+)`/);
  if (backtick) {
    const candidate = trimPathCandidate(backtick[1]);
    if (hasRecognisedFileName(fileNameOf(candidate))) return candidate;
  }
  const bold = line.match(/\*\*([^\s*]+)\*\*/);
  if (bold) {
    const candidate = trimPathCandidate(bold[1]);
    if (hasRecognisedFileName(fileNameOf(candidate))) return candidate;
  }
  return null;
}

function extractPathFromPreceding(lines: string[]): string | null {
  if (lines.length === 0) return null;
  const tail = lines.slice(-6);

  for (let i = tail.length - 1; i >= 0; i--) {
    const path = extractPathFromHeadingLine(tail[i]);
    if (path) return path;
  }

  for (let i = tail.length - 1; i >= 0; i--) {
    const line = tail[i].trim();
    if (!line) continue;
    return extractPathFromInlineLine(line);
  }
  return null;
}

function extractPathFromFirstLine(content: string): string | null {
  const firstLine = (content.split('\n')[0] ?? '').trim();
  if (!firstLine) return null;

  for (const pattern of FIRST_LINE_PATH_PATTERNS) {
    const match = firstLine.match(pattern);
    if (!match) continue;
    const candidate = trimPathCandidate(match[1]);
    if (hasRecognisedFileName(fileNameOf(candidate))) return candidate;
  }
  return null;
}

function extractXmlBlocks(text: string): {
  xmlFiles: Array<{ path: string; content: string }>;
  stripped: string;
} {
  const xmlFiles: Array<{ path: string; content: string }> = [];
  const stripped = text.replace(
    /<file\s+path="([^"]+)"\s*>([\s\S]*?)<\/file>/g,
    (_match, path: string, content: string) => {
      xmlFiles.push({
        path,
        content: content.replace(/^\n+/, '').replace(/\s+$/, ''),
      });
      return '';
    },
  );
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
  if (isExtensionlessFileName(fileNameOf(value))) return true;
  if (value.includes('/') || value.includes('\\')) return true;
  const dot = value.lastIndexOf('.');
  if (dot === -1 || dot === value.length - 1) return false;
  return KNOWN_FILE_EXTENSIONS.has(value.slice(dot + 1).toLowerCase());
}

function extractPlainPathHeading(line: string): string | null {
  const trimmed = line.trim();
  if (!trimmed || trimmed.length > 240) return null;

  const decorated = matchDecoratedPath(trimmed);
  if (decorated) return decorated;

  const bare = trimmed.match(BARE_PATH_RE);
  if (bare) {
    const candidate = trimPathCandidate(bare[1]);
    if (isLikelyPathCandidate(candidate)) return candidate;
  }
  return null;
}

function isExplanatoryLine(line: string, blockLines: string[]): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  if (blockLines.length === 0) return false;
  if (blockLines[blockLines.length - 1].trim() !== '') return false;

  if (
    /^#{2,6}\s+(?:note|notes|explanation|summary|changes|usage|example|important|warning|примечание|объяснение|пояснение|итог|изменения|использование|важно)\b/i.test(
      trimmed,
    )
  ) {
    return true;
  }
  if (
    /^(?:note|notes|explanation|summary|changes|usage|example|important|warning|примечание|объяснение|пояснение|итог|изменения|использование|важно)\s*:/i.test(
      trimmed,
    )
  ) {
    return true;
  }
  if (
    /^(?:This|These|The above|The following|Below|Вот|Это|Данный|Данное|Данные|Эти|Ниже)(?:\s|$)/.test(
      trimmed,
    )
  ) {
    return true;
  }
  return false;
}

function makeUniquePath(path: string, existing: ParsedFile[]): string {
  const original = path;
  let candidate = path;
  let n = 2;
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

function parsePlainRenderedText(text: string): ParsedFile[] {
  const lines = text.split('\n');
  const result: ParsedFile[] = [];
  let current: { path: string; lines: string[] } | null = null;

  const flush = (): void => {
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
 * XML blocks are emitted first, followed by fenced blocks; if neither
 * produces files, the plain rendered-text fallback is used.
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
    result.push(makeParsedFile(makeUniquePath(safe, result), xml.content, languageFromPath(safe)));
  }

  const fences = parseFences(stripped);
  for (const fence of fences) {
    const candidate =
      extractPathFromPreceding(fence.precedingLines) ?? extractPathFromFirstLine(fence.content);
    let safe = sanitizePath(candidate);

    if (!safe) {
      const ext = extensionFromLanguage(fence.lang);
      safe = `untitled-${untitledCounter++}.${ext}`;
      while (result.some((file) => file.path === safe)) {
        safe = `untitled-${untitledCounter++}.${ext}`;
      }
    } else {
      safe = makeUniquePath(safe, result);
    }

    const language = fence.lang || languageFromPath(safe);
    result.push(makeParsedFile(safe, fence.content, language));
  }

  if (result.length === 0) {
    result.push(...parsePlainRenderedText(normalised));
  }

  return result;
}