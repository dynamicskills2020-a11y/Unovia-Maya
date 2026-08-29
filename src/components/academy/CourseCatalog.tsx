/**
 * Unovia AI Academy Pro - Commercial Course Catalog
 */

import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Search,
  Filter,
  Sparkles,
  BookOpen,
  Clock,
  Star,
  Lock,
  PlayCircle,
  Award,
  CheckCircle2,
  SlidersHorizontal,
  Zap,
  Globe
} from 'lucide-react';
import { Course, Enrollment, Subscription, UserRole } from '../../types';
import { canAccessCourse } from '../../services/lms';

interface CourseCatalogProps {
  courses: Course[];
  userId?: string | null;
  userRole?: UserRole;
  enrollments?: Enrollment[];
  activeSubscription?: Subscription | null;
  onSelectCourse: (course: Course) => void;
  onStartCourse: (course: Course) => void;
  onOpenCheckout: (course: Course) => void;
  onOpenSubscribe: () => void;
}

export const CourseCatalog: React.FC<CourseCatalogProps> = ({
  courses,
  userId,
  userRole,
  enrollments = [],
  activeSubscription,
  onSelectCourse,
  onStartCourse,
  onOpenCheckout,
  onOpenSubscribe,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedLevel, setSelectedLevel] = useState<string>('ALL');
  const [selectedPriceType, setSelectedPriceType] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'POPULAR' | 'RATING' | 'NEWEST'>('POPULAR');

  const categories = useMemo(() => {
    const set = new Set<string>();
    courses.forEach(c => set.add(c.category));
    return ['ALL', ...Array.from(set)];
  }, [courses]);

  const filteredCourses = useMemo(() => {
    return courses
      .filter((course) => {
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesTitle = course.title.toLowerCase().includes(q);
          const matchesDesc = course.description.toLowerCase().includes(q);
          const matchesInstructor = course.instructorName.toLowerCase().includes(q);
          if (!matchesTitle && !matchesDesc && !matchesInstructor) return false;
        }

        // Category filter
        if (selectedCategory !== 'ALL' && course.category !== selectedCategory) {
          return false;
        }

        // Level filter
        if (selectedLevel !== 'ALL' && course.level !== selectedLevel) {
          return false;
        }

        // Price type filter
        if (selectedPriceType === 'FREE' && course.courseType !== 'FREE') return false;
        if (selectedPriceType === 'PAID' && course.courseType !== 'PAID') return false;
        if (selectedPriceType === 'SUBSCRIPTION' && course.courseType !== 'SUBSCRIPTION_REQUIRED') return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'RATING') return (b.rating || 0) - (a.rating || 0);
        if (sortBy === 'NEWEST') return b.createdAt - a.createdAt;
        return (b.enrolledCount || 0) - (a.enrolledCount || 0);
      });
  }, [courses, searchQuery, selectedCategory, selectedLevel, selectedPriceType, sortBy]);

  return (
    <div className="space-y-6">
      {/* Top Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-950/90 via-slate-900 to-[#0b1022] border border-indigo-800/40 p-5 sm:p-7">
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              Unovia AI Academy Pro Catalog
            </div>
            <h2 className="text-xl sm:text-2xl font-heading font-black text-slate-100">
              Commercial AI Masterclasses & Certifications
            </h2>
            <p className="text-xs text-gray-300 leading-relaxed">
              Step-by-step accredited curricula across Multimodal AI, Voice Systems, Full-Stack Agents, and K-12 STEM.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={onOpenSubscribe}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-gray-950 text-xs font-bold transition-all shadow-lg shadow-amber-500/20 flex items-center gap-2"
            >
              <Zap className="w-4 h-4 fill-gray-950" />
              <span>Get Academy Pro Pass (₹499/mo)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="p-4 rounded-2xl bg-[#0b0f19] border border-gray-800 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search courses, instructors, prompt engineering, agents..."
              className="w-full bg-[#030712] border border-gray-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-100 placeholder-gray-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Level Filter */}
          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="bg-[#030712] border border-gray-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Skill Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          {/* Price Filter */}
          <select
            value={selectedPriceType}
            onChange={(e) => setSelectedPriceType(e.target.value)}
            className="bg-[#030712] border border-gray-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Pricing Models</option>
            <option value="FREE">100% Free</option>
            <option value="PAID">Paid / Lifetime</option>
            <option value="SUBSCRIPTION">Pro Subscription</option>
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-[#030712] border border-gray-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="POPULAR">Most Popular</option>
            <option value="RATING">Highest Rated</option>
            <option value="NEWEST">Newly Added</option>
          </select>
        </div>

        {/* Category Pill Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'bg-[#030712] text-gray-400 hover:text-gray-200 border border-gray-800'
              }`}
            >
              {cat === 'ALL' ? 'All Disciplines' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Course Grid */}
      {filteredCourses.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#0b0f19] border border-gray-800 space-y-2">
          <BookOpen className="w-10 h-10 text-gray-600 mx-auto" />
          <h3 className="text-sm font-bold text-slate-300">No courses match your query</h3>
          <p className="text-xs text-gray-500">
            Try adjusting your search keywords or resetting the category filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCourses.map((course) => {
            const access = canAccessCourse({
              course,
              userId,
              userRole,
              enrollments,
              activeSubscription,
            });

            const userEnrollment = enrollments.find(e => e.courseId === course.id && e.status === 'ACTIVE');
            const totalLessons = course.chapters.reduce((acc, c) => acc + c.lessons.length, 0);

            return (
              <motion.div
                key={course.id}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2 }}
                className="rounded-2xl bg-[#0b0f19] border border-gray-800 overflow-hidden flex flex-col justify-between hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-950/30 transition-all cursor-pointer group"
                onClick={() => onSelectCourse(course)}
              >
                {/* Card Thumbnail */}
                <div>
                  <div className="relative h-44 bg-slate-900 overflow-hidden">
                    {course.thumbnail ? (
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-tr from-indigo-950 via-slate-900 to-indigo-950 flex items-center justify-center">
                        <Sparkles className="w-10 h-10 text-indigo-400 opacity-60" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f19] via-transparent to-transparent opacity-80" />

                    {/* Category & Badge Chips */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-black/70 text-indigo-300 border border-indigo-500/40 backdrop-blur-md">
                        {course.category}
                      </span>
                      {course.courseType === 'FREE' && (
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 backdrop-blur-md">
                          Free
                        </span>
                      )}
                      {course.courseType === 'SUBSCRIPTION_REQUIRED' && (
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-950/80 text-amber-300 border border-amber-500/40 backdrop-blur-md">
                          Pro Pass
                        </span>
                      )}
                    </div>

                    {/* Rating badge */}
                    <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-black/70 text-amber-300 border border-amber-500/40 backdrop-blur-md flex items-center gap-1 text-[10px] font-bold">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      {course.rating || 4.9}
                    </div>

                    {/* Progress overlay if enrolled */}
                    {userEnrollment && (
                      <div className="absolute bottom-2 left-3 right-3">
                        <div className="flex justify-between text-[10px] text-gray-200 font-bold mb-1">
                          <span>Progress</span>
                          <span>{userEnrollment.progressPercent}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full"
                            style={{ width: `${userEnrollment.progressPercent}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Content */}
                  <div className="p-4 space-y-2.5">
                    <h3 className="font-heading font-bold text-sm text-slate-100 line-clamp-2 group-hover:text-indigo-300 transition-colors">
                      {course.title}
                    </h3>
                    <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>

                    <div className="flex items-center gap-3 text-[11px] text-gray-500 pt-1">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {course.estimatedDuration}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5" />
                        {totalLessons} Lessons
                      </span>
                      <span>•</span>
                      <span>{course.level}</span>
                    </div>
                  </div>
                </div>

                {/* Card Footer with Pricing & Direct CTA */}
                <div className="px-4 pb-4 pt-3 border-t border-gray-800/60 flex items-center justify-between">
                  <div>
                    {course.courseType === 'FREE' ? (
                      <span className="text-xs font-bold text-emerald-400 uppercase">Free</span>
                    ) : course.courseType === 'SUBSCRIPTION_REQUIRED' ? (
                      <div>
                        <span className="text-[10px] text-gray-500 block">Academy Pro</span>
                        <span className="text-xs font-bold text-amber-300">₹499 / mo</span>
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-indigo-400">₹{course.price}</span>
                          {course.originalPrice && (
                            <span className="text-[11px] text-gray-500 line-through">₹{course.originalPrice}</span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div onClick={(e) => e.stopPropagation()}>
                    {access.hasAccess ? (
                      <button
                        onClick={() => onStartCourse(course)}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md shadow-emerald-600/20"
                      >
                        <PlayCircle className="w-3.5 h-3.5" />
                        <span>{userEnrollment ? 'Continue' : 'Start'}</span>
                      </button>
                    ) : course.courseType === 'FREE' ? (
                      <button
                        onClick={() => onStartCourse(course)}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md shadow-emerald-600/20"
                      >
                        <PlayCircle className="w-3.5 h-3.5" />
                        <span>Enroll Free</span>
                      </button>
                    ) : course.courseType === 'SUBSCRIPTION_REQUIRED' ? (
                      <button
                        onClick={onOpenSubscribe}
                        className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-gray-950 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md shadow-amber-500/20"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>Pro Pass</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => onOpenCheckout(course)}
                        className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md shadow-indigo-600/20"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Buy Course</span>
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};
