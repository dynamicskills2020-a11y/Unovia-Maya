/**
 * Unovia AI - Initial Preset Data & Knowledge Base
 */

import {
  SupportedLanguage,
  AIPersona,
  Routine,
  UserMemoryProfile,
  AcademyCourse,
  AdminSettings,
  QuizQuestion,
  Flashcard,
  Course,
  SubscriptionPlan,
  Coupon,
  Enrollment,
  Order,
  Certificate,
  CourseReview
} from '../types';

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  {
    code: 'en-IN',
    name: 'English (India)',
    nativeName: 'English (India)',
    greeting: 'Hello! How can I assist your learning and goals today?',
    flag: '🇮🇳',
    voiceCode: 'en-IN'
  },
  {
    code: 'hi-IN',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    greeting: 'नमस्ते! मैं उनोविया हूँ। आज मैं आपकी क्या सहायता कर सकता हूँ?',
    flag: '🇮🇳',
    voiceCode: 'hi-IN'
  },
  {
    code: 'kn-IN',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    greeting: 'ನಮಸ್ಕಾರ! ನಾನು ಯುನೋವಿಯಾ. ಇಂದು ನಿಮ್ಮ ಕಲಿಕೆ ಮತ್ತು ಕೆಲಸಗಳಿಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?',
    flag: '🇮🇳',
    voiceCode: 'kn-IN'
  },
  {
    code: 'te-IN',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    greeting: 'నమస్కారం! నేను యునోవియా. ఈ రోజు మీకు ఎలా సహాయపడగలను?',
    flag: '🇮🇳',
    voiceCode: 'te-IN'
  },
  {
    code: 'ta-IN',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    greeting: 'வணக்கம்! நான் யுனோவியா. இன்று உங்கள் கல்வி மற்றும் பணிகளில் நான் எவ்வாறு உதவ முடியும்?',
    flag: '🇮🇳',
    voiceCode: 'ta-IN'
  }
];

export const AI_PERSONAS: AIPersona[] = [
  {
    id: 'unovia-assistant',
    name: 'Unovia Assistant',
    title: 'Voice-First AI Co-Pilot',
    description: 'Calm, versatile personal assistant for daily workflows, phone actions, web research & scheduling.',
    mode: 'assistant',
    avatarColor: 'from-cyan-500 to-blue-600',
    tagline: 'Your Voice. Your AI. Your World.',
    systemPromptAddition: 'Act as a versatile, calm, efficient personal assistant. Give direct, actionable answers and execute phone assistance whenever requested.'
  },
  {
    id: 'unovia-tutor',
    name: 'Unovia Tutor',
    title: 'Master AI Educator',
    description: 'Patient academic mentor for CBSE/State/College students with interactive whiteboard explanations & quizzes.',
    mode: 'tutor',
    avatarColor: 'from-emerald-500 to-teal-600',
    tagline: 'Deep Conceptual Understanding',
    systemPromptAddition: 'Act as an encouraging, pedagogical expert tutor. Break down complex math, science, and coding concepts into clear steps with analogies, and prompt the student with follow-up quiz questions.'
  },
  {
    id: 'unovia-mentor',
    name: 'Unovia Mentor',
    title: 'Business & Growth Advisor',
    description: 'Strategic advisor for Indian startups, MSMEs, sales, marketing, lead gen & pitch planning.',
    mode: 'mentor',
    avatarColor: 'from-amber-500 to-orange-600',
    tagline: 'Actionable Commercial Strategy',
    systemPromptAddition: 'Act as a pragmatic business mentor and marketing strategist. Focus on ROI, actionable lead generation, customer outreach frameworks, and business plans suited for Indian and global markets.'
  },
  {
    id: 'unovia-creator',
    name: 'Unovia Creator',
    title: 'Multi-Format Creative Engine',
    description: 'Social media, viral reel scripts, YouTube outlines, ad copywriting, and image prompt engineer.',
    mode: 'creator',
    avatarColor: 'from-fuchsia-500 to-pink-600',
    tagline: 'High-Impact Content Creation',
    systemPromptAddition: 'Act as a creative copywriter and digital creator. Generate viral hooks, scene-by-scene video scripts, engaging Instagram carousels, and high-converting ad copy.'
  }
];

export const DEFAULT_USER_MEMORY: UserMemoryProfile = {
  enabled: true,
  preferredLanguage: 'en-IN',
  learningLevel: 'Undergraduate',
  favoriteSubjects: ['Artificial Intelligence', 'Physics', 'Digital Marketing'],
  businessInterests: ['EdTech Startups', 'SaaS Growth', 'Indian SME Tech'],
  communicationStyle: 'concise',
  memories: [
    {
      id: 'mem-1',
      category: 'language',
      key: 'Language Preference',
      value: 'Prefers English with occasional Hindi/Kannada terminology when learning concepts.',
      createdDate: '2026-08-20',
      isActive: true
    },
    {
      id: 'mem-2',
      category: 'learning_level',
      key: 'Study Level',
      value: 'Undergraduate Computer Science & AI Academy student preparing for certifications.',
      createdDate: '2026-08-22',
      isActive: true
    },
    {
      id: 'mem-3',
      category: 'instruction',
      key: 'Tone & Style',
      value: 'Keep explanations direct and structured with bullet points and code samples.',
      createdDate: '2026-08-25',
      isActive: true
    },
    {
      id: 'mem-4',
      category: 'business',
      key: 'Target Project',
      value: 'Building Unovia AI Academy community learning modules across Karnataka and Pan-India.',
      createdDate: '2026-08-28',
      isActive: true
    }
  ]
};

