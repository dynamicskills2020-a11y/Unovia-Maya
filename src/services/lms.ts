/**
 * Unovia AI Academy Pro - LMS Central Business Logic & Authorization Engine
 */

import {
  Course,
  CourseLesson,
  Enrollment,
  Subscription,
  UserRole,
  Certificate,
  PlanTier,
} from '../types';

/**
 * Central Course Access Authorization
 * Evaluates whether a given user has legitimate access to start/continue a course.
 */
export function canAccessCourse(params: {
  course: Course;
  userId?: string | null;
  userRole?: UserRole;
  enrollments?: Enrollment[];
  activeSubscription?: Subscription | null;
}): {
  hasAccess: boolean;
  reason: 'OWNER_OR_ADMIN' | 'ENROLLED' | 'ACTIVE_SUBSCRIPTION' | 'NOT_ENROLLED' | 'SUBSCRIPTION_REQUIRED' | 'UNPUBLISHED';
  message: string;
} {
  const { course, userId, userRole, enrollments = [], activeSubscription } = params;

  // 1. Course Publication Check
  if (!course.published && course.status !== 'PUBLISHED') {
    if (userRole === 'admin' || userRole === 'superadmin' || (userId && course.instructorId === userId)) {
      return {
        hasAccess: true,
        reason: 'OWNER_OR_ADMIN',
        message: 'Preview access granted (Instructor / Admin Privileges)',
      };
    }
    return {
      hasAccess: false,
      reason: 'UNPUBLISHED',
      message: 'This course is currently undergoing review and is not published yet.',
    };
  }

  // 2. Admin or Instructor Override
  if (userRole === 'admin' || userRole === 'superadmin' || (userId && course.instructorId === userId)) {
    return {
      hasAccess: true,
      reason: 'OWNER_OR_ADMIN',
      message: 'Full access granted (Instructor / Admin Privileges)',
    };
  }

  // 3. User must be signed in for enrollment/subscription checks
  if (!userId) {
    return {
      hasAccess: false,
      reason: 'NOT_ENROLLED',
      message: 'Please sign in to access this course.',
    };
  }

  // 4. Check Direct Active Enrollment
  const existingEnrollment = enrollments.find(
    e => e.courseId === course.id && e.status === 'ACTIVE'
  );

  if (existingEnrollment) {
    if (existingEnrollment.expiresAt && Date.now() > existingEnrollment.expiresAt) {
      return {
        hasAccess: false,
        reason: 'NOT_ENROLLED',
        message: 'Your enrollment for this course has expired.',
      };
    }
    return {
      hasAccess: true,
      reason: 'ENROLLED',
      message: 'Direct course enrollment active.',
    };
  }

  // 5. Check Subscription Plans for Subscription-Required courses
  if (course.courseType === 'SUBSCRIPTION_REQUIRED' && activeSubscription && activeSubscription.status === 'ACTIVE') {
    const requiredTier = course.requiredPlan || 'PRO';
    const hasTierAccess = checkTierHierarchy(activeSubscription.planId, requiredTier);
    if (hasTierAccess) {
      return {
        hasAccess: true,
        reason: 'ACTIVE_SUBSCRIPTION',
        message: `Unlocked via your ${activeSubscription.planName} subscription.`,
      };
    }
  }

  // 6. Free or Paid requires explicit enrollment
  if (course.courseType === 'FREE') {
    return {
      hasAccess: false,
      reason: 'NOT_ENROLLED',
      message: 'Enrollment required. This course is free—click Start Learning to enroll instantly.',
    };
  }

  if (course.courseType === 'SUBSCRIPTION_REQUIRED') {
    return {
      hasAccess: false,
      reason: 'SUBSCRIPTION_REQUIRED',
      message: 'An active Academy Pro subscription is required to unlock this course.',
    };
  }

  return {
    hasAccess: false,
    reason: 'NOT_ENROLLED',
    message: 'Enrollment required. Please purchase this course to gain full access.',
  };
}

/**
 * Check whether a specific lesson within a course can be accessed
 */
export function canAccessLesson(params: {
  course: Course;
  lesson: CourseLesson;
  userId?: string | null;
  userRole?: UserRole;
  enrollments?: Enrollment[];
  activeSubscription?: Subscription | null;
}): {
  canView: boolean;
  isPreview: boolean;
  message: string;
} {
  const { lesson, ...courseAccessParams } = params;

  // If lesson is explicitly flagged as PREVIEW, anyone (even anonymous visitors) can view it!
  if (lesson.access === 'PREVIEW') {
    return {
      canView: true,
      isPreview: true,
      message: 'Free Preview Lesson',
    };
  }

  const courseAccess = canAccessCourse(courseAccessParams);
  return {
    canView: courseAccess.hasAccess,
    isPreview: false,
    message: courseAccess.message,
  };
}

