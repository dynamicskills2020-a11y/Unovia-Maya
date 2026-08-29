/**
 * Unovia AI - Core TypeScript Definitions
 * Brand: Unovia AI Academy Pro
 * Tagline: Your Voice. Your AI. Your World.
 */

export type LanguageCode = 'en-IN' | 'hi-IN' | 'kn-IN' | 'te-IN' | 'ta-IN';

export interface SupportedLanguage {
  code: LanguageCode;
  name: string;
  nativeName: string;
  greeting: string;
  flag: string;
  voiceCode: string;
}

export type AIMode = 'assistant' | 'tutor' | 'mentor' | 'creator' | 'study';

export type AIPersonaId = 'unovia-assistant' | 'unovia-tutor' | 'unovia-mentor' | 'unovia-creator';

export interface AIPersona {
  id: AIPersonaId;
  name: string;
  title: string;
  description: string;
  mode: AIMode;
  avatarColor: string;
  systemPromptAddition: string;
  tagline: string;
}

export type AgentRole = 
  | 'unovia-orchestrator'
  | 'tutor-agent'
  | 'research-agent'
  | 'content-agent'
  | 'business-agent'
  | 'coding-agent'
  | 'document-agent'
  | 'vision-agent'
  | 'planning-agent';

export interface AgentStep {
  agent: AgentRole;
  agentName: string;
  action: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  outputSnippet?: string;
}

export interface SearchSource {
  title: string;
  url: string;
  snippet?: string;
}

export interface ResponseSettings {
  responseLength: 'short' | 'balanced' | 'detailed';
  teachingLevel: 'Class 6-8' | 'Class 9-10' | 'Class 11-12 / PUC' | 'Undergraduate' | 'Professional / Business';
  tone: 'professional' | 'friendly' | 'simple' | 'teacher';
  voiceEnabled: boolean;
  autoRead: boolean;
  speechSpeed: number;
  enableWebSearch: boolean;
}

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
  mode: AIMode;
  language: LanguageCode;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  role?: 'user' | 'assistant' | 'system';
  content?: string;
  text: string;
  timestamp: number;
  language?: LanguageCode;
  mode?: AIMode;
  agentChain?: AgentStep[];
  sources?: SearchSource[];
  imageUrl?: string;
  audioBase64?: string;
  isVoiceInput?: boolean;
  phoneActionProposed?: PhoneAction;
  metadata?: {
    quizData?: QuizQuestion[];
    flashcards?: Flashcard[];
    whiteboardNotes?: string[];
  };
}

export interface WhiteLabelConfig {
  brandName: string;
  academyName: string;
  tagline: string;
  primaryColor: string;
  customSystemPrompt: string;
}

export interface MemoryItem {
  id: string;
  category: 'preference' | 'language' | 'learning_level' | 'subject' | 'business' | 'routine' | 'instruction' | 'academic' | 'contact' | 'custom';
  key: string;
  value: string;
  createdDate?: string;
  timestamp?: number;
  isActive?: boolean;
}

export interface UserMemoryProfile {
  enabled: boolean;
  preferredLanguage: LanguageCode;
  learningLevel: 'Class 6-8' | 'Class 9-10' | 'Class 11-12 / PUC' | 'Undergraduate' | 'Professional / Business';
  favoriteSubjects: string[];
  businessInterests: string[];
  communicationStyle: 'concise' | 'detailed' | 'simple_bilingual' | 'academic';
  memories: MemoryItem[];
}

export type PhoneActionType = 
  | 'make_call'
  | 'send_sms'
  | 'open_app'
  | 'set_alarm'
  | 'set_timer'
  | 'create_reminder'
  | 'toggle_torch'
  | 'toggle_flashlight'
  | 'adjust_volume'
  | 'open_settings'
  | 'open_maps'
  | 'share_content'
  | 'whatsapp_draft'
  | 'whatsapp_send';