export const DEFAULT_ROUTINES: Routine[] = [
  {
    id: 'routine-morning',
    name: 'Morning Power Briefing',
    iconName: 'Sun',
    description: 'Daily schedule, weather outlook, motivational thought, and top 3 academic/work priorities.',
    category: 'daily',
    enabled: true,
    steps: [
      {
        id: 's1',
        stepNumber: 1,
        title: 'Check Weather & Location Brief',
        description: 'Fetches local weather and air quality summary.',
        actionType: 'show_weather',
        payload: 'Bangalore, India weather forecast and temperature.',
        isSensitive: false
      },
      {
        id: 's2',
        stepNumber: 2,
        title: 'Review Today\'s Study & Work Plan',
        description: 'Synthesizes academic goals and calendar items.',
        actionType: 'read_study_plan',
        payload: 'Generate a focused 3-point study checklist for today.',
        isSensitive: false
      },
      {
        id: 's3',
        stepNumber: 3,
        title: 'Motivational Booster in Preferred Language',
        description: 'Inspiring thought for students and creators.',
        actionType: 'ai_generate',
        payload: 'Deliver a high-energy 20-second motivational spark in English & Hindi.',
        isSensitive: false
      }
    ]
  },
  {
    id: 'routine-creator',
    name: 'Viral Content Accelerator',
    iconName: 'Sparkles',
    description: 'Generates trending topic hook, 30s Reel script, carousel slides, and poster prompt.',
    category: 'creator',
    enabled: true,
    steps: [
      {
        id: 'c1',
        stepNumber: 1,
        title: 'Brainstorm Viral Hook on AI Trends',
        description: 'Creates 3 scroll-stopping hooks.',
        actionType: 'ai_generate',
        payload: 'Create 3 viral opening lines for an Instagram Reel about "How AI Voice is Changing India".',
        isSensitive: false
      },
      {
        id: 'c2',
        stepNumber: 2,
        title: 'Draft Scene-by-Scene Reel Script',
        description: 'Complete 30-second script with visual cues.',
        actionType: 'ai_generate',
        payload: 'Generate a 30-second fast-paced script with timing cues, voiceover lines, and on-screen text.',
        isSensitive: false
      },
      {
        id: 'c3',
        stepNumber: 3,
        title: 'Generate Matching Academy Poster Prompt',
        description: 'Ready-to-use prompt for Image Studio.',
        actionType: 'ai_generate',
        payload: 'Generate a prompt for a futuristic neon AI assistant poster with Indian motifs.',
        isSensitive: false
      }
    ]
  },
  {
    id: 'routine-student-revision',
    name: 'Evening 10-Min Rapid Revision',
    iconName: 'GraduationCap',
    description: 'Rapid-fire 5-question concept quiz and summary flashcards.',
    category: 'student',
    enabled: true,
    steps: [
      {
        id: 'r1',
        stepNumber: 1,
        title: 'Generate 3 Flashcards on Recent Topic',
        description: 'Extracts core definitions and formulas.',
        actionType: 'ai_generate',
        payload: 'Generate 3 high-yield flashcards on "Transformers & Attention Mechanism".',
        isSensitive: false
      },
      {
        id: 'r2',
        stepNumber: 2,
        title: 'Interactive 3-Question MCQ Quiz',
        description: 'Tests concept comprehension with instant grading.',
        actionType: 'ai_generate',
        payload: 'Generate 3 MCQs with explanations for Machine Learning concepts.',
        isSensitive: false
      }
    ]
  },
  {
    id: 'routine-whatsapp-outreach',
    name: 'WhatsApp Business Outreach',
    iconName: 'MessageSquare',
    description: 'Drafts a professional customer reply or Academy follow-up ready to send.',
    category: 'business',
    enabled: true,
    steps: [
      {
        id: 'w1',
        stepNumber: 1,
        title: 'Draft Polite Follow-up Message',
        description: 'Crafts customized WhatsApp message for student/client.',
        actionType: 'whatsapp_draft',
        payload: 'Draft a polite WhatsApp message regarding Unovia AI Academy masterclass demo enrollment.',
        isSensitive: false
      },
      {
        id: 'w2',
        stepNumber: 2,
        title: 'Launch WhatsApp with Pre-filled Text',
        description: 'Opens WhatsApp on Android device with user confirmation.',
        actionType: 'phone_action',
        payload: 'whatsapp_draft',
        isSensitive: true
      }
    ]
  }
];

