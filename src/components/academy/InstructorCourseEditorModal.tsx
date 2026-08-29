/**
 * Unovia AI Academy Pro - Instructor Course Builder & AI Curriculum Generator
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Plus,
  Trash2,
  Sparkles,
  BookOpen,
  Save,
  CheckCircle2,
  HelpCircle,
  Clock,
  Layers,
  Globe,
  Loader2,
  DollarSign
} from 'lucide-react';
import { Course, CourseChapter, CourseLesson, QuizQuestion, CourseType, PlanTier } from '../../types';
import { saveCourseToFirestore, recordAuditLog } from '../../services/firebase';

interface InstructorCourseEditorModalProps {
  course?: Course | null;
  isOpen: boolean;
  onClose: () => void;
  instructorId: string;
  instructorName: string;
  onCourseSaved: (savedCourse: Course) => void;
}

export const InstructorCourseEditorModal: React.FC<InstructorCourseEditorModalProps> = ({
  course,
  isOpen,
  onClose,
  instructorId,
  instructorName,
  onCourseSaved,
}) => {
  const [title, setTitle] = useState(course?.title || '');
  const [description, setDescription] = useState(course?.description || '');
  const [thumbnail, setThumbnail] = useState(course?.thumbnail || '');
  const [category, setCategory] = useState(course?.category || 'AI & Prompt Engineering');
  const [level, setLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels'>(course?.level || 'Beginner');
  const [language, setLanguage] = useState(course?.language || 'en-IN');
  const [courseType, setCourseType] = useState<CourseType>(course?.courseType || 'PAID');
  const [price, setPrice] = useState<number>(course?.price || 1499);
  const [originalPrice, setOriginalPrice] = useState<number>(course?.originalPrice || 2999);
  const [estimatedDuration, setEstimatedDuration] = useState(course?.estimatedDuration || '4 Hours');

  const [chapters, setChapters] = useState<CourseChapter[]>(
    course?.chapters || [
      {
        id: `chap-${Date.now()}-1`,
        title: 'Module 1: Foundations & Architecture',
        order: 1,
        lessons: [
          {
            id: `les-${Date.now()}-1`,
            title: 'Lesson 1.1: Core Concepts & Setup',
            contentMarkdown: '## Introduction to the Course\n\nWelcome to this comprehensive masterclass.',
            access: 'PREVIEW',
            durationMinutes: 15,
            order: 1,
            quiz: [
              {
                id: 'q1',
                question: 'What is the primary objective of this module?',
                options: ['Foundation setup', 'Advanced scaling', 'Database migration', 'None'],
                correctIndex: 0,
                explanation: 'This introductory lesson establishes core architectural foundations.',
              },
            ],
          },
        ],
      },
    ]
  );

  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  // Add Chapter
  const handleAddChapter = () => {
    const chapId = `chap-${Date.now()}-${chapters.length + 1}`;
    const newChap: CourseChapter = {
      id: chapId,
      title: `Module ${chapters.length + 1}: New Curriculum Topic`,
      order: chapters.length + 1,
      lessons: [
        {
          id: `les-${Date.now()}-1`,
          chapterId: chapId,
          title: `Lesson ${chapters.length + 1}.1: Key Principles`,
          description: 'Core concepts and key foundational notes.',
          contentMarkdown: '### Lesson Overview\n\nWrite or generate your lesson contents here.',
          access: 'MEMBER_ONLY',
          durationMinutes: 20,
          order: 1,
          contentType: 'article',
        },
      ],
    };
    setChapters([...chapters, newChap]);
  };

  // Add Lesson
  const handleAddLesson = (chapterIndex: number) => {
    const updated = [...chapters];
    const targetChap = updated[chapterIndex];
    const newLesson: CourseLesson = {
      id: `les-${Date.now()}-${targetChap.lessons.length + 1}`,
      chapterId: targetChap.id,
      title: `Lesson ${chapterIndex + 1}.${targetChap.lessons.length + 1}: Deep Dive`,
      description: 'Comprehensive practical guide and examples.',
      contentMarkdown: '### Lesson Content\n\nProvide rich educational notes and step-by-step examples.',
      access: 'MEMBER_ONLY',
      durationMinutes: 15,
      order: targetChap.lessons.length + 1,
      contentType: 'article',
    };
    targetChap.lessons.push(newLesson);
    setChapters(updated);
  };

  // AI Content Generator helper
  const handleAiGenerateLesson = async (chapterIdx: number, lessonIdx: number) => {
    const lesson = chapters[chapterIdx].lessons[lessonIdx];
    setIsAiGenerating(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Generate a comprehensive, high-quality, formatted markdown lesson for a commercial course titled "${title || 'AI Masterclass'}".
Chapter: "${chapters[chapterIdx].title}"
Lesson Topic: "${lesson.title}".
Include:
1. Executive Summary & Concept Definitions
2. Key Architectural Principles
3. Step-by-Step Practical Implementation with code snippets (if applicable)
4. Common Pitfalls & Best Practices
5. Key Takeaways Summary.
Format with clean Markdown headers, bullet points, and callout quotes.`,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const generatedContent = data.response;
        const updated = [...chapters];
        updated[chapterIdx].lessons[lessonIdx].contentMarkdown = generatedContent;
        setChapters(updated);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsAiGenerating(false);
    }
  };

  // Save Course
  const handleSave = async (publishImmediately = false) => {
    if (!title.trim()) return;
    setIsSaving(true);

    const courseId = course?.id || `course-${Date.now()}`;
    const payload: Course = {
      id: courseId,
      title: title.trim(),
      description: description.trim() || 'Comprehensive Masterclass by Unovia Academy.',
      thumbnail: thumbnail.trim() || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
      category,
      level,
      language,
      instructorId,
      instructorName,
      price: courseType === 'FREE' ? 0 : price,
      originalPrice: courseType === 'FREE' ? 0 : originalPrice,
      currency: 'INR',
      courseType,
      requiredPlan: courseType === 'SUBSCRIPTION_REQUIRED' ? 'PRO' : undefined,
      status: publishImmediately ? 'PUBLISHED' : (course?.status || 'DRAFT'),
      published: publishImmediately ? true : (course?.published ?? false),
      estimatedDuration,
      chapters,
      learningObjectives: [
        'Master core engineering fundamentals and best practices',
        'Build real-world production-grade implementations',
        'Earn accredited verified graduation certificate',
      ],
      prerequisites: ['Basic familiarity with technology', 'Modern web browser'],
      enrolledCount: course?.enrolledCount || 0,
      rating: course?.rating || 5.0,
      ratingCount: course?.ratingCount || 1,
      createdAt: course?.createdAt || Date.now(),
      updatedAt: Date.now(),
    };

    try {
      await saveCourseToFirestore(payload);
      await recordAuditLog({
        actorId: instructorId,
        actorEmail: instructorName,
        action: course ? 'COURSE_UPDATED' : 'COURSE_CREATED',
        resourceType: 'COURSE',
        resourceId: courseId,
        details: JSON.stringify({ title: payload.title, status: payload.status, price: payload.price }),
      });

      onCourseSaved(payload);
      onClose();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          className="w-full max-w-4xl bg-[#0b0f19] border border-gray-800 rounded-2xl shadow-2xl overflow-hidden my-4 max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 bg-[#030712] border-b border-gray-800 shrink-0">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-indigo-950/70 border border-indigo-800/60 text-indigo-400">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-sm text-slate-100">
                  {course ? 'Edit Course Curriculum' : 'Create New Academy Course'}
                </h3>
                <p className="text-[11px] text-gray-400">
                  Instructor Studio: {instructorName}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form Body */}
          <div className="p-5 overflow-y-auto space-y-6 flex-1 text-xs">
            {/* Basic Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-gray-300 mb-1">Course Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Masterclass: Multimodal Voice AI Architecture"
                  className="w-full bg-[#030712] border border-gray-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-gray-300 mb-1">Description & Overview</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Comprehensive description of the skills, technologies, and outcomes covered..."
                  className="w-full bg-[#030712] border border-gray-800 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Discipline / Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full bg-[#030712] border border-gray-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="AI & Prompt Engineering">AI & Prompt Engineering</option>
                  <option value="Voice & Speech Systems">Voice & Speech Systems</option>
                  <option value="Full-Stack Agent Dev">Full-Stack Agent Dev</option>
                  <option value="CBSE STEM Masterclass">CBSE STEM Masterclass</option>
                  <option value="Business AI">Business AI</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Target Skill Level</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value as any)}
                  className="w-full bg-[#030712] border border-gray-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Pricing Model</label>
                <select
                  value={courseType}
                  onChange={(e) => setCourseType(e.target.value as any)}
                  className="w-full bg-[#030712] border border-gray-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="FREE">100% Free</option>
                  <option value="PAID">Paid (One-Time Lifetime Access)</option>
                  <option value="SUBSCRIPTION_REQUIRED">Academy Pro Subscription Pass</option>
                </select>
              </div>

              {courseType === 'PAID' && (
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-gray-300 mb-1">Sale Price (₹)</label>
                    <input
                      type="number"
                      value={price}
                      onChange={(e) => setPrice(Number(e.target.value))}
                      className="w-full bg-[#030712] border border-gray-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-gray-300 mb-1">Original Price (₹)</label>
                    <input
                      type="number"
                      value={originalPrice}
                      onChange={(e) => setOriginalPrice(Number(e.target.value))}
                      className="w-full bg-[#030712] border border-gray-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Curriculum Builder */}
            <div className="space-y-4 pt-4 border-t border-gray-800">
              <div className="flex items-center justify-between">
                <h4 className="font-heading font-bold text-slate-100 text-sm flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-400" />
                  Curriculum Modules & Lessons ({chapters.length} Modules)
                </h4>
                <button
                  onClick={handleAddChapter}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Module</span>
                </button>
              </div>

              <div className="space-y-4">
                {chapters.map((chap, cIdx) => (
                  <div key={chap.id} className="p-4 rounded-xl bg-[#030712] border border-gray-800 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <input
                        type="text"
                        value={chap.title}
                        onChange={(e) => {
                          const updated = [...chapters];
                          updated[cIdx].title = e.target.value;
                          setChapters(updated);
                        }}
                        className="flex-1 bg-transparent border-b border-gray-700 py-1 text-xs font-bold text-indigo-300 focus:outline-none focus:border-indigo-500"
                      />
                      <button
                        onClick={() => handleAddLesson(cIdx)}
                        className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Lesson</span>
                      </button>
                    </div>

                    {/* Lessons list */}
                    <div className="space-y-3 pl-2">
                      {chap.lessons.map((lesson, lIdx) => (
                        <div key={lesson.id} className="p-3 rounded-lg bg-[#0b0f19] border border-gray-800/80 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <input
                              type="text"
                              value={lesson.title}
                              onChange={(e) => {
                                const updated = [...chapters];
                                updated[cIdx].lessons[lIdx].title = e.target.value;
                                setChapters(updated);
                              }}
                              className="flex-1 bg-transparent border-b border-gray-800 text-xs font-semibold text-slate-200 focus:outline-none focus:border-indigo-500"
                            />
                            <button
                              onClick={() => handleAiGenerateLesson(cIdx, lIdx)}
                              disabled={isAiGenerating}
                              className="px-2.5 py-1 rounded-lg bg-indigo-950 border border-indigo-800 text-indigo-300 hover:bg-indigo-900 text-[10px] font-semibold flex items-center gap-1 transition-colors"
                            >
                              <Sparkles className="w-3 h-3" />
                              <span>AI Generate Notes</span>
                            </button>
                          </div>

                          <textarea
                            rows={3}
                            value={lesson.contentMarkdown}
                            onChange={(e) => {
                              const updated = [...chapters];
                              updated[cIdx].lessons[lIdx].contentMarkdown = e.target.value;
                              setChapters(updated);
                            }}
                            placeholder="Markdown lesson material..."
                            className="w-full bg-[#030712] border border-gray-800 rounded-lg p-2 text-[11px] text-gray-300 font-mono focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="p-4 bg-[#030712] border-t border-gray-800 flex items-center justify-between shrink-0">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-semibold transition-colors"
            >
              Cancel
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleSave(false)}
                disabled={isSaving}
                className="px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold transition-colors"
              >
                Save as Draft
              </button>
              <button
                onClick={() => handleSave(true)}
                disabled={isSaving || !title.trim()}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold transition-all shadow-lg shadow-indigo-600/20 flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isSaving ? 'Saving...' : 'Publish Course'}</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
