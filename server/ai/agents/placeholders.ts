/**
 * Future Agent Interface Placeholders & Specifications
 * Unovia AI - Architectural Scalability
 */

import { IAIAgent, AIMessage, AgentExecutionContext, AIResponseResult } from '../types';

export interface IResearchAgent extends IAIAgent {
  searchAndSynthesize(query: string, sourcesCount: number): Promise<{ answer: string; citations: any[] }>;
}

export interface IVisionAgent extends IAIAgent {
  analyzeImage(imageBase64: string, prompt: string): Promise<{ description: string }>;
}

export interface IDocumentAgent extends IAIAgent {
  processDocument(documentText: string, action: string): Promise<{ result: any }>;
}

export interface IMemoryAgent extends IAIAgent {
  retrieveRelevantMemories(query: string): Promise<Array<{ key: string; value: string }>>;
  persistMemory(key: string, value: string, category: string): Promise<boolean>;
}

export class ResearchAgentPlaceholder implements IAIAgent {
  public id = 'research-agent';
  public name = 'Research & Fact-Grounding Agent';
  public description = 'Specialized agent for deep web investigation, fact-checking, and real-time live source grounding.';

  public async execute(
    prompt: string,
    history: AIMessage[],
    context: AgentExecutionContext
  ): Promise<AIResponseResult> {
    throw new Error('ResearchAgent is prepared in the architecture. Core Gemini grounding is handled via Orchestrator.');
  }
}

export class VisionAgentPlaceholder implements IAIAgent {
  public id = 'vision-agent';
  public name = 'Multimodal Vision Agent';
  public description = 'Specialized agent for camera OCR, document scan analysis, and Android screen media projection.';

  public async execute(): Promise<AIResponseResult> {
    throw new Error('VisionAgent is handled via the /api/vision route.');
  }
}

export class DocumentAgentPlaceholder implements IAIAgent {
  public id = 'document-agent';
  public name = 'Document AI & Quiz Agent';
  public description = 'Specialized agent for PDF/document extraction, flashcard synthesis, and assessment generation.';

  public async execute(): Promise<AIResponseResult> {
    throw new Error('DocumentAgent is handled via the /api/document/process route.');
  }
}

export class MemoryAgentPlaceholder implements IAIAgent {
  public id = 'memory-agent';
  public name = 'Long-Term Memory Agent';
  public description = 'Specialized agent for episodic memory indexing, user preference clustering, and contextual recall.';

  public async execute(): Promise<AIResponseResult> {
    throw new Error('MemoryAgent is handled via the /api/memory route and user profile context.');
  }
}