/**
 * Tier Hierarchy Comparison
 * INSTITUTIONAL > ACADEMY_PRO > PRO > FREE
 */
function checkTierHierarchy(userTier: PlanTier, requiredTier: PlanTier): boolean {
  const weights: Record<PlanTier, number> = {
    FREE: 0,
    PRO: 1,
    ACADEMY_PRO: 2,
    INSTITUTIONAL: 3,
  };

  return (weights[userTier] || 0) >= (weights[requiredTier] || 0);
}

/**
 * Compute Course Progress Percentage
 */
export function computeCourseProgress(course: Course, completedLessonIds: string[]): number {
  const allLessons: CourseLesson[] = [];
  course.chapters.forEach(c => {
    c.lessons.forEach(l => allLessons.push(l));
  });

  if (allLessons.length === 0) return 0;
  const completedCount = allLessons.filter(l => completedLessonIds.includes(l.id)).length;
  return Math.min(100, Math.round((completedCount / allLessons.length) * 100));
}

/**
 * Determine if Course is eligible for Certificate Issuance
 */
export function isEligibleForCertificate(
  course: Course,
  completedLessonIds: string[],
  quizScores: Record<string, number>
): {
  eligible: boolean;
  missingLessonsCount: number;
  averageQuizScore: number;
} {
  const allLessons: CourseLesson[] = [];
  const quizLessons: CourseLesson[] = [];

  course.chapters.forEach(c => {
    c.lessons.forEach(l => {
      allLessons.push(l);
      if (l.quiz && l.quiz.length > 0) {
        quizLessons.push(l);
      }
    });
  });

  const missingLessons = allLessons.filter(l => !completedLessonIds.includes(l.id));
  
  let totalScore = 0;
  let quizCount = 0;
  quizLessons.forEach(ql => {
    if (quizScores[ql.id] !== undefined) {
      totalScore += quizScores[ql.id];
      quizCount++;
    }
  });

  const averageScore = quizCount > 0 ? Math.round(totalScore / quizCount) : 100;
  const eligible = missingLessons.length === 0 && averageScore >= 60;

  return {
    eligible,
    missingLessonsCount: missingLessons.length,
    averageQuizScore: averageScore,
  };
}

/**
 * Generate Certificate Data
 */
export function createCertificatePayload(params: {
  userId: string;
  userName: string;
  course: Course;
  averageGrade?: string;
}): Certificate {
  const timestamp = Date.now();
  const certNumber = `UNOVIA-${params.course.id}-${Math.floor(10000 + Math.random() * 90000)}`;
  const verifCode = `UNOV-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  const dateStr = new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return {
    id: `cert-${timestamp}-${params.userId}`,
    certificateNumber: certNumber,
    verificationCode: verifCode,
    userId: params.userId,
    userName: params.userName || 'Unovia Academy Scholar',
    courseId: params.course.id,
    courseTitle: params.course.title,
    instructorName: params.course.instructorName,
    issuedAt: timestamp,
    completionDate: dateStr,
    grade: params.averageGrade || 'Distinction',
  };
}

/**
 * Format Course Context for AI Tutor ("Ask Unovia About This Lesson")
 */
export function buildLessonTutorContext(params: {
  course: Course;
  chapterTitle?: string;
  lesson: CourseLesson;
  studentQuestion: string;
  language?: string;
  teachingLevel?: string;
}): string {
  const { course, chapterTitle, lesson, studentQuestion, language = 'en-IN', teachingLevel = 'Undergraduate' } = params;

  return `[ACADEMY_PRO_LESSON_TUTOR_CONTEXT]
Course Title: ${course.title}
Category: ${course.category} | Level: ${course.level}
Chapter: ${chapterTitle || 'Course Curriculum'}
Active Lesson: ${lesson.title}
Lesson Content Summary / Notes:
${lesson.contentMarkdown}

Student Preferred Teaching Level: ${teachingLevel}
Student Preferred Language: ${language}

Student Question:
"${studentQuestion}"

Instructions for Unovia AI Tutor:
1. Act as the friendly, expert Unovia Academy Course Master Tutor.
2. Directly address the student's question utilizing the specific lesson concept above.
3. Use clear analogies, step-by-step breakdowns, and concise bullet points.
4. If relevant, provide a brief 1-line check-for-understanding question at the end to reinforce retention.
5. Respond in the student's selected language (${language}).`;
}
