import type { AIProvider, AppSettings, ChatMessage } from '@/lib/types';
import { answerOffline } from './offlineEngine';
import { buildSystemPrompt } from './systemPrompt';

export interface ProviderRequestSpec {
  url: string;
  headers: Record<string, string>;
  body: string;
}

/** Pure request builder for Google Gemini REST API (`x-goog-api-key`). */
export function buildGeminiRequest(opts: {
  apiKey: string;
  model: string;
  systemPrompt: string;
  messages: Pick<ChatMessage, 'role' | 'content'>[];
}): ProviderRequestSpec {
  const cleanModel = (opts.model.trim() || 'gemini-2.5-flash').replace(/^models\//, '');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cleanModel)}:generateContent`;
  const contents = opts.messages
    .filter((m) => m.content.trim())
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

  return {
    url,
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': opts.apiKey.trim(),
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: opts.systemPrompt }] },
      contents,
      generationConfig: { temperature: 0.4 },
    }),
  };
}

/** Pure request builder for OpenAI-compatible `/chat/completions` endpoints. */
export function buildOpenAIRequest(opts: {
  baseUrl: string;
  apiKey: string;
  model: string;
  systemPrompt: string;
  messages: Pick<ChatMessage, 'role' | 'content'>[];
}): ProviderRequestSpec {
  const base = (opts.baseUrl.trim() || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const url = `${base}/chat/completions`;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (opts.apiKey.trim()) {
    headers.Authorization = `Bearer ${opts.apiKey.trim()}`;
  }

  const chatMessages = [
    { role: 'system', content: opts.systemPrompt },
    ...opts.messages
      .filter((m) => m.content.trim())
      .map((m) => ({ role: m.role, content: m.content })),
  ];

  return {
    url,
    headers,
    body: JSON.stringify({
      model: opts.model.trim() || 'gpt-4o-mini',
      messages: chatMessages,
      temperature: 0.4,
      stream: false,
    }),
  };
}

function friendlyHttpError(status: number, providerLabel: string): string {
  if (status === 401 || status === 403) {
    return `${providerLabel} authentication failed (HTTP ${status}). Verify your API key in Settings, or click "Answer Offline" below.`;
  }
  if (status === 429) {
    return `${providerLabel} rate limit or quota reached (HTTP 429). Wait a moment or switch to the Offline Knowledge Engine.`;
  }
  return `${providerLabel} returned HTTP ${status}. You can retry or fall back to the Offline Knowledge Engine.`;
}

export interface AskAssistantResult {
  content: string;
  provider: AIProvider;
  followUps?: string[];
}

export async function askAssistant(opts: {
  messages: ChatMessage[];
  settings: AppSettings;
  projectContext?: string;
  forceProvider?: AIProvider;
  signal?: AbortSignal;
}): Promise<AskAssistantResult> {
  const provider = opts.forceProvider ?? opts.settings.aiProvider;
  const lastUser = [...opts.messages].reverse().find((m) => m.role === 'user');
  const question = lastUser?.content ?? '';

  if (provider === 'offline') {
    const res = answerOffline(question, opts.projectContext);
    return {
      content: res.markdown,
      provider: 'offline',
      followUps: res.followUps,
    };
  }

  const systemPrompt = buildSystemPrompt({
    settings: opts.settings,
    projectContext: opts.projectContext,
  });

  if (provider === 'gemini') {
    if (!opts.settings.geminiApiKey.trim()) {
      throw new Error('No Gemini API key configured. Add your key in Settings or use the Offline Knowledge Engine.');
    }
    const req = buildGeminiRequest({
      apiKey: opts.settings.geminiApiKey,
      model: opts.settings.geminiModel,
      systemPrompt,
      messages: opts.messages.filter((m) => !m.error),
    });
    const resp = await fetch(req.url, {
      method: 'POST',
      headers: req.headers,
      body: req.body,
      signal: opts.signal,
    });
    if (!resp.ok) throw new Error(friendlyHttpError(resp.status, 'Google Gemini'));
    const data = (await resp.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text =
      data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('')?.trim() ||
      'No response text returned from Gemini.';
    return { content: text, provider: 'gemini' };
  }

  // OpenAI-compatible
  const req = buildOpenAIRequest({
    baseUrl: opts.settings.openaiBaseUrl,
    apiKey: opts.settings.openaiApiKey,
    model: opts.settings.openaiModel,
    systemPrompt,
    messages: opts.messages.filter((m) => !m.error),
  });
  const resp = await fetch(req.url, {
    method: 'POST',
    headers: req.headers,
    body: req.body,
    signal: opts.signal,
  });
  if (!resp.ok) throw new Error(friendlyHttpError(resp.status, 'OpenAI-compatible endpoint'));
  const data = (await resp.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = data.choices?.[0]?.message?.content?.trim() || 'No response text returned.';
  return { content: text, provider: 'openai' };
}
