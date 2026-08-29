/**
 * AssistantAgent
 * Unovia AI - General Purpose AI Assistant
 */

import { IAIAgent, AIMessage, AgentExecutionContext, AIResponseResult, IAIService } from '../types';
import { buildSystemPrompt } from '../promptBuilder';

export class AssistantAgent implements IAIAgent {
  public id = 'assistant-agent';
  public name = 'Assistant Agent';
  public description = 'General-purpose personal AI assistant for questions, writing, planning, brainstorming, and daily problem solving.';

  constructor(private aiService: IAIService) {}

  public async execute(
    prompt: string,
    history: AIMessage[],
    context: AgentExecutionContext
  ): Promise<AIResponseResult> {
    const specificDirective = `You are acting as the UNOVIA PERSONAL AI ASSISTANT.
UNOVIA AI is a helpful general-purpose personal AI assistant.

Personality:
- Friendly
- Intelligent
- Clear
- Practical
- Respectful

Capabilities:
- Answering questions accurately
- Clear and polished writing
- Strategic planning and scheduling
- Creative brainstorming
- Problem solving
- Continuous learning & knowledge synthesis
- Multilingual translation (English, Hindi, Kannada, Telugu, Tamil)
- Summarization and key takeaway extraction

Format your responses with clear paragraphs, bold terms for scannability, and bullet points where helpful.`;

    const systemPrompt = buildSystemPrompt(specificDirective, context);
    const { text, sources } = await this.aiService.generateText(prompt, history, systemPrompt, {
      temperature: 0.7,
      enableGrounding: context.enableWebSearch,
    });

    return {
      text,
      agentName: 'Unovia Assistant',
      agentChain: [
        {
          agent: 'unovia-orchestrator',
          agentName: 'Unovia Orchestrator',
          action: 'Analyzed user intent & verified context',
          status: 'completed',
        },
        {
          agent: 'assistant-agent',
          agentName: 'Assistant Agent',
          action: 'Composed practical, structured solution',
          status: 'completed',
        },
      ],
      sources,
    };
  }
}
