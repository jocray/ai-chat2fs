import type { ApiSettings, LlmErrorCode, LlmRequestMessage, ProviderId } from '../types';

export interface ProviderPreset {
  id: ProviderId;
  baseUrl: string;
  defaultModel: string;
}

export const PROVIDER_PRESETS: readonly ProviderPreset[] = [
  { id: 'openai', baseUrl: 'https://api.openai.com/v1', defaultModel: 'gpt-4o' },
  {
    id: 'anthropic',
    baseUrl: 'https://api.anthropic.com/v1',
    defaultModel: 'claude-sonnet-4-20250514',
  },
  {
    id: 'gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    defaultModel: 'gemini-2.5-flash',
  },
  { id: 'deepseek', baseUrl: 'https://api.deepseek.com/v1', defaultModel: 'deepseek-chat' },
  {
    id: 'qwen',
    baseUrl: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1',
    defaultModel: 'qwen-plus',
  },
  { id: 'xai', baseUrl: 'https://api.x.ai/v1', defaultModel: 'grok-3-mini' },
  { id: 'mistral', baseUrl: 'https://api.mistral.ai/v1', defaultModel: 'mistral-large-latest' },
  {
    id: 'groq',
    baseUrl: 'https://api.groq.com/openai/v1',
    defaultModel: 'llama-3.3-70b-versatile',
  },
  {
    id: 'openrouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    defaultModel: 'anthropic/claude-sonnet-4',
  },
  { id: 'ollama', baseUrl: 'http://localhost:11434/v1', defaultModel: 'qwen2.5-coder:7b' },
  { id: 'custom', baseUrl: '', defaultModel: '' },
];

export function providerPreset(id: ProviderId): ProviderPreset {
  return PROVIDER_PRESETS.find((preset) => preset.id === id) ?? PROVIDER_PRESETS[0];
}

export class LlmError extends Error {
  readonly code: LlmErrorCode;
  readonly status: number;

  constructor(code: LlmErrorCode, detail: string, status = 0) {
    super(detail);
    this.name = 'LlmError';
    this.code = code;
    this.status = status;
  }
}

