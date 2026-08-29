/**
 * Unovia AI Academy Pro - Student Dashboard & Learning Hub
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Award,
  CreditCard,
  CheckCircle2,
  Clock,
  PlayCircle,
  ExternalLink,
  Zap,
  Sparkles,
  Search,
  Download,
  ShieldCheck,
  Tag,
  ArrowRight
} from 'lucide-react';
import { Course, Enrollment, Certificate, Order, Subscription } from '../../types';

interface StudentDashboardProps {
  courses: Course[];
  enrollments: Enrollment[];
  certificates: Certificate[];
  orders: Order[];
  subscription: Subscription | null;
  userName: string;
  onContinueCourse: (course: Course, lessonId?: string) => void;
  onViewCertificate: (cert: Certificate) => void;
  onOpenVerifier: (code: string) => void;
  onOpenSubscribe: () => void;
  onBrowseCatalog: () => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  courses,
  enrollments,
  certificates,
  orders,
  subscription,
  userName,
  onContinueCourse,
  onViewCertificate,
  onOpenVerifier,
  onOpenSubscribe,
  onBrowseCatalog,
}) => {
  const [activeTab, setActiveTab] = useState<'my_courses' | 'certificates' | 'orders' | 'subscription'>('my_courses');

  // Enrolled courses enriched with course data
  const enrolledCourses = enrollments.map((enr) => {
    const course = courses.find((c) => c.id === enr.courseId) || {
      id: enr.courseId,
      title: enr.courseTitle,
      description: 'Course details synced from your active enrollment.',
      thumbnail: '',
      category: 'AI & Engineering',
      level: 'Beginner',
      instructorId: 'faculty',
      instructorName: 'Unovia Faculty',
      price: 0,
      courseType: enr.accessType,
      status: 'PUBLISHED',
      published: true,
      estimatedDuration: '4 Hours',
      chapters: [],
      createdAt: enr.enrolledAt,
      updatedAt: enr.updatedAt,
    };
    return { ...enr, course };
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-950/80 via-[#0a0f20] to-[#040814] border border-indigo-900/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-bold tracking-wider text-indigo-400">
              Personal Learning Portal
            </span>
            {subscription && subscription.status === 'ACTIVE' && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold">
                {subscription.planName} Member
              </span>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-heading font-black text-slate-100">
            Welcome back, {userName || 'Scholar'}
          </h2>
          <p className="text-xs text-gray-300">
            Track your course progress, download accredited certificates, and manage orders.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-center px-4 py-2 rounded-xl bg-[#030712] border border-gray-800">
            <span className="text-lg font-heading font-bold text-indigo-400">{enrollments.length}</span>
            <span className="block text-[10px] text-gray-400">Enrolled</span>
          </div>
          <div className="text-center px-4 py-2 rounded-xl bg-[#030712] border border-gray-800">
            <span className="text-lg font-heading font-bold text-amber-400">{certificates.length}</span>
            <span className="block text-[10px] text-gray-400">Certificates</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-800 pb-3 overflow-x-auto no-scrollbar">
        {[
          { id: 'my_courses', label: `My Courses (${enrolledCourses.length})`, icon: BookOpen },
          { id: 'certificates', label: `Certificates (${certificates.length})`, icon: Award },
          { id: 'orders', label: `Billing & Orders (${orders.length})`, icon: CreditCard },
          { id: 'subscription', label: 'Subscription Plan', icon: Zap },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'bg-[#0b0f19] text-gray-400 hover:text-gray-200 border border-gray-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: My Courses */}
      {activeTab === 'my_courses' && (
        <div>
          {enrolledCourses.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-[#0b0f19] border border-gray-800 space-y-3">
              <BookOpen className="w-12 h-12 text-gray-600 mx-auto" />
              <h3 className="text-sm font-bold text-slate-200">No active course enrollments yet</h3>
              <p className="text-xs text-gray-400 max-w-sm mx-auto">
                Explore our commercial courses and master prompt engineering, multimodal AI, and agents.
              </p>
              <button
                onClick={onBrowseCatalog}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors shadow-md"
              >
                Browse Course Catalog
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {enrolledCourses.map((enr) => (
                <div
                  key={enr.id}
                  className="rounded-2xl bg-[#0b0f19] border border-gray-800 overflow-hidden flex flex-col justify-between hover:border-indigo-500/40 transition-all"
                >
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800">
                        {enr.course.category}
                      </span>
                      {enr.progressPercent === 100 ? (
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Completed
                        </span>
                      ) : (
                        <span className="text-[10px] text-gray-400">
                          {enr.completedLessons.length} lessons finished
                        </span>
                      )}
                    </div>

                    <h4 className="font-heading font-bold text-sm text-slate-100 line-clamp-2">
                      {enr.course.title}
                    </h4>

                    {/* Progress Bar */}
                    <div className="space-y-1 pt-1">
                      <div className="flex justify-between text-[11px] font-semibold text-gray-400">
                        <span>Progress</span>
                        <span className="text-indigo-400 font-bold">{enr.progressPercent}%</span>
                      </div>
                      <div className="w-full h-2 bg-gray-900 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all"
                          style={{ width: `${enr.progressPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-2 border-t border-gray-800/60 flex items-center justify-between">
                    <span className="text-[11px] text-gray-500">
                      Instructor: {enr.course.instructorName}
                    </span>
                    <button
                      onClick={() => onContinueCourse(enr.course as Course, enr.lastLessonId)}
                      className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      <span>{enr.progressPercent === 100 ? 'Review Course' : 'Continue'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Certificates */}
      {activeTab === 'certificates' && (
        <div>
          {certificates.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-[#0b0f19] border border-gray-800 space-y-3">
              <Award className="w-12 h-12 text-gray-600 mx-auto" />
              <h3 className="text-sm font-bold text-slate-200">No Certificates Earned Yet</h3>
              <p className="text-xs text-gray-400 max-w-sm mx-auto">
                Complete all course lectures and pass lesson quizzes to unlock your verified graduation credentials.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="p-5 rounded-2xl bg-gradient-to-b from-[#0b1022] to-[#060914] border border-amber-500/30 space-y-4 hover:border-amber-500/60 transition-all shadow-xl"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2 text-amber-400">
                      <Award className="w-5 h-5" />
                      <span className="text-xs font-bold uppercase tracking-wider">
                        Verified Credential
                      </span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20 font-bold">
                      {cert.grade || 'Distinction'}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-heading font-bold text-sm text-slate-100 line-clamp-1">
                      {cert.courseTitle}
                    </h4>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Awarded to <strong className="text-slate-200">{cert.userName}</strong> on {cert.completionDate}
                    </p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#030712] border border-gray-800 text-[11px] font-mono flex items-center justify-between">
                    <span className="text-gray-400">Code: <strong className="text-amber-400">{cert.verificationCode}</strong></span>
                    <button
                      onClick={() => onOpenVerifier(cert.verificationCode)}
                      className="text-indigo-400 hover:text-indigo-300 underline font-sans text-xs"
                    >
                      Verify
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => onViewCertificate(cert)}
                      className="flex-1 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-gray-950 text-xs font-bold transition-colors shadow-md"
                    >
                      View & Print Certificate
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Orders & Invoices */}
      {activeTab === 'orders' && (
        <div className="p-4 sm:p-6 rounded-2xl bg-[#0b0f19] border border-gray-800 space-y-4">
          <h3 className="font-heading font-bold text-sm text-slate-100">
            Payment & Transaction History
          </h3>

          {orders.length === 0 ? (
            <p className="text-xs text-gray-500 py-4 text-center">No transactions on record.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-800 text-gray-400">
                    <th className="pb-3 font-semibold">Order ID</th>
                    <th className="pb-3 font-semibold">Item / Course</th>
                    <th className="pb-3 font-semibold">Amount</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/60">
                  {orders.map((ord) => (
                    <tr key={ord.id} className="text-gray-300">
                      <td className="py-3 font-mono text-[11px] text-indigo-400">{ord.id}</td>
                      <td className="py-3 font-medium text-slate-200">{ord.courseTitle}</td>
                      <td className="py-3 font-bold text-slate-100">₹{ord.amount}</td>
                      <td className="py-3">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            ord.status === 'PAID'
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                              : 'bg-amber-950 text-amber-300 border border-amber-800'
                          }`}
                        >
                          {ord.status}
                        </span>
                      </td>
                      <td className="py-3 text-[11px] text-gray-500">
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Subscriptions */}
      {activeTab === 'subscription' && (
        <div className="p-6 rounded-2xl bg-[#0b0f19] border border-gray-800 max-w-2xl space-y-5">
          <h3 className="font-heading font-bold text-sm text-slate-100">
            Academy Pro Subscription Status
          </h3>

          {subscription && subscription.status === 'ACTIVE' ? (
            <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-950/60 to-[#0c1226] border border-indigo-800/60 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                  Active Subscription: {subscription.planName}
                </span>
                <span className="text-xs font-bold text-slate-100">₹{subscription.amount} / {subscription.billingPeriod.toLowerCase()}</span>
              </div>
              <p className="text-xs text-gray-300">
                You have unrestricted access to all Academy Pro Masterclasses, AI Tutor Voice sessions, and Certificate accreditations.
              </p>
              <div className="text-[11px] text-gray-400">
                Current period valid until: <strong className="text-slate-200">{new Date(subscription.currentPeriodEnd).toLocaleDateString()}</strong>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-[#030712] border border-gray-800 space-y-3">
              <p className="text-xs text-gray-400">
                You are currently on the <strong className="text-slate-200">Free Student Tier</strong>. Upgrade to Academy Pro to unlock unlimited masterclasses, voice mentor mode, and interactive quizzes.
              </p>
              <button
                onClick={onOpenSubscribe}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 text-gray-950 text-xs font-bold transition-all shadow-md flex items-center gap-2"
              >
                <Zap className="w-4 h-4" />
                <span>Upgrade to Academy Pro (₹499/mo)</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
