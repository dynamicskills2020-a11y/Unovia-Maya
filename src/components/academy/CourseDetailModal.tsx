/**
 * Unovia AI Academy Pro - Course Detail & Syllabus Modal
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  BookOpen,
  Clock,
  Award,
  Globe,
  CheckCircle2,
  Lock,
  PlayCircle,
  Sparkles,
  User,
  Layers,
  ChevronDown,
  ChevronUp,
  Star,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { Course, CourseLesson, Enrollment, Subscription, UserRole } from '../../types';
import { canAccessCourse, canAccessLesson } from '../../services/lms';

interface CourseDetailModalProps {
  course: Course | null;
  isOpen: boolean;
  onClose: () => void;
  userId?: string | null;
  userRole?: UserRole;
  enrollments?: Enrollment[];
  activeSubscription?: Subscription | null;
  onStartLearning: (course: Course, lessonId?: string) => void;
  onOpenCheckout: (course: Course) => void;
  onOpenSubscribe: () => void;
}

export const CourseDetailModal: React.FC<CourseDetailModalProps> = ({
  course,
  isOpen,
  onClose,
  userId,
  userRole,
  enrollments = [],
  activeSubscription,
  onStartLearning,
  onOpenCheckout,
  onOpenSubscribe,
}) => {
  const [expandedChapterId, setExpandedChapterId] = useState<string | null>(null);

  if (!isOpen || !course) return null;

  const access = canAccessCourse({
    course,
    userId,
    userRole,
    enrollments,
    activeSubscription,
  });

  const existingEnrollment = enrollments.find(e => e.courseId === course.id && e.status === 'ACTIVE');

  const totalLessons = course.chapters.reduce((acc, chap) => acc + chap.lessons.length, 0);

  const toggleChapter = (chapId: string) => {
    setExpandedChapterId(expandedChapterId === chapId ? null : chapId);
  };

  const handleLessonAction = (lesson: CourseLesson) => {
    const lessonAccess = canAccessLesson({
      course,
      lesson,
      userId,
      userRole,
      enrollments,
      activeSubscription,
    });

    if (lessonAccess.canView) {
      onStartLearning(course, lesson.id);
      onClose();
    } else {
      if (course.courseType === 'PAID') {
        onOpenCheckout(course);
      } else if (course.courseType === 'SUBSCRIPTION_REQUIRED') {
        onOpenSubscribe();
      }
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          className="relative w-full max-w-3xl bg-[#0b0f19] border border-gray-800 rounded-2xl shadow-2xl overflow-hidden my-4 max-h-[90vh] flex flex-col"
        >
          {/* Top Bar with Thumbnail Banner */}
          <div className="relative h-44 sm:h-52 bg-slate-900 overflow-hidden shrink-0">
            {course.thumbnail ? (
              <img
                src={course.thumbnail}
                alt={course.title}
                className="w-full h-full object-cover opacity-60"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 flex items-center justify-center opacity-80">
                <Sparkles className="w-16 h-16 text-indigo-400 opacity-40" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f19] via-[#0b0f19]/60 to-transparent" />

            <button
              onClick={onClose}
              className="absolute top-3 right-3 p-2 rounded-xl bg-black/60 hover:bg-black/80 text-gray-300 hover:text-white backdrop-blur-md transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-600/90 text-white shadow-md">
                    {course.category}
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-gray-900/80 text-gray-300 border border-gray-700">
                    {course.level}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    {course.rating || 4.9} ({course.ratingCount || 120})
                  </span>
                </div>

                <h2 className="text-lg sm:text-2xl font-heading font-black text-slate-100 line-clamp-2">
                  {course.title}
                </h2>
              </div>
            </div>
          </div>

          {/* Scrollable Content */}
          <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 text-xs">
            {/* Meta strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 rounded-xl bg-[#030712] border border-gray-800">
              <div className="flex items-center gap-2 text-gray-300">
                <Clock className="w-4 h-4 text-indigo-400 shrink-0" />
                <div>
                  <span className="block text-[10px] text-gray-500">Duration</span>
                  <span className="font-semibold">{course.estimatedDuration}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-gray-300">
                <Layers className="w-4 h-4 text-indigo-400 shrink-0" />
                <div>
                  <span className="block text-[10px] text-gray-500">Curriculum</span>
                  <span className="font-semibold">{course.chapters.length} Ch • {totalLessons} Lessons</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-gray-300">
                <Globe className="w-4 h-4 text-indigo-400 shrink-0" />
                <div>
                  <span className="block text-[10px] text-gray-500">Language</span>
                  <span className="font-semibold">{course.language === 'en-IN' ? 'English (India)' : course.language}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-gray-300">
                <Award className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <span className="block text-[10px] text-gray-500">Credential</span>
                  <span className="font-semibold text-amber-300">Verified Certificate</span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 className="font-heading font-bold text-slate-100 text-sm mb-1.5">
                About this Masterclass
              </h3>
              <p className="text-gray-300 leading-relaxed text-xs">
                {course.description}
              </p>
            </div>

            {/* What you'll learn */}
            {course.learningObjectives && course.learningObjectives.length > 0 && (
              <div className="p-4 rounded-xl bg-indigo-950/20 border border-indigo-900/40">
                <h3 className="font-heading font-bold text-indigo-300 text-xs uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  What You'll Master
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {course.learningObjectives.map((obj, i) => (
                    <div key={i} className="flex items-start gap-2 text-gray-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Curriculum Accordion */}
            <div>
              <h3 className="font-heading font-bold text-slate-100 text-sm mb-2.5 flex items-center justify-between">
                <span>Curriculum & Lessons</span>
                <span className="text-xs text-gray-400 font-normal">
                  {totalLessons} interactive lectures & quizzes
                </span>
              </h3>

              <div className="space-y-2">
                {course.chapters.map((chap, idx) => {
                  const isExpanded = expandedChapterId === chap.id || idx === 0;
                  return (
                    <div
                      key={chap.id}
                      className="rounded-xl bg-[#030712] border border-gray-800 overflow-hidden"
                    >
                      <button
                        onClick={() => toggleChapter(chap.id)}
                        className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-gray-900/40 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-indigo-400">
                            Chapter {idx + 1}:
                          </span>
                          <span className="font-semibold text-slate-200 text-xs">
                            {chap.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[11px] text-gray-500">
                            {chap.lessons.length} lessons
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-gray-400" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-gray-400" />
                          )}
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="px-4 pb-3 pt-1 border-t border-gray-800/60 space-y-1.5">
                          {chap.lessons.map((lesson, lIdx) => {
                            const isCompleted = existingEnrollment?.completedLessons.includes(lesson.id);
                            const isPreview = lesson.access === 'PREVIEW';
                            const isLocked = !access.hasAccess && !isPreview;

                            return (
                              <div
                                key={lesson.id}
                                onClick={() => handleLessonAction(lesson)}
                                className={`p-2.5 rounded-lg flex items-center justify-between cursor-pointer transition-colors ${
                                  isLocked
                                    ? 'bg-gray-900/30 text-gray-500 hover:bg-gray-900/50'
                                    : 'bg-gray-900/60 text-gray-300 hover:bg-indigo-950/40 hover:text-indigo-200'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  {isCompleted ? (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                  ) : isLocked ? (
                                    <Lock className="w-3.5 h-3.5 text-gray-600 shrink-0" />
                                  ) : (
                                    <PlayCircle className="w-4 h-4 text-indigo-400 shrink-0" />
                                  )}
                                  <span className="font-medium truncate text-xs">
                                    {idx + 1}.{lIdx + 1} {lesson.title}
                                  </span>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  {isPreview && (
                                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                                      Free Preview
                                    </span>
                                  )}
                                  <span className="text-[10px] text-gray-500">
                                    {lesson.estimatedMinutes}m
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Instructor Card */}
            <div className="p-3.5 rounded-xl bg-[#030712] border border-gray-800 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-950 border border-indigo-800 flex items-center justify-center text-indigo-400 font-bold">
                <User className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-[10px] text-gray-400 uppercase font-bold">Course Instructor</span>
                <span className="text-xs font-bold text-slate-100">{course.instructorName}</span>
                <p className="text-[11px] text-gray-400">Unovia AI Academy Senior Faculty & GenAI Researcher</p>
              </div>
            </div>
          </div>

          {/* Fixed Footer CTA Banner */}
          <div className="p-4 bg-[#030712] border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
            <div>
              {course.courseType === 'FREE' ? (
                <div className="text-emerald-400 font-bold text-sm">
                  100% Free Masterclass
                </div>
              ) : course.courseType === 'SUBSCRIPTION_REQUIRED' ? (
                <div>
                  <span className="text-[10px] text-gray-400 block">Subscription Unlocked</span>
                  <span className="text-sm font-bold text-indigo-300">Included in Academy Pro (₹499/mo)</span>
                </div>
              ) : (
                <div>
                  <span className="text-[10px] text-gray-400 block">One-Time Enrollment</span>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-indigo-400">₹{course.price}</span>
                    {course.originalPrice && (
                      <span className="text-xs text-gray-500 line-through">₹{course.originalPrice}</span>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              {access.hasAccess ? (
                <button
                  onClick={() => {
                    onStartLearning(course, existingEnrollment?.lastLessonId);
                    onClose();
                  }}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2"
                >
                  <PlayCircle className="w-4 h-4" />
                  <span>
                    {existingEnrollment ? `Continue Learning (${existingEnrollment.progressPercent}%)` : 'Start Learning Now'}
                  </span>
                </button>
              ) : course.courseType === 'FREE' ? (
                <button
                  onClick={() => {
                    onStartLearning(course);
                    onClose();
                  }}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2"
                >
                  <PlayCircle className="w-4 h-4" />
                  <span>Enroll for Free</span>
                </button>
              ) : course.courseType === 'SUBSCRIPTION_REQUIRED' ? (
                <button
                  onClick={() => {
                    onOpenSubscribe();
                    onClose();
                  }}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 text-white text-xs font-bold transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4 text-amber-300" />
                  <span>Unlock with Academy Pro</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    onOpenCheckout(course);
                    onClose();
                  }}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  <span>Enroll Now for ₹{course.price}</span>
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