export function normalizeBaseUrl(raw: string): string {
  let value = raw.trim().replace(/\/+$/, '');
  if (value && !/^https?:\/\//i.test(value)) value = `https://${value}`;
  return value;
}

export function isSettingsReady(settings: ApiSettings): boolean {
  if (!normalizeBaseUrl(settings.baseUrl)) return false;
  if (!settings.model.trim()) return false;
  if (settings.provider === 'custom' || settings.provider === 'ollama') return true;
  return settings.apiKey.trim().length > 0;
}

export interface StreamChatOptions {
  settings: ApiSettings;
  messages: LlmRequestMessage[];
  signal: AbortSignal;
  onToken: (text: string) => void;
}

function extractDelta(parsed: unknown): string {
  if (typeof parsed !== 'object' || parsed === null) return '';
  const choices = (parsed as { choices?: unknown }).choices;
  if (!Array.isArray(choices) || choices.length === 0) return '';
  const first = choices[0] as { delta?: unknown; message?: unknown };
  const delta = first.delta as { content?: unknown } | undefined;
  if (delta && typeof delta.content === 'string') return delta.content;
  const message = first.message as { content?: unknown } | undefined;
  if (message && typeof message.content === 'string') return message.content;
  return '';
}

function extractAnthropicDelta(parsed: unknown): string {
  if (typeof parsed !== 'object' || parsed === null) return '';
  const obj = parsed as { type?: unknown; delta?: unknown };
  if (obj.type !== 'content_block_delta') return '';
  const delta = obj.delta as { type?: unknown; text?: unknown } | undefined;
  if (delta && delta.type === 'text_delta' && typeof delta.text === 'string') return delta.text;
  return '';
}

function anthropicStreamError(parsed: unknown): string | null {
  if (typeof parsed !== 'object' || parsed === null) return null;
  const obj = parsed as { type?: unknown; error?: { message?: unknown } };
  if (obj.type !== 'error') return null;
  if (obj.error && typeof obj.error.message === 'string') return obj.error.message;
  return 'Anthropic stream error';
}

async function readErrorDetail(response: Response): Promise<string> {
  let body = '';
  try {
    body = await response.text();
  } catch {
    body = '';
  }
  if (body) {
    let detail = body.slice(0, 300);
    try {
      const parsed = JSON.parse(body) as { error?: { message?: unknown } };
      if (parsed.error && typeof parsed.error.message === 'string') {
        detail = parsed.error.message;
      }
    } catch {
      detail = body.slice(0, 300);
    }
    return `HTTP ${response.status}: ${detail}`;
  }
  return `HTTP ${response.status}`;
}

interface RequestTarget {
  endpoint: string;
  headers: Record<string, string>;
}

function requestTarget(settings: ApiSettings, baseUrl: string): RequestTarget {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const apiKey = settings.apiKey.trim();
  if (settings.provider === 'anthropic') {
    if (apiKey) headers['x-api-key'] = apiKey;
    headers['anthropic-version'] = '2023-06-01';
    headers['anthropic-dangerous-direct-browser-access'] = 'true';
    return { endpoint: `${baseUrl}/messages`, headers };
  }
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
  if (settings.provider === 'openrouter') {
    headers['HTTP-Referer'] = window.location.origin;
    headers['X-Title'] = 'AI Chat2FS';
  }
  return { endpoint: `${baseUrl}/chat/completions`, headers };
}

export async function streamChatCompletion(options: StreamChatOptions): Promise<string> {
  const { settings } = options;
  const baseUrl = normalizeBaseUrl(settings.baseUrl);
  const model = settings.model.trim();
  if (!baseUrl || !model) throw new LlmError('settings', 'Incomplete API settings');
  const isAnthropic = settings.provider === 'anthropic';
  const { endpoint, headers } = requestTarget(settings, baseUrl);
  let body: string;
  if (isAnthropic) {
    const system = options.messages
      .filter((message) => message.role === 'system')
      .map((message) => message.content)
      .join('\n\n');
    const messages = options.messages
      .filter((message) => message.role !== 'system')
      .map((message) => ({ role: message.role, content: message.content }));
    const payload: Record<string, unknown> = { model, max_tokens: 8192, stream: true, messages };
    if (system) payload.system = system;
    body = JSON.stringify(payload);
  } else {
    body = JSON.stringify({ model, messages: options.messages, stream: true });
  }
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body,
      signal: options.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    throw new LlmError('network', err instanceof Error ? err.message : String(err));
  }
  if (!response.ok) {
    const detail = await readErrorDetail(response);
    throw new LlmError('http', detail, response.status);
  }
  if (!response.body) throw new LlmError('empty', 'ReadableStream is not available');
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let full = '';
  let done = false;
  try {
    while (!done) {
      const chunk = await reader.read();
      if (chunk.done) break;
      buffer += decoder.decode(chunk.value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const rawLine of lines) {
        const line = rawLine.replace(/\r$/, '').trim();
        if (!line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (payload === '[DONE]') {
          done = true;
          break;
        }
        if (!payload) continue;
        let parsed: unknown;
        try {
          parsed = JSON.parse(payload);
        } catch {
          continue;
        }
        if (isAnthropic) {
          const streamError = anthropicStreamError(parsed);
          if (streamError) throw new LlmError('http', streamError);
        }
        const delta = isAnthropic ? extractAnthropicDelta(parsed) : extractDelta(parsed);
        if (delta) {
          full += delta;
          options.onToken(delta);
        }
      }
    }
  } catch (err) {
    void reader.cancel().catch(() => undefined);
    throw err;
  } finally {
    reader.releaseLock();
  }
  if (!full.trim()) throw new LlmError('empty', 'No content in stream');
  return full;
}

export async function verifyApiSettings(
  settings: ApiSettings,
  signal?: AbortSignal,
): Promise<void> {
  const baseUrl = normalizeBaseUrl(settings.baseUrl);
  const model = settings.model.trim();
  if (!baseUrl || !model || !isSettingsReady(settings)) {
    throw new LlmError('settings', 'Incomplete API settings');
  }
  const { endpoint, headers } = requestTarget(settings, baseUrl);
  const body = JSON.stringify({
    model,
    max_tokens: 1,
    messages: [{ role: 'user', content: 'ping' }],
  });
  let response: Response;
  try {
    response = await fetch(endpoint, { method: 'POST', headers, body, signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    throw new LlmError('network', err instanceof Error ? err.message : String(err));
  }
  if (!response.ok) {
    const detail = await readErrorDetail(response);
    throw new LlmError('http', detail, response.status);
  }
  let text = '';
  try {
    text = await response.text();
  } catch {
    text = '';
  }
  if (!text.trim()) return;
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return;
  }
  if (typeof parsed === 'object' && parsed !== null) {
    const error = (parsed as { error?: { message?: unknown } }).error;
    if (error && typeof error.message === 'string' && error.message.trim()) {
      throw new LlmError('http', error.message);
    }
  }
}