export interface PhoneActionParams {
  recipient?: string;
  phoneNumber?: string;
  message?: string;
  appName?: string;
  packageName?: string;
  time?: string;
  durationSeconds?: number;
  reminderText?: string;
  volumeLevel?: number;
  torchState?: boolean;
  state?: boolean;
  label?: string;
  locationQuery?: string;
  settingType?: string;
  shareText?: string;
  shareUrl?: string;
}

export interface PhoneAction {
  id: string;
  type?: PhoneActionType;
  actionType?: PhoneActionType;
  title: string;
  description: string;
  isSensitive: boolean;
  params?: PhoneActionParams;
  parameters?: PhoneActionParams;
  status: 'proposed' | 'confirmed' | 'cancelled' | 'executed';
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  topic: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topic?: string;
}

export interface RoutineStep {
  id: string;
  stepNumber?: number;
  title: string;
  description?: string;
  type?: string;
  action?: string;
  actionType?: 'ai_generate' | 'phone_action' | 'show_weather' | 'read_study_plan' | 'whatsapp_draft';
  payload?: string;
  isSensitive?: boolean;
  status?: 'idle' | 'running' | 'completed' | 'skipped';
}

export interface Routine {
  id: string;
  name?: string;
  title?: string;
  iconName?: string;
  icon?: string;
  description: string;
  category?: 'daily' | 'creator' | 'student' | 'business';
  steps: RoutineStep[];
  enabled?: boolean;
  lastRun?: string;
}

export interface DocumentItem {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  uploadDate: string;
  textContent: string;
  summary?: string;
  keyPoints?: string[];
  extractedQuiz?: QuizQuestion[];
  extractedFlashcards?: Flashcard[];
}

export interface GeneratedImage {
  id: string;
  prompt: string;
  style: string;
  aspectRatio: string;
  resolution: string;
  imageUrl: string;
  timestamp: number;
}

export interface WhiteboardStroke {
  id: string;
  color: string;
  width: number;
  points: { x: number; y: number }[];
  tool: 'pen' | 'highlighter' | 'eraser';
}

export interface WhiteboardText {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
  fontSize: number;
}

export interface WhiteboardState {
  strokes: WhiteboardStroke[];
  texts: WhiteboardText[];
  title: string;
  voiceTranscriptHistory: string[];
}

export interface AcademyCourse {
  id: string;
  title: string;
  category: 'AI & Prompt Engineering' | 'Business & Marketing' | 'School STEM' | 'Coding & Tech';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  modulesCount: number;
  description: string;
  enrolledStudents: number;
  progressPercent: number;
}

// -------------------------------------------------------------
// COMMERCIAL LMS TYPES: UNOVIA AI ACADEMY PRO
// -------------------------------------------------------------

export type UserRole = 'student' | 'instructor' | 'admin' | 'superadmin';

export type CourseType = 'FREE' | 'PAID' | 'SUBSCRIPTION_REQUIRED';
export type CourseStatus = 'DRAFT' | 'SUBMITTED' | 'PUBLISHED' | 'REJECTED';
export type PlanTier = 'FREE' | 'PRO' | 'ACADEMY_PRO' | 'INSTITUTIONAL';

export interface CourseLesson {
  id: string;
  chapterId?: string;
  title: string;
  description?: string;
  durationMinutes?: number;
  estimatedMinutes?: number;
  order: number;
  access: 'PREVIEW' | 'MEMBER_ONLY';
  contentType?: 'video' | 'article' | 'quiz' | 'interactive';
  contentMarkdown: string;
  videoUrl?: string;
  attachments?: { name: string; url: string; size?: string }[];
  quiz?: QuizQuestion[];
}