export const SAMPLE_COURSES: AcademyCourse[] = [
  {
    id: 'course-1',
    title: 'Generative AI & Multimodal Agent Architecture',
    category: 'AI & Prompt Engineering',
    level: 'Intermediate',
    modulesCount: 12,
    description: 'Master Gemini 3 series, tool calling, grounding, voice agents, and autonomous workflow design.',
    enrolledStudents: 3420,
    progressPercent: 65
  },
  {
    id: 'course-2',
    title: 'Full-Stack Android AI App Development',
    category: 'Coding & Tech',
    level: 'Advanced',
    modulesCount: 16,
    description: 'Build native Jetpack Compose & Node.js voice AI assistants with on-device capabilities.',
    enrolledStudents: 2180,
    progressPercent: 40
  },
  {
    id: 'course-3',
    title: 'AI for Digital Marketing & Content Creators',
    category: 'Business & Marketing',
    level: 'Beginner',
    modulesCount: 8,
    description: 'Scale social media engagement, video scripting, ad copywriting, and image generation.',
    enrolledStudents: 4890,
    progressPercent: 85
  },
  {
    id: 'course-4',
    title: 'Class 10-12 Physics & Math AI Study Accelerator',
    category: 'School STEM',
    level: 'Intermediate',
    modulesCount: 20,
    description: 'Step-by-step visual problem solving, whiteboard concept breakdowns, and flashcard drills.',
    enrolledStudents: 6200,
    progressPercent: 50
  }
];

