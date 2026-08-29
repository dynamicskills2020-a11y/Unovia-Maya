/**
 * Unovia AI Academy Pro - Commercial Interactive Course Player & Classroom
 * Integrates Lesson Viewer, Chapter Navigator, Interactive Quizzes, and Gemini AI Course Tutor
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Lock,
  PlayCircle,
  Award,
  Sparkles,
  MessageSquare,
  HelpCircle,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Layers,
  Send,
  Loader2,
  FileText,
  RotateCcw,
  Check,
  AlertCircle
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import {
  Course,
  CourseChapter,
  CourseLesson,
  Enrollment,
  Subscription,
  UserRole,
  QuizQuestion,
  Certificate
} from '../../types';
import {
  canAccessCourse,
  canAccessLesson,
  computeCourseProgress,
  isEligibleForCertificate,
  createCertificatePayload
} from '../../services/lms';
import {
  saveEnrollmentToFirestore,
  saveCertificateToFirestore,
  recordAuditLog
} from '../../services/firebase';

interface CoursePlayerProps {
  course: Course;
  initialLessonId?: string;
  userId: string;
  userName: string;
  userRole?: UserRole;
  userEnrollment?: Enrollment | null;
  activeSubscription?: Subscription | null;
  onBackToCatalog: () => void;
  onViewCertificate: (cert: Certificate) => void;
  onOpenCheckout: (course: Course) => void;
  onOpenSubscribe: () => void;
}

export const CoursePlayer: React.FC<CoursePlayerProps> = ({
  course,
  initialLessonId,
  userId,
  userName,
  userRole,
  userEnrollment,
  activeSubscription,
  onBackToCatalog,
  onViewCertificate,
  onOpenCheckout,
  onOpenSubscribe,
}) => {
  // Navigation State
  const [activeLessonId, setActiveLessonId] = useState<string>(() => {
    if (initialLessonId) return initialLessonId;
    if (userEnrollment?.lastLessonId) return userEnrollment.lastLessonId;
    return course.chapters[0]?.lessons[0]?.id || '';
  });

  const [activeTab, setActiveTab] = useState<'content' | 'quiz' | 'tutor'>('content');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Enrollment & Progress State
  const [completedLessons, setCompletedLessons] = useState<string[]>(
    userEnrollment?.completedLessons || []
  );
  const [quizScores, setQuizScores] = useState<Record<string, number>>(
    userEnrollment?.quizScores || {}
  );
  const [progressPercent, setProgressPercent] = useState<number>(
    userEnrollment?.progressPercent || 0
  );

  // Quiz State
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);

  // AI Tutor State
  const [tutorMessages, setTutorMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: `Hello ${userName || 'Scholar'}! I am Unovia AI, your personal Master Tutor for this lesson. Ask me any question about the concepts, code examples, or exam preparations!`,
    },
  ]);
  const [tutorInput, setTutorInput] = useState('');
  const [isTutorLoading, setIsTutorLoading] = useState(false);
  const [isTtsPlaying, setIsTtsPlaying] = useState(false);
  const [isListening, setIsListening] = useState(false);

  // Certificate celebration state
  const [showCelebration, setShowCelebration] = useState(false);
  const [generatedCertificate, setGeneratedCertificate] = useState<Certificate | null>(null);

  // Flattened Lessons
  const allLessons = React.useMemo(() => {
    const list: { chapter: CourseChapter; lesson: CourseLesson; index: number }[] = [];
    let idx = 0;
    course.chapters.forEach((chap) => {
      chap.lessons.forEach((lesson) => {
        list.push({ chapter: chap, lesson, index: idx++ });
      });
    });
    return list;
  }, [course]);

  const currentItem = allLessons.find((l) => l.lesson.id === activeLessonId) || allLessons[0];
  const currentChapter = currentItem?.chapter;
  const currentLesson = currentItem?.lesson;
  const currentIndex = currentItem?.index ?? 0;

  // Check lesson access
  const lessonAccess = currentLesson
    ? canAccessLesson({
        course,
        lesson: currentLesson,
        userId,
        userRole,
        enrollments: userEnrollment ? [userEnrollment] : [],
        activeSubscription,
      })
    : { canView: false, isPreview: false, message: 'Lesson not found' };

  // Reset quiz when active lesson changes
  useEffect(() => {
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setQuizScore(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeLessonId]);

  // Handle Mark Lesson Complete & Advance
  const handleCompleteLesson = async () => {
    if (!currentLesson) return;

    const newCompleted = Array.from(new Set([...completedLessons, currentLesson.id]));
    setCompletedLessons(newCompleted);

    const newProgress = computeCourseProgress(course, newCompleted);
    setProgressPercent(newProgress);

    // Check if next lesson exists
    const nextItem = allLessons[currentIndex + 1];
    const nextLessonId = nextItem ? nextItem.lesson.id : currentLesson.id;

    // Save enrollment update to Firestore
    const updatedEnrollment: Enrollment = {
      id: userEnrollment?.id || `enr-${userId}-${course.id}`,
      courseId: course.id,
      userId,
      courseTitle: course.title,
      enrolledAt: userEnrollment?.enrolledAt || Date.now(),
      status: 'ACTIVE',
      accessType: userEnrollment?.accessType || 'FREE',
      progressPercent: newProgress,
      lastLessonId: nextLessonId,
      completedLessons: newCompleted,
      quizScores,
      completedAt: newProgress === 100 ? Date.now() : userEnrollment?.completedAt,
      updatedAt: Date.now(),
    };

    await saveEnrollmentToFirestore(updatedEnrollment);

    // Check Certificate Eligibility
    const certCheck = isEligibleForCertificate(course, newCompleted, quizScores);
    if (certCheck.eligible && !generatedCertificate) {
      const cert = createCertificatePayload({
        userId,
        userName: userName || 'Scholar',
        course,
        averageGrade: certCheck.averageQuizScore >= 90 ? 'A+ (Distinction)' : 'Merit',
      });

      await saveCertificateToFirestore(cert);
      await recordAuditLog({
        actorId: userId,
        actorEmail: userName,
        action: 'CERTIFICATE_GENERATED',
        resourceType: 'CERTIFICATE',
        resourceId: cert.id,
        details: JSON.stringify({ courseId: course.id, certificateNumber: cert.certificateNumber }),
      });

      setGeneratedCertificate(cert);
      setShowCelebration(true);
    } else if (nextItem) {
      setActiveLessonId(nextItem.lesson.id);
    }
  };

  // Submit Lesson Quiz
  const handleQuizSubmit = async () => {
    if (!currentLesson?.quiz || currentLesson.quiz.length === 0) return;

    let correctCount = 0;
    currentLesson.quiz.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctIndex) {
        correctCount++;
      }
    });

    const score = Math.round((correctCount / currentLesson.quiz.length) * 100);
    setQuizScore(score);
    setQuizSubmitted(true);

    const updatedQuizScores = { ...quizScores, [currentLesson.id]: score };
    setQuizScores(updatedQuizScores);

    // Automatically mark lesson as completed if scored >= 60%
    if (score >= 60) {
      const newCompleted = Array.from(new Set([...completedLessons, currentLesson.id]));
      setCompletedLessons(newCompleted);
      const newProgress = computeCourseProgress(course, newCompleted);
      setProgressPercent(newProgress);

      const updatedEnrollment: Enrollment = {
        id: userEnrollment?.id || `enr-${userId}-${course.id}`,
        courseId: course.id,
        userId,
        courseTitle: course.title,
        enrolledAt: userEnrollment?.enrolledAt || Date.now(),
        status: 'ACTIVE',
        accessType: userEnrollment?.accessType || 'FREE',
        progressPercent: newProgress,
        lastLessonId: currentLesson.id,
        completedLessons: newCompleted,
        quizScores: updatedQuizScores,
        completedAt: newProgress === 100 ? Date.now() : userEnrollment?.completedAt,
        updatedAt: Date.now(),
      };
      await saveEnrollmentToFirestore(updatedEnrollment);
    }
  };

  // Ask AI Course Tutor
  const handleSendTutorMessage = async (overridePrompt?: string) => {
    const query = overridePrompt || tutorInput;
    if (!query.trim() || isTutorLoading || !currentLesson) return;

    const userMsg = { role: 'user' as const, text: query };
    setTutorMessages((prev) => [...prev, userMsg]);
    setTutorInput('');
    setIsTutorLoading(true);

    try {
      const res = await fetch('/api/lms/course-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseTitle: course.title,
          chapterTitle: currentChapter?.title,
          lessonTitle: currentLesson.title,
          lessonContent: currentLesson.contentMarkdown,
          question: query,
          language: course.language || 'en-IN',
          teachingLevel: 'Undergraduate',
        }),
      });

      if (!res.ok) throw new Error('AI Tutor server error');
      const data = await res.json();
      setTutorMessages((prev) => [
        ...prev,
        { role: 'assistant', text: data.answer || 'I could not process this request right now.' },
      ]);
    } catch (err) {
      setTutorMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'I apologize, but I had trouble reaching the AI tutor service. Please check your network connection and try again.',
        },
      ]);
    } finally {
      setIsTutorLoading(false);
    }
  };

  // Voice speech output for AI tutor
  const handleSpeakTutor = (text: string) => {
    if ('speechSynthesis' in window) {
      if (isTtsPlaying) {
        window.speechSynthesis.cancel();
        setIsTtsPlaying(false);
        return;
      }
      const clean = text.replace(/[*#`_\[\]]/g, '');
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.rate = 1.0;
      utterance.onend = () => setIsTtsPlaying(false);
      utterance.onerror = () => setIsTtsPlaying(false);
      setIsTtsPlaying(true);
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#030712] text-slate-100 overflow-hidden">
      {/* Top Classroom Navigation Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#0b0f19] border-b border-gray-800 shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToCatalog}
            className="p-2 rounded-xl bg-[#030712] hover:bg-gray-800 border border-gray-800 text-gray-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-400">
              {course.category}
            </span>
            <h1 className="font-heading font-bold text-xs sm:text-sm text-slate-100 truncate max-w-[200px] sm:max-w-md">
              {course.title}
            </h1>
          </div>
        </div>

        {/* Course Progress Strip & Certificate Button */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-[10px] font-semibold text-gray-400">
              Overall Progress: <strong className="text-emerald-400">{progressPercent}%</strong>
            </span>
            <div className="w-32 h-1.5 bg-gray-800 rounded-full overflow-hidden mt-0.5">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {generatedCertificate && (
            <button
              onClick={() => onViewCertificate(generatedCertificate)}
              className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500/30 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md"
            >
              <Award className="w-4 h-4" />
              <span>View Certificate</span>
            </button>
          )}

          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 rounded-xl bg-[#030712] hover:bg-gray-800 border border-gray-800 text-gray-300 transition-colors"
            title="Toggle Curriculum Outline"
          >
            <Layers className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Workspace Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Curriculum Navigator */}
        <AnimatePresence initial={false}>
          {isSidebarOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="w-80 bg-[#070b14] border-r border-gray-800 flex flex-col shrink-0 overflow-hidden"
            >
              <div className="p-3.5 border-b border-gray-800/80 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200">Course Syllabus</span>
                <span className="text-[11px] text-gray-400">
                  {completedLessons.length} / {allLessons.length} Complete
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-2 space-y-3">
                {course.chapters.map((chap, cIdx) => (
                  <div key={chap.id} className="space-y-1">
                    <div className="px-2 py-1 text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                      <span className="text-indigo-400">Ch {cIdx + 1}:</span>
                      <span className="truncate">{chap.title}</span>
                    </div>

                    <div className="space-y-1">
                      {chap.lessons.map((lesson, lIdx) => {
                        const isActive = lesson.id === activeLessonId;
                        const isDone = completedLessons.includes(lesson.id);
                        const isPreview = lesson.access === 'PREVIEW';
                        const isAccessible =
                          lessonAccess.canView ||
                          canAccessLesson({
                            course,
                            lesson,
                            userId,
                            userRole,
                            enrollments: userEnrollment ? [userEnrollment] : [],
                            activeSubscription,
                          }).canView;

                        return (
                          <button
                            key={lesson.id}
                            onClick={() => {
                              if (isAccessible) {
                                setActiveLessonId(lesson.id);
                              } else {
                                if (course.courseType === 'PAID') onOpenCheckout(course);
                                else if (course.courseType === 'SUBSCRIPTION_REQUIRED')
                                  onOpenSubscribe();
                              }
                            }}
                            className={`w-full p-2.5 rounded-xl flex items-center justify-between text-left text-xs transition-colors ${
                              isActive
                                ? 'bg-indigo-600 text-white font-semibold shadow-md'
                                : isDone
                                ? 'bg-emerald-950/20 text-emerald-300 hover:bg-emerald-950/30'
                                : isAccessible
                                ? 'bg-[#0b0f19] text-gray-300 hover:bg-gray-800'
                                : 'bg-[#0b0f19]/40 text-gray-600 hover:bg-[#0b0f19]'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {isDone ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              ) : isAccessible ? (
                                <PlayCircle
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    isActive ? 'text-white' : 'text-indigo-400'
                                  }`}
                                />
                              ) : (
                                <Lock className="w-3.5 h-3.5 text-gray-600 shrink-0" />
                              )}
                              <span className="truncate">
                                {cIdx + 1}.{lIdx + 1} {lesson.title}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              {isPreview && !isDone && (
                                <span className="text-[8px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                                  Preview
                                </span>
                              )}
                              <span className="text-[10px] opacity-70">
                                {lesson.estimatedMinutes}m
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Center/Right Main Lesson Workspace */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Lesson Mode Tab Bar */}
          <div className="flex items-center justify-between px-4 py-2 bg-[#080d1a] border-b border-gray-800 shrink-0">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('content')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  activeTab === 'content'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-[#030712] text-gray-400 hover:text-gray-200 border border-gray-800'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Lecture Notes</span>
              </button>

              {currentLesson?.quiz && currentLesson.quiz.length > 0 && (
                <button
                  onClick={() => setActiveTab('quiz')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                    activeTab === 'quiz'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-[#030712] text-gray-400 hover:text-gray-200 border border-gray-800'
                  }`}
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>
                    Practice Quiz ({currentLesson.quiz.length} Qs)
                    {quizScores[currentLesson.id] !== undefined && (
                      <span className="ml-1 text-emerald-300">
                        [{quizScores[currentLesson.id]}%]
                      </span>
                    )}
                  </span>
                </button>
              )}

              <button
                onClick={() => setActiveTab('tutor')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  activeTab === 'tutor'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-[#030712] text-indigo-400 hover:text-indigo-300 border border-indigo-900/50'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>Ask AI Tutor</span>
              </button>
            </div>

            {/* Quick Next/Prev buttons */}
            <div className="flex items-center gap-1.5">
              <button
                disabled={currentIndex === 0}
                onClick={() => setActiveLessonId(allLessons[currentIndex - 1].lesson.id)}
                className="p-1.5 rounded-lg bg-[#030712] hover:bg-gray-800 disabled:opacity-30 border border-gray-800 text-gray-300 transition-colors"
                title="Previous Lesson"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={currentIndex === allLessons.length - 1}
                onClick={() => setActiveLessonId(allLessons[currentIndex + 1].lesson.id)}
                className="p-1.5 rounded-lg bg-[#030712] hover:bg-gray-800 disabled:opacity-30 border border-gray-800 text-gray-300 transition-colors"
                title="Next Lesson"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Tab 1: Lecture Notes & Content */}
          {activeTab === 'content' && (
            <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6">
              {!lessonAccess.canView ? (
                <div className="p-8 max-w-md mx-auto text-center rounded-2xl bg-[#0b0f19] border border-gray-800 space-y-4">
                  <div className="w-12 h-12 rounded-full bg-indigo-950/80 border border-indigo-800 flex items-center justify-center text-indigo-400 mx-auto">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-slate-100">Enrollment Required</h3>
                  <p className="text-xs text-gray-400">{lessonAccess.message}</p>
                  <button
                    onClick={() => {
                      if (course.courseType === 'PAID') onOpenCheckout(course);
                      else onOpenSubscribe();
                    }}
                    className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors shadow-lg shadow-indigo-600/30"
                  >
                    Unlock Full Course
                  </button>
                </div>
              ) : (
                <div className="max-w-3xl mx-auto space-y-6">
                  {/* Lesson Header */}
                  <div className="space-y-1.5 pb-4 border-b border-gray-800">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-indigo-400">
                        {currentChapter?.title}
                      </span>
                      {lessonAccess.isPreview && (
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          Free Preview
                        </span>
                      )}
                    </div>
                    <h2 className="text-xl sm:text-2xl font-heading font-black text-slate-100">
                      {currentLesson?.title}
                    </h2>
                  </div>

                  {/* Video / Interactive Media Block */}
                  {currentLesson?.videoUrl && (
                    <div className="rounded-2xl bg-black border border-gray-800 overflow-hidden relative aspect-video flex items-center justify-center">
                      <div className="text-center space-y-2">
                        <PlayCircle className="w-12 h-12 text-indigo-400 mx-auto opacity-80" />
                        <p className="text-xs text-gray-400">
                          Interactive Video Lecture Stream ({currentLesson.estimatedMinutes} min)
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Formatted Markdown Content */}
                  <div className="prose prose-invert prose-indigo max-w-none text-xs sm:text-sm leading-relaxed text-gray-300 space-y-4">
                    <ReactMarkdown>{currentLesson?.contentMarkdown || ''}</ReactMarkdown>
                  </div>

                  {/* Complete & Advance Action Banner */}
                  <div className="p-4 rounded-2xl bg-[#0b0f19] border border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3 mt-8">
                    <div className="flex items-center gap-2">
                      {completedLessons.includes(currentLesson?.id || '') ? (
                        <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                          <CheckCircle2 className="w-4 h-4" /> Lesson Completed
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">
                          Ready to proceed to the next lecture?
                        </span>
                      )}
                    </div>

                    <button
                      onClick={handleCompleteLesson}
                      className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2"
                    >
                      <Check className="w-4 h-4" />
                      <span>Mark Complete & Next Lesson</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Interactive Quiz */}
          {activeTab === 'quiz' && currentLesson?.quiz && (
            <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6">
              <div className="max-w-2xl mx-auto space-y-6">
                <div className="space-y-1 pb-4 border-b border-gray-800">
                  <h3 className="font-heading font-bold text-base text-slate-100">
                    {currentLesson.title} - Knowledge Assessment
                  </h3>
                  <p className="text-xs text-gray-400">
                    Test your understanding to unlock the lesson certificate badge.
                  </p>
                </div>

                <div className="space-y-6">
                  {currentLesson.quiz.map((q: QuizQuestion, qIdx: number) => {
                    const isSelected = selectedAnswers[qIdx] !== undefined;
                    return (
                      <div
                        key={q.id || qIdx}
                        className="p-4 rounded-2xl bg-[#0b0f19] border border-gray-800 space-y-3 text-xs"
                      >
                        <h4 className="font-semibold text-slate-100 text-xs">
                          {qIdx + 1}. {q.question}
                        </h4>

                        <div className="space-y-2">
                          {q.options.map((opt: string, optIdx: number) => {
                            const chosen = selectedAnswers[qIdx] === optIdx;
                            const isCorrect = q.correctIndex === optIdx;

                            let optStyle =
                              'bg-[#030712] border-gray-800 text-gray-300 hover:border-indigo-500';
                            if (quizSubmitted) {
                              if (isCorrect) {
                                optStyle =
                                  'bg-emerald-950/40 border-emerald-500 text-emerald-200 font-bold';
                              } else if (chosen && !isCorrect) {
                                optStyle = 'bg-rose-950/40 border-rose-500 text-rose-200 font-bold';
                              }
                            } else if (chosen) {
                              optStyle = 'bg-indigo-950/40 border-indigo-500 text-indigo-200 font-bold';
                            }

                            return (
                              <button
                                key={optIdx}
                                disabled={quizSubmitted}
                                onClick={() =>
                                  setSelectedAnswers({ ...selectedAnswers, [qIdx]: optIdx })
                                }
                                className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-colors ${optStyle}`}
                              >
                                <span>{opt}</span>
                                {quizSubmitted && isCorrect && (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {quizSubmitted && q.explanation && (
                          <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800 text-[11px] text-gray-300 leading-relaxed">
                            <strong className="text-indigo-400">Explanation: </strong>
                            {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Quiz Result & Submit */}
                <div className="p-4 rounded-2xl bg-[#0b0f19] border border-gray-800 flex items-center justify-between gap-3">
                  <div>
                    {quizScore !== null && (
                      <div className="text-xs">
                        Score:{' '}
                        <strong
                          className={quizScore >= 60 ? 'text-emerald-400' : 'text-rose-400'}
                        >
                          {quizScore}%
                        </strong>{' '}
                        {quizScore >= 60 ? '(Passed!)' : '(Needs Review)'}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    {quizSubmitted ? (
                      <button
                        onClick={() => {
                          setQuizSubmitted(false);
                          setSelectedAnswers({});
                          setQuizScore(null);
                        }}
                        className="px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Retake Quiz</span>
                      </button>
                    ) : (
                      <button
                        onClick={handleQuizSubmit}
                        disabled={
                          Object.keys(selectedAnswers).length < currentLesson.quiz.length
                        }
                        className="px-6 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold shadow-lg shadow-indigo-600/30"
                      >
                        Submit Assessment
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Ask Unovia AI Tutor */}
          {activeTab === 'tutor' && (
            <div className="flex-1 flex flex-col overflow-hidden bg-[#050914]">
              {/* Tutor Messages Scroll */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                <div className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-800/40 text-xs text-indigo-300 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 shrink-0 text-indigo-400" />
                  <span>
                    AI Tutor is actively grounded in:{' '}
                    <strong className="text-slate-100">{currentLesson?.title}</strong>
                  </span>
                </div>

                {tutorMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex gap-3 text-xs leading-relaxed ${
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {msg.role === 'assistant' && (
                      <div className="w-7 h-7 rounded-lg bg-indigo-900 border border-indigo-700 flex items-center justify-center text-indigo-300 font-bold shrink-0 mt-0.5">
                        <Sparkles className="w-3.5 h-3.5" />
                      </div>
                    )}
                    <div
                      className={`p-3.5 rounded-2xl max-w-xl space-y-2 ${
                        msg.role === 'user'
                          ? 'bg-indigo-600 text-white rounded-tr-none shadow-md shadow-indigo-600/20'
                          : 'bg-[#0b0f19] border border-gray-800 text-slate-200 rounded-tl-none'
                      }`}
                    >
                      <div className="prose prose-invert prose-indigo text-xs">
                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                      </div>

                      {msg.role === 'assistant' && (
                        <button
                          onClick={() => handleSpeakTutor(msg.text)}
                          className="pt-1 text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-semibold"
                        >
                          {isTtsPlaying ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                          <span>{isTtsPlaying ? 'Stop Voice' : 'Read Out Loud'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {isTutorLoading && (
                  <div className="flex items-center gap-2 text-xs text-gray-400 p-2">
                    <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                    <span>Unovia AI Tutor is thinking...</span>
                  </div>
                )}
              </div>

              {/* Quick Prompt Suggestions */}
              <div className="px-4 py-2 bg-[#0b0f19] border-t border-gray-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {[
                  'Explain this lesson simply',
                  'Give me 3 code examples',
                  'What are common exam questions?',
                  'Summarize key takeaways in Hindi',
                ].map((chip, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendTutorMessage(chip)}
                    className="px-2.5 py-1 rounded-lg bg-[#030712] hover:bg-gray-800 border border-gray-800 text-[10px] text-gray-300 hover:text-white whitespace-nowrap transition-colors"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {/* Chat Input Bar */}
              <div className="p-3 bg-[#0b0f19] border-t border-gray-800 flex gap-2">
                <input
                  type="text"
                  value={tutorInput}
                  onChange={(e) => setTutorInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendTutorMessage()}
                  placeholder="Ask any question about this lesson..."
                  className="flex-1 bg-[#030712] border border-gray-800 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-gray-500 focus:outline-none focus:border-indigo-500"
                />
                <button
                  onClick={() => handleSendTutorMessage()}
                  disabled={isTutorLoading || !tutorInput.trim()}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold transition-colors flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Ask</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Course Completion Celebration Modal */}
      <AnimatePresence>
        {showCelebration && generatedCertificate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md bg-[#0b0f19] border border-amber-500/40 rounded-2xl p-6 text-center shadow-2xl space-y-4"
            >
              <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-500/50 flex items-center justify-center text-amber-400 mx-auto animate-bounce">
                <Award className="w-8 h-8" />
              </div>

              <div className="space-y-1">
                <h3 className="text-xl font-heading font-black text-amber-300">
                  Congratulations, Scholar!
                </h3>
                <p className="text-xs text-gray-300">
                  You have successfully completed 100% of <strong className="text-slate-100">{course.title}</strong>!
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#030712] border border-gray-800 text-xs text-left space-y-1 font-mono">
                <div className="text-gray-400">Cert #: <span className="text-slate-100">{generatedCertificate.certificateNumber}</span></div>
                <div className="text-gray-400">Verif Code: <span className="text-amber-400">{generatedCertificate.verificationCode}</span></div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowCelebration(false)}
                  className="flex-1 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold transition-colors"
                >
                  Continue Exploring
                </button>
                <button
                  onClick={() => {
                    setShowCelebration(false);
                    onViewCertificate(generatedCertificate);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-gray-950 text-xs font-bold transition-colors shadow-lg shadow-amber-500/20"
                >
                  View Certificate
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