export interface CourseChapter {
  id: string;
  title: string;
  order: number;
  description?: string;
  lessons: CourseLesson[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  category: 'AI & Prompt Engineering' | 'Business & Marketing' | 'School STEM' | 'Coding & Tech';
  language: LanguageCode;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  instructorId: string;
  instructorName: string;
  price: number;
  originalPrice?: number;
  currency: string;
  courseType: CourseType;
  requiredPlan?: PlanTier;
  status: CourseStatus;
  published: boolean;
  estimatedDuration: string;
  chapters: CourseChapter[];
  learningObjectives: string[];
  prerequisites?: string[];
  enrolledCount: number;
  rating: number;
  ratingCount: number;
  createdAt: number;
  updatedAt: number;
}

export type EnrollmentStatus = 'ACTIVE' | 'COMPLETED' | 'EXPIRED' | 'CANCELLED';
export type AccessType = 'FREE' | 'PURCHASED' | 'SUBSCRIPTION' | 'ADMIN_GRANTED';

export interface Enrollment {
  id: string;
  courseId: string;
  userId: string;
  courseTitle: string;
  enrolledAt: number;
  status: EnrollmentStatus;
  accessType: AccessType;
  expiresAt?: number;
  paymentId?: string;
  progressPercent: number;
  lastLessonId?: string;
  completedLessons: string[];
  quizScores: Record<string, number>;
  completedAt?: number;
  updatedAt: number;
}

export type OrderStatus = 'PENDING' | 'PAID' | 'FAILED' | 'CANCELLED' | 'REFUNDED';
export type PaymentProviderType = 'SANDBOX_MOCK' | 'RAZORPAY' | 'STRIPE';

export interface Order {
  id: string;
  userId: string;
  userEmail?: string;
  courseId: string;
  courseTitle: string;
  amount: number;
  originalAmount: number;
  discountAmount: number;
  couponCode?: string;
  currency: string;
  status: OrderStatus;
  provider: PaymentProviderType;
  providerOrderId?: string;
  providerPaymentId?: string;
  createdAt: number;
  updatedAt: number;
}

export interface SubscriptionPlan {
  planId: PlanTier;
  name: string;
  description: string;
  price: number;
  currency: string;
  billingPeriod: 'MONTHLY' | 'YEARLY';
  features: string[];
  active: boolean;
  badge?: string;
}

export type SubscriptionStatus = 'ACTIVE' | 'TRIALING' | 'PAST_DUE' | 'CANCELLED' | 'EXPIRED';

export interface Subscription {
  id: string;
  userId: string;
  planId: PlanTier;
  planName: string;
  amount: number;
  currency: string;
  billingPeriod: 'MONTHLY' | 'YEARLY';
  status: SubscriptionStatus;
  provider: PaymentProviderType;
  providerSubscriptionId?: string;
  currentPeriodStart: number;
  currentPeriodEnd: number;
  createdAt: number;
  updatedAt: number;
}

export interface Certificate {
  id: string;
  certificateNumber: string;
  verificationCode: string;
  userId: string;
  userName: string;
  courseId: string;
  courseTitle: string;
  instructorName: string;
  issuedAt: number;
  completionDate: string;
  grade?: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  minPurchase?: number;
  maxDiscount?: number;
  maxUses?: number;
  usedCount: number;
  validFrom: number;
  validUntil: number;
  active: boolean;
  applicableCourses?: string[];
}

export interface CourseReview {
  id: string;
  courseId: string;
  userId: string;
  userName: string;
  rating: number;
  reviewText: string;
  createdAt: number;
  updatedAt: number;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorEmail?: string;
  action: string;
  resourceType: string;
  resourceId: string;
  details: string;
  timestamp: number;
}

export interface AdminSettings {
  defaultProvider: 'gemini' | 'openai' | 'anthropic' | 'custom';
  geminiModel: string;
  maxTokens: number;
  temperature: number;
  enableGrounding: boolean;
  enableVoiceTTS: boolean;
  subscriptionTiers: {
    freePrice: number;
    proPrice: number;
    academyPrice: number;
    businessPrice: number;
  };
  whiteLabel: {
    enabled: boolean;
    organizationName: string;
    brandTagline: string;
    primaryColor: string;
    logoUrl: string;
    customDomain: string;
    customSystemPrompt: string;
  };
  usageStats: {
    totalQueries: number;
    voiceInteractions: number;
    activeUsers: number;
    documentsProcessed: number;
    imagesGenerated: number;
  };
}
