/**
 * Server-Side AI Service Definitions & Interfaces
 * Unovia AI - Academy Pro Core Engine
 */

export interface AIMessage {
  role: 'user' | 'assistant' | 'system' | 'model';
  content: string;
}

export interface AgentExecutionContext {
  mode: 'assistant' | 'tutor' | 'mentor' | 'creator' | 'study';
  language: string;
  responseLength?: 'short' | 'balanced' | 'detailed';
  teachingLevel?: string;
  tone?: 'professional' | 'friendly' | 'simple' | 'teacher';
  personaAddition?: string;
  memories?: Array<{ key: string; value: string }>;
  enableWebSearch?: boolean;
}

export interface AIResponseResult {
  text: string;
  agentName: string;
  agentChain: Array<{
    agent: string;
    agentName: string;
    action: string;
    status: 'completed' | 'running' | 'pending';
  }>;
  sources?: Array<{ title: string; url: string }>;
  detectedLanguage?: string;
  phoneActionProposed?: any;
}

export interface IAIAgent {
  id: string;
  name: string;
  description: string;
  execute(
    prompt: string,
    history: AIMessage[],
    context: AgentExecutionContext
  ): Promise<AIResponseResult>;
}

export interface IAIService {
  providerName: string;
  generateText(
    prompt: string,
    history: AIMessage[],
    systemInstruction: string,
    options?: {
      temperature?: number;
      enableGrounding?: boolean;
    }
  ): Promise<{ text: string; sources?: Array<{ title: string; url: string }> }>;

  generateStream?(
    prompt: string,
    history: AIMessage[],
    systemInstruction: string,
    options?: {
      temperature?: number;
      enableGrounding?: boolean;
    }
  ): AsyncIterable<string>;
}