export const COMMERCIAL_COURSES: Course[] = [
  {
    id: 'UNOVIA-AI-101',
    title: 'Multimodal Voice AI & Prompt Engineering Masterclass',
    description: 'A comprehensive foundational masterclass covering modern generative AI, Gemini 3 architecture, system prompt engineering, multimodal vision, real-time voice Activity Detection (VAD), and search grounding.',
    thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?w=800&auto=format&fit=crop&q=80',
    category: 'AI & Prompt Engineering',
    language: 'en-IN',
    level: 'Beginner',
    instructorId: 'inst-dr-sharma',
    instructorName: 'Dr. Ramesh Sharma (Lead AI Scientist)',
    price: 0,
    originalPrice: 1999,
    currency: 'INR',
    courseType: 'FREE',
    status: 'PUBLISHED',
    published: true,
    estimatedDuration: '4.5 Hours • 3 Chapters • 8 Lessons',
    enrolledCount: 1420,
    rating: 4.9,
    ratingCount: 184,
    createdAt: Date.now() - 30 * 86400000,
    updatedAt: Date.now() - 2 * 86400000,
    learningObjectives: [
      'Understand multimodal tokenization and LLM reasoning mechanics',
      'Design robust zero-shot, few-shot, and Chain-of-Thought system prompts',
      'Integrate real-time speech recognition (STT) and multilingual TTS',
      'Ground model outputs with Google Search to eliminate hallucinations'
    ],
    prerequisites: ['Basic curiosity about AI and technology', 'No prior coding experience required'],
    chapters: [
      {
        id: 'c1',
        title: 'Chapter 1: Foundational Generative AI & Gemini Architecture',
        order: 1,
        description: 'Explore the foundations of multimodal models and token transformations.',
        lessons: [
          {
            id: 'l1-1',
            chapterId: 'c1',
            title: '1.1 Introduction to Unovia AI & Multimodal Intelligence',
            description: 'Why multimodal models represent the next paradigm shift beyond text-only chatbots.',
            durationMinutes: 15,
            order: 1,
            access: 'PREVIEW',
            contentType: 'article',
            contentMarkdown: `## Welcome to Unovia AI Academy Pro
In this foundational lesson, you will learn how **Multimodal AI** processes text, audio, images, and video simultaneously.

### Key Concepts
1. **Unified Transformer Architecture**: Processing interleaved tokens (text + image embeddings) natively.
2. **Low-Latency Edge Streaming**: How real-time streaming creates natural human-like voice conversations.
3. **Grounding Engines**: Utilizing verified search indexes to ensure factual accuracy.

> 💡 **Tutor Tip**: Ask Unovia in your preferred regional language (Hindi, Kannada, Telugu, Tamil) to clarify any terms!`,
            quiz: [
              {
                id: 'q1-1-1',
                question: 'What is the primary benefit of native multimodal processing in Gemini?',
                options: [
                  'It processes text, vision, and audio in a unified token space without separate pipeline silos',
                  'It reduces screen resolution on mobile devices',
                  'It forces all responses into monochrome text',
                  'It removes the need for an internet connection'
                ],
                correctIndex: 0,
                explanation: 'Native multimodal models understand images, speech, and text within the same semantic space, preserving nuance across modalities.'
              }
            ]
          },
          {
            id: 'l1-2',
            chapterId: 'c1',
            title: '1.2 Prompt Engineering Mastery: Persona, Tone & Reasoning Bounds',
            description: 'Step-by-step techniques to construct production-grade prompt templates.',
            durationMinutes: 25,
            order: 2,
            access: 'PREVIEW',
            contentType: 'article',
            contentMarkdown: `## Prompt Engineering Framework

To get reliable outputs, follow the **CARE Framework**:
- **C - Context**: Define the domain and background.
- **A - Action**: Explicit instruction of the deliverable.
- **R - Role**: Assign persona (e.g. Master Educator, Senior Engineer).
- **E - Examples**: Provide 1-2 few-shot exemplars with expected input/output.

\`\`\`markdown
You are a Senior Python Educator for Unovia AI Academy.
Explain list comprehensions in 3 clear bullet points with code snippets.
\`\`\``,
            quiz: [
              {
                id: 'q1-2-1',
                question: 'What is Few-Shot prompting?',
                options: [
                  'Giving the AI only 3 seconds to respond',
                  'Providing 1 or more example demonstrations of input and expected output in the prompt',
                  'Writing prompts with fewer than 5 words',
                  'Running the model on low battery'
                ],
                correctIndex: 1,
                explanation: 'Few-shot prompting provides concrete examples of the desired task and style, drastically improving consistency.'
              }
            ]
          }
        ]
      },
      {
        id: 'c2',
        title: 'Chapter 2: Real-Time Voice Activity & Regional Speech Integration',
        order: 2,
        lessons: [
          {
            id: 'l2-1',
            chapterId: 'c2',
            title: '2.1 Voice Activity Detection (VAD) & Natural Interruption Handling',
            description: 'How edge audio buffers and silence detection allow seamless voice conversations.',
            durationMinutes: 30,
            order: 1,
            access: 'MEMBER_ONLY',
            contentType: 'article',
            contentMarkdown: `## Real-Time Voice Interaction Architecture

Natural conversation requires:
1. **Immediate Acoustic Feedback**: Audio waveform visualizers and pulse states.
2. **Turn-Taking Mechanics**: Silence thresholds (300-600ms) to detect completion without awkward gaps.
3. **Interruptibility**: Instantaneous cancellation of TTS speech when the user starts talking again.`,
            quiz: [
              {
                id: 'q2-1-1',
                question: 'Why is Voice Activity Detection critical for voice AI assistants?',
                options: [
                  'It detects when a user begins and pauses speech to enable natural turn-taking',
                  'It translates code to C++',
                  'It sets the device screen brightness',
                  'It creates encrypted PDFs'
                ],
                correctIndex: 0,
                explanation: 'VAD allows the assistant to detect speech boundaries, silence, and interruptions so conversations flow naturally.'
              }
            ]
          }
        ]
      },
      {
        id: 'c3',
        title: 'Chapter 3: Final Assessment & Certification',
        order: 3,
        lessons: [
          {
            id: 'l3-1',
            chapterId: 'c3',
            title: '3.1 Comprehensive Academy Pro Certification Exam',
            description: 'Final 3-question evaluation to certify your foundational prompt and multimodal AI competency.',
            durationMinutes: 20,
            order: 1,
            access: 'MEMBER_ONLY',
            contentType: 'quiz',
            contentMarkdown: `## Final Certification Exam
Pass this assessment with at least 66% score to automatically receive your verified **Unovia AI Academy Pro Certificate** with a unique tamper-proof verification code.`,
            quiz: [
              {
                id: 'q3-1',
                question: 'What is Prompt Grounding in enterprise AI systems?',
                options: [
                  'Connecting model generation to verified search indexes or internal knowledge bases to cite sources and verify facts',
                  'Shutting down servers during high load',
                  'Restricting model memory to 1MB',
                  'Converting text to handwriting'
                ],
                correctIndex: 0,
                explanation: 'Grounding anchors responses in factual, verifiable external data sources.'
              },
              {
                id: 'q3-2',
                question: 'Which temperature setting produces the most deterministic, repeatable outputs for coding or math proofs?',
                options: [
                  'High temperature (0.9 to 1.0)',
                  'Low temperature (0.1 to 0.3)',
                  'Negative temperature (-1.0)',
                  'Random temperature'
                ],
                correctIndex: 1,
                explanation: 'Lower temperature minimizes entropy and randomness, ensuring consistent, logical outputs.'
              },
              {
                id: 'q3-3',
                question: 'How do multi-agent orchestrators synthesize answers for complex tasks?',
                options: [
                  'They delegate subtasks to specialized agents (Tutor, Vision, Mentor, Coder) and aggregate the results',
                  'They only run one prompt on repeat',
                  'They disable network requests',
                  'They convert every query into an image'
                ],
                correctIndex: 0,
                explanation: 'Orchestrators coordinate specialized sub-agents with dedicated system prompts and tools.'
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'UNOVIA-DEV-301',
    title: 'Full-Stack Agentic AI & Android Assistant Engineering',
    description: 'Deep-dive commercial masterclass for developers building production full-stack voice assistants, Node.js Gemini backends, Firestore security rules, and on-device Android capabilities.',
    thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80',
    category: 'Coding & Tech',
    language: 'en-IN',
    level: 'Advanced',
    instructorId: 'inst-vikram-rao',
    instructorName: 'Vikram Rao (Principal Architect, Unovia Labs)',
    price: 1499,
    originalPrice: 3499,
    currency: 'INR',
    courseType: 'PAID',
    status: 'PUBLISHED',
    published: true,
    estimatedDuration: '8.5 Hours • 4 Chapters • 12 Lessons',
    enrolledCount: 890,
    rating: 4.95,
    ratingCount: 112,
    createdAt: Date.now() - 45 * 86400000,
    updatedAt: Date.now() - 3 * 86400000,
    learningObjectives: [
      'Build end-to-end full-stack AI backends using Node.js, Express, and Google GenAI SDK',
      'Implement SSE streaming, abort controllers, and phone intent action recognizers',
      'Architect zero-trust Firebase Firestore security rules with strict ownership isolation',
      'Integrate Payment Provider abstractions and server-side webhook validation'
    ],
    prerequisites: ['Familiarity with JavaScript/TypeScript', 'Basic understanding of REST APIs'],
    chapters: [
      {
        id: 'dev-c1',
        title: 'Chapter 1: Agentic Backend Architecture & Express Server',
        order: 1,
        lessons: [
          {
            id: 'dev-l1-1',
            chapterId: 'dev-c1',
            title: '1.1 Designing the Multi-Agent Orchestration Layer',
            description: 'Architecting dedicated agent classes: Assistant, Tutor, Mentor, and Creator.',
            durationMinutes: 25,
            order: 1,
            access: 'PREVIEW',
            contentType: 'article',
            contentMarkdown: `## Agentic Orchestration Layer Architecture

In production AI systems, a single massive system prompt is often brittle. Instead, we structure specialized agents:
- **AssistantAgent**: Everyday utilities, summaries, device bridge actions.
- **TutorAgent**: Pedagogical explanations, step-by-step guidance, follow-up quizzes.
- **BusinessAgent**: Commercial growth, market sizing, Indian MSME strategy.
- **CreatorAgent**: Viral copy, short video hooks, hashtags, and social scripts.`,
            quiz: [
              {
                id: 'q-dev-1',
                question: 'Why should API keys NEVER be exposed to the client browser in production?',
                options: [
                  'Anyone inspecting network traffic or dev tools could extract the key and incur unauthorized costs or breach quota',
                  'Browsers cannot parse strings longer than 10 characters',
                  'It slows down CSS rendering',
                  'It is purely an aesthetic preference'
                ],
                correctIndex: 0,
                explanation: 'All secrets must reside securely on the server-side with proxy endpoints.'
              }
            ]
          },
          {
            id: 'dev-l1-2',
            chapterId: 'dev-c1',
            title: '1.2 Server-Sent Events (SSE) Streaming & AbortController',
            description: 'Streaming real-time token chunks and allowing clients to cancel generation instantaneously.',
            durationMinutes: 30,
            order: 2,
            access: 'MEMBER_ONLY',
            contentType: 'article',
            contentMarkdown: `## Streaming Token Delivery

Using \`res.setHeader('Content-Type', 'text/event-stream')\`, each token chunk is pushed to the client immediately as Gemini produces it:
\`\`\`ts
for await (const chunk of stream) {
  res.write(\`data: \${JSON.stringify({ chunk })}\\n\\n\`);
}
\`\`\``,
            quiz: [
              {
                id: 'q-dev-2',
                question: 'What HTTP header initiates an SSE connection?',
                options: [
                  'Content-Type: text/event-stream',
                  'Content-Type: application/zip',
                  'Cache-Control: private',
                  'Transfer-Encoding: chunked-only'
                ],
                correctIndex: 0,
                explanation: 'text/event-stream notifies client browsers to keep the connection open for streaming events.'
              }
            ]
          }
        ]
      },
      {
        id: 'dev-c2',
        title: 'Chapter 2: Certification Assessment',
        order: 2,
        lessons: [
          {
            id: 'dev-l2-1',
            chapterId: 'dev-c2',
            title: '2.1 Full-Stack Developer Certification Quiz',
            description: 'Verify your understanding of full-stack AI security and payment idempotency.',
            durationMinutes: 20,
            order: 1,
            access: 'MEMBER_ONLY',
            contentType: 'quiz',
            contentMarkdown: `## Developer Certification Assessment
Complete all questions with 100% accuracy to earn the **Full-Stack AI Engineer** certification.`,
            quiz: [
              {
                id: 'q-dev-cert-1',
                question: 'What makes payment webhook processing idempotent?',
                options: [
                  'Handling the same webhook event ID multiple times without duplicating enrollments or double-charging',
                  'Encrypting passwords in localStorage',
                  'Allowing client apps to mark orders as PAID',
                  'Deleting the database after each transaction'
                ],
                correctIndex: 0,
                explanation: 'Idempotency guarantees that duplicate webhook deliveries from payment gateways will safely produce the same end state.'
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'UNOVIA-BIZ-401',
    title: 'AI Commercial Growth & Digital Agency Mastermind',
    description: 'Master the business of AI: high-converting copywriting, social video pipelines, commercial pricing models, Indian MSME automation, and scaling digital consulting practices.',
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80',
    category: 'Business & Marketing',
    language: 'en-IN',
    level: 'Intermediate',
    instructorId: 'inst-ananya-sen',
    instructorName: 'Ananya Sen (Chief Commercial Officer)',
    price: 0,
    originalPrice: 2999,
    currency: 'INR',
    courseType: 'SUBSCRIPTION_REQUIRED',
    requiredPlan: 'PRO',
    status: 'PUBLISHED',
    published: true,
    estimatedDuration: '6.0 Hours • 3 Chapters • 9 Lessons',
    enrolledCount: 3120,
    rating: 4.88,
    ratingCount: 240,
    createdAt: Date.now() - 60 * 86400000,
    updatedAt: Date.now() - 5 * 86400000,
    learningObjectives: [
      'Scale organic social reach with high-converting 30-second video scripting frameworks',
      'Automate WhatsApp customer support and outreach workflows safely',
      'Build recurring revenue models for AI consultancy services',
      'Leverage Unovia Creator Studio for high-ROI campaigns'
    ],
    prerequisites: ['Academy Pro Membership or Pro Subscription plan'],
    chapters: [
      {
        id: 'biz-c1',
        title: 'Chapter 1: The Commercial AI Playbook',
        order: 1,
        lessons: [
          {
            id: 'biz-l1-1',
            chapterId: 'biz-c1',
            title: '1.1 The 3-Step Viral Hook Formula for Short-Form Video',
            description: 'How to capture attention in the first 3 seconds using problem-solution-action scripts.',
            durationMinutes: 20,
            order: 1,
            access: 'PREVIEW',
            contentType: 'article',
            contentMarkdown: `## The 3-Second Viral Hook Architecture

1. **Pattern Interrupt**: Say or show something counter-intuitive in the first 2 seconds.
2. **High-Stakes Problem**: Address a painful bottleneck your audience faces daily.
3. **The Unovia AI Secret**: Reveal the exact tool and actionable step.`,
            quiz: [
              {
                id: 'q-biz-1',
                question: 'What is the primary function of a Pattern Interrupt in social media content?',
                options: [
                  'To stop the viewer from scrolling and focus their immediate attention on your core message',
                  'To crash the video player',
                  'To reduce internet bandwidth',
                  'To hide the sponsor brand'
                ],
                correctIndex: 0,
                explanation: 'A pattern interrupt breaks mindless feed-scrolling habits and secures the viewer attention span.'
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'UNOVIA-STEM-201',
    title: 'CBSE & PUC Physics & Math Conceptual AI Accelerator',
    description: 'Master Class 11-12 & Undergraduate Physics and Mathematics using interactive chalkboard visual proofs, step-by-step calculus solvers, and active recall flashcard drills.',
    thumbnail: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&auto=format&fit=crop&q=80',
    category: 'School STEM',
    language: 'en-IN',
    level: 'Intermediate',
    instructorId: 'inst-prof-kulkarni',
    instructorName: 'Prof. K. N. Kulkarni (Senior Academic Dean)',
    price: 0,
    currency: 'INR',
    courseType: 'FREE',
    status: 'PUBLISHED',
    published: true,
    estimatedDuration: '10 Hours • 5 Chapters • 15 Lessons',
    enrolledCount: 5420,
    rating: 4.92,
    ratingCount: 310,
    createdAt: Date.now() - 75 * 86400000,
    updatedAt: Date.now() - 10 * 86400000,
    learningObjectives: [
      'Visual breakdown of Calculus, Integration, and Differential Equations',
      'Thermodynamics, Electromagnetism, and Quantum mechanics fundamentals',
      'Step-by-step problem solving with the interactive Unovia AI whiteboard',
      'Active recall spaced repetition drills'
    ],
    prerequisites: ['Class 10 or equivalent mathematics basics'],
    chapters: [
      {
        id: 'stem-c1',
        title: 'Chapter 1: Electromagnetism & Field Visualizations',
        order: 1,
        lessons: [
          {
            id: 'stem-l1-1',
            chapterId: 'stem-c1',
            title: '1.1 Gauss\'s Law & Flux Integration Made Intuitive',
            description: 'Breaking down closed surface integral calculations with visual geometry.',
            durationMinutes: 30,
            order: 1,
            access: 'PREVIEW',
            contentType: 'article',
            contentMarkdown: `## Gauss\'s Law: Electric Flux & Charge Enclosed

$$\\oint \\vec{E} \\cdot d\\vec{A} = \\frac{Q_{\\text{enclosed}}}{\\varepsilon_0}$$

### Core Conceptual Meaning:
The total electric flux passing outward through any closed surface is proportional to the total net charge enclosed within that surface, regardless of the shape of the surface.`,
            quiz: [
              {
                id: 'q-stem-1',
                question: 'If the net charge enclosed within a closed Gaussian surface is zero, what is the net electric flux through the surface?',
                options: [
                  'Zero',
                  'Infinite',
                  'Equal to 1 Coulomb',
                  'Negative 10'
                ],
                correctIndex: 0,
                explanation: 'By Gauss\'s Law, flux = Q_enclosed / epsilon_0. When Q_enclosed = 0, total net flux is zero.'
              }
            ]
          }
        ]
      }
    ]
  }
];

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    planId: 'FREE',
    name: 'Student Free',
    description: 'Foundational learning with core AI assistant, free courses & basic quizzes.',
    price: 0,
    currency: 'INR',
    billingPeriod: 'MONTHLY',
    badge: 'Free Forever',
    active: true,
    features: [
      'Access to all FREE Academy Courses',
      'Standard AI Assistant & Tutor queries',
      'Interactive Whiteboard & Flashcards',
      'Community Course Discussions',
      'Basic Quizzes & Progress Tracking'
    ]
  },
  {
    planId: 'PRO',
    name: 'Academy Pro',
    description: 'For serious students, developers & creators seeking full course access and voice AI.',
    price: 499,
    currency: 'INR',
    billingPeriod: 'MONTHLY',
    badge: 'Most Popular',
    active: true,
    features: [
      'All Free + Subscription-Required Courses',
      'Unlimited Voice AI Conversations in 5 Indian Languages',
      'Full Camera OCR & Vision Screen Solver',
      'Course Completion Certificates with Tamper-Proof Verification',
      'Ask Unovia AI Tutor Inside Every Lesson',
      'Priority High-Speed Gemini Reasoning'
    ]
  },
  {
    planId: 'ACADEMY_PRO',
    name: 'Mastery All-Access',
    description: 'Complete commercial bundle including paid masterclasses, mentorship & 1-on-1 reviews.',
    price: 999,
    currency: 'INR',
    billingPeriod: 'MONTHLY',
    badge: 'Complete Suite',
    active: true,
    features: [
      'Includes ALL Paid & Subscription Masterclasses',
      'Unlimited Creator Studio & High-Res Image Generation',
      'Document AI & PDF Quiz Extraction Engine',
      'Direct Instructor Q&A & Code Reviews',
      'Exportable Verified Digital Credentials & LinkedIn Badges',
      'Early Access to New Academy Releases'
    ]
  },
  {
    planId: 'INSTITUTIONAL',
    name: 'Campus / Enterprise',
    description: 'For colleges, schools, coaching institutes & enterprise teams with custom branding.',
    price: 1999,
    currency: 'INR',
    billingPeriod: 'MONTHLY',
    badge: 'For Institutions',
    active: true,
    features: [
      'Custom White-Label Branding & Domain Hosting',
      'Multi-Teacher & Instructor Management Dashboard',
      'Batch Student Enrollment & Detailed Analytics',
      'Dedicated High-Speed Model Gateway & SLA',
      'Bulk Certificate Issuance & CSV Reports'
    ]
  }
];

export const SAMPLE_COUPONS: Coupon[] = [
  {
    id: 'coup-unovia50',
    code: 'UNOVIA50',
    discountType: 'PERCENTAGE',
    discountValue: 50,
    minPurchase: 500,
    maxDiscount: 1000,
    maxUses: 500,
    usedCount: 84,
    validFrom: Date.now() - 10 * 86400000,
    validUntil: Date.now() + 60 * 86400000,
    active: true
  },
  {
    id: 'coup-welcome200',
    code: 'WELCOME200',
    discountType: 'FIXED',
    discountValue: 200,
    minPurchase: 499,
    maxUses: 1000,
    usedCount: 231,
    validFrom: Date.now() - 30 * 86400000,
    validUntil: Date.now() + 90 * 86400000,
    active: true
  },
  {
    id: 'coup-festive30',
    code: 'FESTIVE30',
    discountType: 'PERCENTAGE',
    discountValue: 30,
    minPurchase: 300,
    maxDiscount: 500,
    maxUses: 200,
    usedCount: 42,
    validFrom: Date.now() - 5 * 86400000,
    validUntil: Date.now() + 30 * 86400000,
    active: true
  }
];

export const SAMPLE_ENROLLMENTS: Enrollment[] = [
  {
    id: 'enr-default-1',
    courseId: 'UNOVIA-AI-101',
    userId: 'user-default',
    courseTitle: 'Multimodal Voice AI & Prompt Engineering Masterclass',
    enrolledAt: Date.now() - 5 * 86400000,
    status: 'ACTIVE',
    accessType: 'FREE',
    progressPercent: 66,
    lastLessonId: 'l1-2',
    completedLessons: ['l1-1', 'l1-2'],
    quizScores: {
      'l1-1': 100,
      'l1-2': 100
    },
    updatedAt: Date.now() - 86400000
  }
];

export const SAMPLE_ORDERS: Order[] = [
  {
    id: 'ord-10492',
    userId: 'user-default',
    userEmail: 'astrosurya01@gmail.com',
    courseId: 'UNOVIA-AI-101',
    courseTitle: 'Multimodal Voice AI & Prompt Engineering Masterclass',
    amount: 0,
    originalAmount: 1999,
    discountAmount: 1999,
    couponCode: 'FREE_ACCESS',
    currency: 'INR',
    status: 'PAID',
    provider: 'SANDBOX_MOCK',
    providerOrderId: 'mock_ord_free_101',
    providerPaymentId: 'mock_pay_free_101',
    createdAt: Date.now() - 5 * 86400000,
    updatedAt: Date.now() - 5 * 86400000
  }
];

export const SAMPLE_CERTIFICATES: Certificate[] = [
  {
    id: 'cert-unovia-88912',
    certificateNumber: 'UNOVIA-CERT-2026-88912',
    verificationCode: 'UNOV-88912-VERIF',
    userId: 'user-default',
    userName: 'Surya Astro',
    courseId: 'UNOVIA-AI-101',
    courseTitle: 'Multimodal Voice AI & Prompt Engineering Masterclass',
    instructorName: 'Dr. Ramesh Sharma',
    issuedAt: Date.now() - 2 * 86400000,
    completionDate: '27 August 2026',
    grade: 'A+ (Distinction)'
  }
];

export const SAMPLE_REVIEWS: CourseReview[] = [
  {
    id: 'rev-1',
    courseId: 'UNOVIA-AI-101',
    userId: 'user-rohit',
    userName: 'Rohit Verma (Bengaluru)',
    rating: 5,
    reviewText: 'The bilingual explanations in Hindi and English made understanding prompt grounding and VAD audio buffers crystal clear! Best AI masterclass in India.',
    createdAt: Date.now() - 4 * 86400000,
    updatedAt: Date.now() - 4 * 86400000
  },
  {
    id: 'rev-2',
    courseId: 'UNOVIA-DEV-301',
    userId: 'user-sneha',
    userName: 'Sneha Patel (Pune)',
    rating: 5,
    reviewText: 'The hands-on architecture with Express SSE streaming and Firestore security rules saved me weeks of trial and error. Truly production-ready.',
    createdAt: Date.now() - 7 * 86400000,
    updatedAt: Date.now() - 7 * 86400000
  }
];


export const SAMPLE_QUIZ: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'In Artificial Intelligence, what does Multimodal AI refer to?',
    options: [
      'An AI model that only handles plain text faster',
      'An AI model capable of processing text, audio, images, and video simultaneously',
      'A software that runs exclusively on multiple Android devices',
      'A database management protocol'
    ],
    correctIndex: 1,
    explanation: 'Multimodal AI systems can understand, process, and generate multiple types of data inputs such as text, speech, vision, and code together.'
  },
  {
    id: 'q2',
    question: 'Why is Voice Activity Detection (VAD) critical for real-time voice assistants?',
    options: [
      'It increases battery consumption unnecessarily',
      'It detects when a user begins and stops speaking to enable natural turn-taking and interruptibility',
      'It translates languages without AI models',
      'It encrypts phone storage'
    ],
    correctIndex: 1,
    explanation: 'VAD allows the assistant to detect speech boundaries, silence, and user interruptions so voice conversation flows naturally without pressing buttons repeatedly.'
  },
  {
    id: 'q3',
    question: 'How do grounding tools (e.g. Google Search) enhance AI assistant responses?',
    options: [
      'By providing up-to-date real-world facts, live weather, and source citations',
      'By removing the need for an AI model',
      'By disabling internet access for privacy',
      'By creating local audio files'
    ],
    correctIndex: 0,
    explanation: 'Grounding anchors model outputs in verified real-time data from search engines, reducing hallucinations and citing authoritative sources.'
  }
];

export const SAMPLE_FLASHCARDS: Flashcard[] = [
  {
    id: 'fc1',
    question: 'What is Temperature in LLM parameter configuration?',
    answer: 'A hyperparameter controlling output randomness: lower values (0.1–0.4) yield deterministic, focused responses; higher values (0.7–1.0) promote creative, varied responses.',
    topic: 'AI Fundamentals',
    difficulty: 'medium'
  },
  {
    id: 'fc2',
    question: 'What is Prompt Grounding?',
    answer: 'The technique of connecting an AI model to external, verified real-time data sources (like Google Search or databases) to ensure accuracy and provide source citations.',
    topic: 'GenAI Engineering',
    difficulty: 'easy'
  },
  {
    id: 'fc3',
    question: 'What is the role of an Orchestrator Agent in multi-agent systems?',
    answer: 'It analyzes the user prompt, breaks it down into subtasks, routes each subtask to specialized agents (Tutor, Vision, Research, etc.), and synthesizes the final response.',
    topic: 'Agentic Workflows',
    difficulty: 'hard'
  }
];

export const DEFAULT_ADMIN_SETTINGS: AdminSettings = {
  defaultProvider: 'gemini',
  geminiModel: 'gemini-2.5-flash',
  maxTokens: 2048,
  temperature: 0.7,
  enableGrounding: true,
  enableVoiceTTS: true,
  subscriptionTiers: {
    freePrice: 0,
    proPrice: 499,
    academyPrice: 999,
    businessPrice: 2499
  },
  whiteLabel: {
    enabled: false,
    organizationName: 'Unovia AI Academy Pro',
    brandTagline: 'Your Voice. Your AI. Your World.',
    primaryColor: '#06b6d4',
    logoUrl: '',
    customDomain: 'academy.unovia.ai',
    customSystemPrompt: 'You are Unovia AI, the intelligent voice-first assistant created for Unovia AI Academy Pro. Help users learn, create, plan, solve problems and accomplish tasks with structured, friendly precision.'
  },
  usageStats: {
    totalQueries: 14850,
    voiceInteractions: 9240,
    activeUsers: 3420,
    documentsProcessed: 890,
    imagesGenerated: 1650
  }
};

export const SAMPLE_MEMORIES = DEFAULT_USER_MEMORY.memories;

export const PRESET_ROUTINES = DEFAULT_ROUTINES.map(r => ({
  ...r,
  title: r.name,
  icon: r.iconName === 'Sun' ? '☀️' : r.iconName === 'Sparkles' ? '✨' : r.iconName === 'GraduationCap' ? '🎓' : '💬',
  steps: r.steps.map(s => ({
    ...s,
    type: s.actionType,
    action: s.description
  }))
}));

export const INITIAL_CHAT_MESSAGES = [
  {
    id: 'msg-welcome',
    sender: 'assistant' as const,
    text: `✨ **Welcome to UNOVIA AI** — *Your Voice. Your AI. Your World.*

I am your multilingual personal AI assistant and tutor from **Unovia AI Academy Pro**. I can assist you with:

- 🎙️ **Natural Voice Conversations** in English, Hindi, Kannada, Telugu & Tamil
- 🎓 **Interactive AI Tutoring**, Step-by-Step Math & Quizzes
- ✍️ **Creator Studio** for 30s Reel Scripts, Social Media & Course Outlines
- 📱 **Android Phone Automation** (WhatsApp, Calls, SMS, Alarms, Flashlight)
- 👁️ **Camera OCR & Screen Intelligence**
- 🎨 **AI Image Generation & Whiteboard Studio**

Tap the microphone or type any question to begin!`,
    timestamp: Date.now()
  }
];

