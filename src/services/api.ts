/**
 * Unovia AI - Frontend API Service & Multi-Agent Bridge
 */

import {
  ChatMessage,
  AIMode,
  LanguageCode,
  MemoryItem,
  QuizQuestion,
  Flashcard,
  RoutineStep,
  ResponseSettings,
} from '../types';

export interface ChatResponsePayload {
  text: string;
  agentChain?: any[];
  sources?: { title: string; url: string }[];
  detectedLanguage?: string;
  phoneActionProposed?: any;
}

export async function sendChatMessage(params: {
  prompt: string;
  conversationHistory: ChatMessage[];
  mode: AIMode;
  language: LanguageCode;
  responseSettings?: Partial<ResponseSettings>;
  personaAddition?: string;
  memories?: MemoryItem[];
  enableWebSearch?: boolean;
  signal?: AbortSignal;
}): Promise<ChatResponsePayload> {
  const {
    prompt,
    conversationHistory,
    mode,
    language,
    responseSettings,
    personaAddition,
    memories,
    enableWebSearch,
    signal,
  } = params;

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: JSON.stringify({
        prompt,
        conversationHistory,
        mode,
        language,
        responseLength: responseSettings?.responseLength || 'balanced',
        teachingLevel: responseSettings?.teachingLevel || 'Undergraduate',
        tone: responseSettings?.tone || 'friendly',
        personaAddition,
        memories,
        enableWebSearch: enableWebSearch ?? responseSettings?.enableWebSearch ?? false,
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'AI service is temporarily unavailable. Please try again.');
    }

    return await res.json();
  } catch (err: any) {
    if (err.name === 'AbortError') {
      throw err;
    }
    console.error('Error calling Unovia AI:', err);
    throw new Error('Unable to connect to AI. Please try again.');
  }
}

export async function streamChatMessage(
  params: {
    prompt: string;
    conversationHistory: ChatMessage[];
    mode: AIMode;
    language: LanguageCode;
    responseSettings?: Partial<ResponseSettings>;
    personaAddition?: string;
    memories?: MemoryItem[];
    enableWebSearch?: boolean;
    signal?: AbortSignal;
  },
  onChunk: (chunk: string) => void
): Promise<void> {
  const {
    prompt,
    conversationHistory,
    mode,
    language,
    responseSettings,
    personaAddition,
    memories,
    enableWebSearch,
    signal,
  } = params;

  const res = await fetch('/api/chat/stream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      prompt,
      conversationHistory,
      mode,
      language,
      responseLength: responseSettings?.responseLength || 'balanced',
      teachingLevel: responseSettings?.teachingLevel || 'Undergraduate',
      tone: responseSettings?.tone || 'friendly',
      personaAddition,
      memories,
      enableWebSearch: enableWebSearch ?? responseSettings?.enableWebSearch ?? false,
    }),
  });

  if (!res.ok) {
    throw new Error('Streaming failed. AI service is temporarily unavailable.');
  }

  const reader = res.body?.getReader();
  if (!reader) {
    throw new Error('No stream response body received.');
  }

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          const data = JSON.parse(line.replace('data: ', '').trim());
          if (data.chunk) {
            onChunk(data.chunk);
          }
          if (data.error) {
            throw new Error(data.error);
          }
        } catch (e) {
          // ignore chunk parse issues
        }
      }
    }
  }
}

export async function analyzeVision(params: {
  imageBase64: string;
  mimeType?: string;
  prompt?: string;
  visionType: 'camera' | 'screen';
  language: LanguageCode;
}): Promise<{ text: string }> {
  const res = await fetch('/api/vision', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to analyze vision stream');
  }

  return res.json();
}

export async function processDocument(params: {
  textContent: string;
  action: 'summarize' | 'generate_quiz' | 'generate_flashcards';
  level?: string;
  language?: LanguageCode;
}): Promise<{ summary?: string; quiz?: QuizQuestion[]; flashcards?: Flashcard[] }> {
  const res = await fetch('/api/document/process', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to process document');
  }

  return res.json();
}

export async function generateCreatorContent(params: {
  category: string;
  format: string;
  topic: string;
  tone?: string;
  targetAudience?: string;
  language?: LanguageCode;
}): Promise<{ content: string }> {
  const res = await fetch('/api/creator/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to generate creator content');
  }

  return res.json();
}

export async function generateAiImage(params: {
  prompt: string;
  style?: string;
  aspectRatio?: string;
}): Promise<{ imageUrl: string; prompt: string }> {
  const res = await fetch('/api/image/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to generate image');
  }

  return res.json();
}

export async function executeRoutineStep(params: {
  step: RoutineStep;
  language: LanguageCode;
}): Promise<{ output: string }> {
  const res = await fetch('/api/routines/execute-step', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to execute routine step');
  }

  return res.json();
}
