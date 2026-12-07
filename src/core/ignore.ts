/**
 * Default ignore rules used both when writing files into a directory
 * and when packing a directory into a prompt.
 *
 * The rules intentionally mirror what a typical dev considers "junk":
 * dependencies, VCS metadata, build artifacts, environment files, lockfiles,
 * and binary assets that should never be sent to an LLM.
 */

export const DEFAULT_IGNORE_DIRS: ReadonlySet<string> = new Set([
  'node_modules',
  '.git',
  '.svn',
  '.hg',
  'dist',
  'build',
  'out',
  '.next',
  '.nuxt',
  '.svelte-kit',
  '.turbo',
  '.parcel-cache',
  '.cache',
  '.vercel',
  '.netlify',
  'coverage',
  '.nyc_output',
  'target',
  'vendor',
  '__pycache__',
  '.pytest_cache',
  '.mypy_cache',
  '.ruff_cache',
  '.idea',
  '.vscode',
  '.DS_Store',
]);

export const DEFAULT_IGNORE_FILES: ReadonlySet<string> = new Set([
  'package-lock.json',
  'yarn.lock',
  'pnpm-lock.yaml',
  'bun.lockb',
  'Cargo.lock',
  'composer.lock',
  'Gemfile.lock',
  'poetry.lock',
  'Pipfile.lock',
  'go.sum',
  '.DS_Store',
  'Thumbs.db',
]);

export const DEFAULT_IGNORE_PATTERNS: ReadonlyArray<RegExp> = [
  /^\.env(\..+)?$/,
  /\.log$/i,
  /\.tmp$/i,
];

export const BINARY_EXTENSIONS: ReadonlySet<string> = new Set([
  // images
  'png', 'jpg', 'jpeg', 'gif', 'bmp', 'ico', 'webp', 'svgz', 'tiff', 'tif', 'avif', 'heic',
  // audio / video
  'mp3', 'mp4', 'wav', 'ogg', 'oga', 'ogv', 'avi', 'mov', 'mkv', 'webm', 'flac', 'aac', 'm4a',
  // archives
  'zip', 'tar', 'gz', 'tgz', 'bz2', '7z', 'rar', 'xz', 'lz4', 'zst',
  // executables / binaries
  'exe', 'dll', 'so', 'dylib', 'bin', 'o', 'obj', 'class', 'pyc', 'pyo', 'wasm',
  // fonts
  'woff', 'woff2', 'ttf', 'otf', 'eot',
  // documents
  'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'odt', 'ods', 'odp',
  // design files
  'psd', 'ai', 'eps', 'indd', 'sketch', 'fig', 'xd', 'afdesign', 'afphoto',
  // databases
  'db', 'sqlite', 'sqlite3', 'mdb',
]);

const EXT_MAP: Record<string, string> = {
  ts: 'typescript',
  tsx: 'typescript',
  mts: 'typescript',
  cts: 'typescript',
  js: 'javascript',
  jsx: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  py: 'python',
  pyw: 'python',
  rb: 'ruby',
  rs: 'rust',
  go: 'go',
  java: 'java',
  kt: 'kotlin',
  kts: 'kotlin',
  scala: 'scala',
  c: 'c',
  h: 'c',
  cpp: 'cpp',
  cc: 'cpp',
  cxx: 'cpp',
  hpp: 'cpp',
  hh: 'cpp',
  cs: 'csharp',
  php: 'php',
  pl: 'perl',
  lua: 'lua',
  swift: 'swift',
  dart: 'dart',
  r: 'r',
  jl: 'julia',
  hs: 'haskell',
  ex: 'elixir',
  exs: 'elixir',
  erl: 'erlang',
  clj: 'clojure',
  fs: 'fsharp',
  fsx: 'fsharp',
  vb: 'vb',
  sh: 'bash',
  bash: 'bash',
  zsh: 'bash',
  fish: 'bash',
  ps1: 'powershell',
  bat: 'batch',
  cmd: 'batch',
  css: 'css',
  scss: 'scss',
  sass: 'sass',
  less: 'less',
  styl: 'stylus',
  html: 'html',
  htm: 'html',
  xhtml: 'html',
  xml: 'xml',
  svg: 'xml',
  vue: 'vue',
  svelte: 'svelte',
  astro: 'astro',
  json: 'json',
  jsonc: 'json',
  json5: 'json',
  yaml: 'yaml',
  yml: 'yaml',
  toml: 'toml',
  ini: 'ini',
  conf: 'ini',
  cfg: 'ini',
  md: 'markdown',
  markdown: 'markdown',
  mdx: 'markdown',
  rst: 'rst',
  adoc: 'asciidoc',
  tex: 'latex',
  sql: 'sql',
  graphql: 'graphql',
  gql: 'graphql',
  proto: 'protobuf',
  tf: 'terraform',
  hcl: 'hcl',
  dockerfile: 'dockerfile',
  makefile: 'makefile',
  mk: 'makefile',
  cmake: 'cmake',
  gradle: 'gradle',
  txt: 'text',
  log: 'text',
};

