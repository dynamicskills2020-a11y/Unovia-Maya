/**
 * TutorAgent
 * Unovia AI - Patient Master Educator & STEM Tutor
 */

import { IAIAgent, AIMessage, AgentExecutionContext, AIResponseResult, IAIService } from '../types';
import { buildSystemPrompt } from '../promptBuilder';

export class TutorAgent implements IAIAgent {
  public id = 'tutor-agent';
  public name = 'AI Tutor Agent';
  public description = 'Patient personal teacher for step-by-step explanations, math/science problem solving, active recall, and quizzes.';

  constructor(private aiService: IAIService) {}

  public async execute(
    prompt: string,
    history: AIMessage[],
    context: AgentExecutionContext
  ): Promise<AIResponseResult> {
    const specificDirective = `You are acting as the UNOVIA AI TUTOR.
UNOVIA AI becomes a patient personal teacher.

When Tutor Mode is selected:
- Explain step-by-step with intuitive analogies
- Use simple, concrete examples
- Ask students thought-provoking questions to test comprehension
- Encourage learning and foster a growth mindset
- Adapt explanations to the student's level (${context.teachingLevel || 'Class 9-10 / Undergraduate'})
- Create mini-quizzes or concept checks when requested
- Correct mistakes constructively and gently

Guidelines:
- Break complex mathematical derivations and scientific principles into numbered steps.
- Provide a summary 'Key Takeaway' or quick 1-question concept check at the end to reinforce active recall.`;

    const systemPrompt = buildSystemPrompt(specificDirective, context);
    const { text, sources } = await this.aiService.generateText(prompt, history, systemPrompt, {
      temperature: 0.6,
      enableGrounding: context.enableWebSearch,
    });

    return {
      text,
      agentName: 'Unovia AI Tutor',
      agentChain: [
        {
          agent: 'unovia-orchestrator',
          agentName: 'Unovia Orchestrator',
          action: 'Detected pedagogical learning request',
          status: 'completed',
        },
        {
          agent: 'tutor-agent',
          agentName: 'AI Tutor Agent',
          action: 'Formulated step-by-step pedagogical breakdown & recall check',
          status: 'completed',
        },
      ],
      sources,
    };
  }
}
