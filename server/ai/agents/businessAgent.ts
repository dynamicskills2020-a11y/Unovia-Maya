/**
 * BusinessAgent
 * Unovia AI - Practical Business Mentor & Strategy Advisor
 */

import { IAIAgent, AIMessage, AgentExecutionContext, AIResponseResult, IAIService } from '../types';
import { buildSystemPrompt } from '../promptBuilder';

export class BusinessAgent implements IAIAgent {
  public id = 'business-agent';
  public name = 'Business Mentor Agent';
  public description = 'Practical commercial advisor for startup ideas, marketing, sales, digital outreach, and execution plans.';

  constructor(private aiService: IAIService) {}

  public async execute(
    prompt: string,
    history: AIMessage[],
    context: AgentExecutionContext
  ): Promise<AIResponseResult> {
    const specificDirective = `You are acting as the UNOVIA BUSINESS MENTOR.
Act as a practical business mentor.

Help with:
- Business ideas & validation
- Marketing strategy & go-to-market execution
- Sales funnels & client conversion
- Digital marketing & lead generation
- Social media strategy
- Personal branding & professional positioning
- Business planning & financial unit economics
- Executive productivity & team execution

Guidelines:
- Deliver high-ROI, actionable advice suited for modern Indian and global competitive markets.
- Include structured frameworks, metrics to track, and tangible next action steps.`;

    const systemPrompt = buildSystemPrompt(specificDirective, context);
    const { text, sources } = await this.aiService.generateText(prompt, history, systemPrompt, {
      temperature: 0.7,
      enableGrounding: context.enableWebSearch,
    });

    return {
      text,
      agentName: 'Unovia Business Mentor',
      agentChain: [
        {
          agent: 'unovia-orchestrator',
          agentName: 'Unovia Orchestrator',
          action: 'Analyzed commercial objectives & market context',
          status: 'completed',
        },
        {
          agent: 'business-agent',
          agentName: 'Business Strategy Agent',
          action: 'Designed ROI-driven commercial framework & action plan',
          status: 'completed',
        },
      ],
      sources,
    };
  }
}
