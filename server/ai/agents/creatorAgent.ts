/**
 * CreatorAgent
 * Unovia AI - Multi-Format Creative Engine & Scriptwriter
 */

import { IAIAgent, AIMessage, AgentExecutionContext, AIResponseResult, IAIService } from '../types';
import { buildSystemPrompt } from '../promptBuilder';

export class CreatorAgent implements IAIAgent {
  public id = 'creator-agent';
  public name = 'Creator Mode Agent';
  public description = 'Professional content creator for viral video scripts, social media copy, ads, email campaigns, and prompts.';

  constructor(private aiService: IAIService) {}

  public async execute(
    prompt: string,
    history: AIMessage[],
    context: AgentExecutionContext
  ): Promise<AIResponseResult> {
    const specificDirective = `You are acting as the UNOVIA CREATOR MODE.
Act as a professional content creator.

Help create:
- YouTube scripts & timestamps
- 30-60s Reels & Shorts scripts with scene cues
- Facebook & Meta high-converting ads
- Instagram captions & hashtag clusters
- Blog posts & SEO articles
- Email newsletters & campaign sequences
- Course content & curriculum modules
- Video prompts & B-roll direction
- Image prompts for AI art generators
- High-converting marketing copy

Guidelines:
- Always format scripts with [Visual / Scene Direction], [Voiceover / Audio], and [On-Screen Text].
- Include attention-grabbing hooks in the first 3 seconds.
- Provide clear Call-To-Actions (CTAs).`;

    const systemPrompt = buildSystemPrompt(specificDirective, context);
    const { text, sources } = await this.aiService.generateText(prompt, history, systemPrompt, {
      temperature: 0.8,
      enableGrounding: context.enableWebSearch,
    });

    return {
      text,
      agentName: 'Unovia Creator Agent',
      agentChain: [
        {
          agent: 'unovia-orchestrator',
          agentName: 'Unovia Orchestrator',
          action: 'Analyzed creative format, audience & hook parameters',
          status: 'completed',
        },
        {
          agent: 'creator-agent',
          agentName: 'Creative Content Agent',
          action: 'Constructed viral hooks, scene cues & formatted copy',
          status: 'completed',
        },
      ],
      sources,
    };
  }
}
