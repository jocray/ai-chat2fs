import type {
  ApiSettings,
  ChatMessage,
  ChatMessageError,
  ChatThread,
  ProviderId,
} from '../types';
import { PROVIDER_PRESETS, providerPreset } from './llm-client';

const CHATS_KEY = 'ai-chat2fs:chats';
const SETTINGS_KEY = 'ai-chat2fs:api-settings';
const VERIFIED_KEY = 'ai-chat2fs:api-verified';
const MAX_THREADS = 50;
const ERROR_CODES: ReadonlyArray<ChatMessageError['code']> = [
  'settings',
  'http',
  'network',
  'empty',
  'unknown',
];

export function uid(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createMessage(role: 'user' | 'assistant', content: string): ChatMessage {
  return { id: uid('m'), role, content, createdAt: Date.now() };
}

export function createThread(title: string, systemPrompt = ''): ChatThread {
  const now = Date.now();
  return { id: uid('c'), title, createdAt: now, updatedAt: now, systemPrompt, messages: [] };
}

export function deriveThreadTitle(text: string): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  if (!flat) return '';
  return flat.length > 48 ? `${flat.slice(0, 48).trimEnd()}…` : flat;
}

function isProviderId(value: unknown): value is ProviderId {
  return typeof value === 'string' && PROVIDER_PRESETS.some((preset) => preset.id === value);
}

function isErrorCode(value: unknown): value is ChatMessageError['code'] {
  return typeof value === 'string' && ERROR_CODES.some((code) => code === value);
}

export function defaultApiSettings(): ApiSettings {
  const preset = providerPreset('openai');
  return {
    provider: 'openai',
    baseUrl: preset.baseUrl,
    apiKey: '',
    model: preset.defaultModel,
    systemPrompt: '',
  };
}

export function loadApiSettings(): ApiSettings {
  const fallback = defaultApiSettings();
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<ApiSettings>;
    return {
      provider: isProviderId(parsed.provider) ? parsed.provider : fallback.provider,
      baseUrl: typeof parsed.baseUrl === 'string' ? parsed.baseUrl : fallback.baseUrl,
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      model: typeof parsed.model === 'string' ? parsed.model : fallback.model,
      systemPrompt: typeof parsed.systemPrompt === 'string' ? parsed.systemPrompt : '',
    };
  } catch {
    return fallback;
  }
}

export function saveApiSettings(settings: ApiSettings): boolean {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}

export function loadApiVerified(): boolean {
  try {
    return localStorage.getItem(VERIFIED_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveApiVerified(verified: boolean): boolean {
  try {
    if (verified) localStorage.setItem(VERIFIED_KEY, '1');
    else localStorage.removeItem(VERIFIED_KEY);
    return true;
  } catch {
    return false;
  }
}

function sanitizeMessage(raw: unknown): ChatMessage | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const obj = raw as Record<string, unknown>;
  if (obj.role !== 'user' && obj.role !== 'assistant') return null;
  if (typeof obj.content !== 'string') return null;
  const message: ChatMessage = {
    id: typeof obj.id === 'string' ? obj.id : uid('m'),
    role: obj.role,
    content: obj.content,
    createdAt: typeof obj.createdAt === 'number' ? obj.createdAt : Date.now(),
  };
  if (typeof obj.error === 'object' && obj.error !== null) {
    const err = obj.error as Record<string, unknown>;
    message.error = {
      code: isErrorCode(err.code) ? err.code : 'unknown',
      detail: typeof err.detail === 'string' ? err.detail : '',
    };
  }
  return message;
}

function sanitizeThread(raw: unknown): ChatThread | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.messages)) return null;
  const messages: ChatMessage[] = [];
  for (const entry of obj.messages) {
    const message = sanitizeMessage(entry);
    if (message) messages.push(message);
  }
  const now = Date.now();
  return {
    id: typeof obj.id === 'string' ? obj.id : uid('c'),
    title: typeof obj.title === 'string' ? obj.title : '',
    createdAt: typeof obj.createdAt === 'number' ? obj.createdAt : now,
    updatedAt: typeof obj.updatedAt === 'number' ? obj.updatedAt : now,
    systemPrompt: typeof obj.systemPrompt === 'string' ? obj.systemPrompt : '',
    messages,
  };
}

export function loadChats(): ChatThread[] {
  try {
    const raw = localStorage.getItem(CHATS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const threads: ChatThread[] = [];
    for (const entry of parsed) {
      const thread = sanitizeThread(entry);
      if (thread) threads.push(thread);
    }
    threads.sort((a, b) => b.updatedAt - a.updatedAt);
    return threads.slice(0, MAX_THREADS);
  } catch {
    return [];
  }
}

export function saveChats(threads: ChatThread[]): boolean {
  try {
    localStorage.setItem(CHATS_KEY, JSON.stringify(threads.slice(0, MAX_THREADS)));
    return true;
  } catch {
    return false;
  }
}