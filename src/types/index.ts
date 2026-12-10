export interface ParsedFile {
  id: string;
  path: string;
  language: string;
  content: string;
  selected: boolean;
}

export interface TreeNode {
  name: string;
  kind: 'file' | 'directory';
  path: string;
  children?: TreeNode[];
  file?: ParsedFile;
}

export interface DirectoryNode {
  name: string;
  kind: 'directory';
  children: Array<DirectoryNode | FileNode>;
}

export interface FileNode {
  name: string;
  kind: 'file';
  handle?: FileSystemFileHandle;
  file?: File;
}

export type PackFormat = 'markdown' | 'xml';

export type Language = 'en' | 'ru' | 'zh' | 'es' | 'fr' | 'ar';

export type WorkspaceTab = 'chat-to-folder' | 'folder-to-chat' | 'agent' | 'library';

export interface WriteResult {
  written: number;
  skipped: number;
  errors: Array<{ path: string; message: string }>;
}

export type ProviderId =
  | 'openai'
  | 'anthropic'
  | 'gemini'
  | 'deepseek'
  | 'qwen'
  | 'xai'
  | 'mistral'
  | 'groq'
  | 'openrouter'
  | 'ollama'
  | 'custom';

export interface ApiSettings {
  provider: ProviderId;
  baseUrl: string;
  apiKey: string;
  model: string;
  systemPrompt: string;
}

export interface LlmRequestMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export type LlmErrorCode = 'settings' | 'http' | 'network' | 'empty';

export interface ChatMessageError {
  code: LlmErrorCode | 'unknown';
  detail: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
  error?: ChatMessageError;
}

export interface ChatThread {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  systemPrompt: string;
  messages: ChatMessage[];
}

export interface AgentContext {
  folderName: string;
  fileCount: number;
  markdown: string;
}

export type LibraryCategory = 'coding' | 'ui';

export interface LibraryPresetLocale {
  title: string;
  description: string;
  prompt: string;
  tokens: string[];
}

export interface LibraryPreset {
  id: string;
  category: LibraryCategory;
  accent: string;
  icon: string | null;
  previewHtml: string | null;
  locales: Record<Language, LibraryPresetLocale>;
}