/**
 * Unovia Orchestrator
 * Unovia AI - Central Intelligent Multi-Agent Request Router
 */

import { IAIAgent, AIMessage, AgentExecutionContext, AIResponseResult, IAIService } from './types';
import { GeminiService, geminiService } from './geminiService';
import { AssistantAgent } from './agents/assistantAgent';
import { TutorAgent } from './agents/tutorAgent';
import { BusinessAgent } from './agents/businessAgent';
import { CreatorAgent } from './agents/creatorAgent';

export class UnoviaOrchestrator {
  private agents: Map<string, IAIAgent> = new Map();

  constructor(private aiService: IAIService = geminiService) {
    this.registerAgent('assistant', new AssistantAgent(this.aiService));
    this.registerAgent('tutor', new TutorAgent(this.aiService));
    this.registerAgent('mentor', new BusinessAgent(this.aiService));
    this.registerAgent('creator', new CreatorAgent(this.aiService));
  }

  public registerAgent(mode: string, agent: IAIAgent) {
    this.agents.set(mode.toLowerCase(), agent);
  }

  public detectLanguageFromText(text: string, defaultLang: string = 'en-IN'): string {
    // Basic Unicode script detection for Indic languages
    // Devanagari (Hindi): \u0900-\u097F
    if (/[\u0900-\u097F]/.test(text)) return 'hi-IN';
    // Kannada: \u0C80-\u0CFF
    if (/[\u0C80-\u0CFF]/.test(text)) return 'kn-IN';
    // Telugu: \u0C00-\u0C7F
    if (/[\u0C00-\u0C7F]/.test(text)) return 'te-IN';
    // Tamil: \u0B80-\u0BFF
    if (/[\u0B80-\u0BFF]/.test(text)) return 'ta-IN';

    // Latin keywords for Romanized Indic words
    const lower = text.toLowerCase();
    if (lower.includes('namaste') || lower.includes('samjhao') || lower.includes('batao') || lower.includes('kaise')) {
      return 'hi-IN';
    }
    if (lower.includes('namaskara') || lower.includes('heli') || lower.includes('yenu') || lower.includes('kannada')) {
      return 'kn-IN';
    }
    if (lower.includes('namaskaram') || lower.includes('telugu') || lower.includes('cheppandi')) {
      return 'te-IN';
    }
    if (lower.includes('vanakkam') || lower.includes('solunga') || lower.includes('tamil')) {
      return 'ta-IN';
    }

    return defaultLang;
  }

  public detectIntentAndMode(prompt: string, currentMode: string): string {
    const lower = prompt.toLowerCase();

    // If user explicitly selected a mode, honor it unless there's a strong specific request
    if (currentMode && this.agents.has(currentMode.toLowerCase())) {
      // If user is in assistant mode, check if prompt is strongly educational/tutor or creator or business
      if (currentMode === 'assistant') {
        if (
          lower.includes('quiz') ||
          lower.includes('formula') ||
          lower.includes('study plan') ||
          lower.includes('class 10') ||
          lower.includes('class 12') ||
          lower.includes('syllabus') ||
          lower.includes('teach me') ||
          lower.includes('step by step derivation')
        ) {
          return 'tutor';
        }
        if (
          lower.includes('reel script') ||
          lower.includes('youtube script') ||
          lower.includes('facebook ad') ||
          lower.includes('instagram caption') ||
          lower.includes('ad copy') ||
          lower.includes('viral hook')
        ) {
          return 'creator';
        }
        if (
          lower.includes('business idea') ||
          lower.includes('sales funnel') ||
          lower.includes('lead generation') ||
          lower.includes('startup pitch') ||
          lower.includes('marketing strategy')
        ) {
          return 'mentor';
        }
      }
      return currentMode.toLowerCase();
    }

    // Default fallback
    return 'assistant';
  }

  public async processRequest(
    prompt: string,
    history: AIMessage[],
    context: AgentExecutionContext
  ): Promise<AIResponseResult> {
    const detectedLang = this.detectLanguageFromText(prompt, context.language);
    const resolvedContext: AgentExecutionContext = {
      ...context,
      language: detectedLang || context.language || 'en-IN',
    };

    const targetMode = this.detectIntentAndMode(prompt, context.mode);
    const selectedAgent = this.agents.get(targetMode) || this.agents.get('assistant')!;

    const result = await selectedAgent.execute(prompt, history, resolvedContext);
    result.detectedLanguage = detectedLang;

    return result;
  }
}

export const orchestrator = new UnoviaOrchestrator();