const LANG_TO_EXT: Record<string, string> = {
  typescript: 'ts',
  javascript: 'js',
  python: 'py',
  ruby: 'rb',
  rust: 'rs',
  go: 'go',
  java: 'java',
  kotlin: 'kt',
  scala: 'scala',
  c: 'c',
  cpp: 'cpp',
  csharp: 'cs',
  'c#': 'cs',
  php: 'php',
  perl: 'pl',
  lua: 'lua',
  swift: 'swift',
  dart: 'dart',
  r: 'r',
  julia: 'jl',
  haskell: 'hs',
  elixir: 'ex',
  erlang: 'erl',
  clojure: 'clj',
  fsharp: 'fs',
  bash: 'sh',
  shell: 'sh',
  sh: 'sh',
  zsh: 'sh',
  fish: 'fish',
  powershell: 'ps1',
  ps1: 'ps1',
  batch: 'bat',
  css: 'css',
  scss: 'scss',
  sass: 'sass',
  less: 'less',
  stylus: 'styl',
  html: 'html',
  xml: 'xml',
  vue: 'vue',
  svelte: 'svelte',
  astro: 'astro',
  json: 'json',
  jsonc: 'json',
  json5: 'json',
  yaml: 'yml',
  yml: 'yml',
  toml: 'toml',
  ini: 'ini',
  markdown: 'md',
  md: 'md',
  mdx: 'mdx',
  rst: 'rst',
  asciidoc: 'adoc',
  latex: 'tex',
  tex: 'tex',
  sql: 'sql',
  graphql: 'graphql',
  gql: 'graphql',
  protobuf: 'proto',
  terraform: 'tf',
  hcl: 'hcl',
  dockerfile: 'dockerfile',
  makefile: 'makefile',
  cmake: 'cmake',
  gradle: 'gradle',
  text: 'txt',
  plaintext: 'txt',
  plain: 'txt',
};

/** Detects the language identifier from a file path's extension. */
export function languageFromPath(path: string): string {
  const name = path.split('/').pop() ?? path;
  const lower = name.toLowerCase();

  if (lower === 'dockerfile') return 'dockerfile';
  if (lower === 'makefile') return 'makefile';
  if (lower === 'cmakelists.txt') return 'cmake';

  const dot = lower.lastIndexOf('.');
  if (dot === -1) return 'text';

  const ext = lower.slice(dot + 1);
  return EXT_MAP[ext] ?? 'text';
}

/** Maps a language identifier to a typical file extension. */
export function extensionFromLanguage(language: string): string {
  const key = language.toLowerCase();
  return LANG_TO_EXT[key] ?? 'txt';
}

/** Returns true if the given directory name should be skipped. */
export function shouldIgnoreDirectory(name: string): boolean {
  return DEFAULT_IGNORE_DIRS.has(name);
}

/** Returns true if the given file name should be skipped. */
export function shouldIgnoreFile(name: string): boolean {
  if (DEFAULT_IGNORE_FILES.has(name)) return true;

  for (const pattern of DEFAULT_IGNORE_PATTERNS) {
    if (pattern.test(name)) return true;
  }

  const lower = name.toLowerCase();
  const dot = lower.lastIndexOf('.');
  if (dot !== -1) {
    const ext = lower.slice(dot + 1);
    if (BINARY_EXTENSIONS.has(ext)) return true;
  }

  return false;
}

/** Returns true if the extension looks textual. */
export function isTextualPath(path: string): boolean {
  const name = path.split('/').pop() ?? path;
  const lower = name.toLowerCase();
  const dot = lower.lastIndexOf('.');
  if (dot === -1) return true;
  return !BINARY_EXTENSIONS.has(lower.slice(dot + 1));
}

/** Cheap heuristic to detect binary content in a byte buffer. */
export function looksBinary(bytes: Uint8Array): boolean {
  const sample = bytes.subarray(0, Math.min(bytes.length, 4096));
  for (let i = 0; i < sample.length; i++) {
    if (sample[i] === 0) return true;
  }
  return false;
}
