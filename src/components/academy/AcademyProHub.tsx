/**
 * Unovia AI Academy Pro - Commercial LMS Master Hub
 * Integrates Catalog, Player, Student Dashboard, Instructor Studio, and Public Registry
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Award,
  GraduationCap,
  Sparkles,
  ShieldCheck,
  Zap,
  Plus,
  Search,
  CheckCircle2,
  Lock,
  Layers,
  Users,
  BarChart3,
  CreditCard
} from 'lucide-react';
import { Course, Enrollment, Certificate, Order, Subscription, UserRole } from '../../types';
import { CourseCatalog } from './CourseCatalog';
import { CourseDetailModal } from './CourseDetailModal';
import { CoursePlayer } from './CoursePlayer';
import { StudentDashboard } from './StudentDashboard';
import { CheckoutModal } from './CheckoutModal';
import { CertificateModal } from './CertificateModal';
import { CertificateVerifierModal } from './CertificateVerifierModal';
import { InstructorCourseEditorModal } from './InstructorCourseEditorModal';
import {
  subscribeToCourses,
  subscribeToUserEnrollments,
  subscribeToUserCertificates,
  subscribeToUserOrders,
  subscribeToUserSubscription,
  subscribeToAuditLogs,
  saveSubscriptionToFirestore
} from '../../services/firebase';

interface AcademyProHubProps {
  userId?: string | null;
  userName?: string;
  userEmail?: string;
  userRole?: UserRole;
}

export const AcademyProHub: React.FC<AcademyProHubProps> = ({
  userId = 'scholar-default',
  userName = 'Scholar',
  userEmail = 'scholar@unovia.ai',
  userRole = 'student',
}) => {
  // Navigation Tabs
  const [hubTab, setHubTab] = useState<'catalog' | 'my_learning' | 'instructor' | 'admin_lms'>('catalog');

  // Real-time Firestore State
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);

  // Active Player / Modal States
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [playingLessonId, setPlayingLessonId] = useState<string | undefined>(undefined);
  const [isPlaying, setIsPlaying] = useState(false);

  const [detailCourse, setDetailCourse] = useState<Course | null>(null);
  const [checkoutCourse, setCheckoutCourse] = useState<Course | null>(null);
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
  const [verifierCode, setVerifierCode] = useState<string | null>(null);
  const [editingCourse, setEditingCourse] = useState<Course | null | undefined>(undefined);

  // Subscriptions to Firestore
  useEffect(() => {
    const unsubCourses = subscribeToCourses((updated) => setCourses(updated), true);

    let unsubEnrollments = () => {};
    let unsubCerts = () => {};
    let unsubOrders = () => {};
    let unsubSub = () => {};

    if (userId) {
      unsubEnrollments = subscribeToUserEnrollments(userId, (enrs) => setEnrollments(enrs));
      unsubCerts = subscribeToUserCertificates(userId, (certs) => setCertificates(certs));
      unsubOrders = subscribeToUserOrders(userId, (ords) => setOrders(ords));
      unsubSub = subscribeToUserSubscription(userId, (sub) => setSubscription(sub));
    }

    return () => {
      unsubCourses();
      unsubEnrollments();
      unsubCerts();
      unsubOrders();
      unsubSub();
    };
  }, [userId]);

  // Handle Start / Continue Course
  const handleStartCourse = (course: Course, lessonId?: string) => {
    setActiveCourse(course);
    setPlayingLessonId(lessonId);
    setIsPlaying(true);
  };

  // Handle Subscribe to Academy Pro Pass
  const handleOpenSubscribe = async () => {
    if (!userId) return;
    // Simulate instant Pro Pass activation
    const newSub: Subscription = {
      id: `sub-${Date.now()}-${userId}`,
      userId,
      planId: 'PRO',
      planName: 'Academy Pro Pass',
      amount: 499,
      currency: 'INR',
      billingPeriod: 'MONTHLY',
      status: 'ACTIVE',
      provider: 'SANDBOX_MOCK',
      currentPeriodStart: Date.now(),
      currentPeriodEnd: Date.now() + 30 * 86400000,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    await saveSubscriptionToFirestore(newSub);
    setSubscription(newSub);
    setHubTab('my_learning');
  };

  // If in Course Player Mode, render full-screen interactive classroom
  if (isPlaying && activeCourse) {
    const userEnrollment = enrollments.find(e => e.courseId === activeCourse.id);
    return (
      <CoursePlayer
        course={activeCourse}
        initialLessonId={playingLessonId}
        userId={userId || 'scholar'}
        userName={userName || 'Scholar'}
        userRole={userRole}
        userEnrollment={userEnrollment}
        activeSubscription={subscription}
        onBackToCatalog={() => setIsPlaying(false)}
        onViewCertificate={(cert) => setSelectedCertificate(cert)}
        onOpenCheckout={(c) => setCheckoutCourse(c)}
        onOpenSubscribe={handleOpenSubscribe}
      />
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-[#030712] p-3 sm:p-6 text-slate-100">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-indigo-950/80 border border-indigo-800/60 text-indigo-400 shadow-md">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-heading font-black text-lg sm:text-xl text-slate-100">
                UNOVIA AI ACADEMY PRO
              </h1>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Commercial LMS
              </span>
            </div>
            <p className="text-xs text-gray-400">
              Accredited Masterclasses, Voice Mentors, Interactive Whiteboards & Verified Certifications
            </p>
          </div>
        </div>

        {/* Global Action Chips */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setVerifierCode('')}
            className="px-3 py-1.5 rounded-xl bg-[#0b0f19] hover:bg-gray-800 border border-gray-700 text-gray-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>Verify Certificate</span>
          </button>

          <button
            onClick={() => setEditingCourse(null)}
            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md shadow-indigo-600/20"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Instructor Studio</span>
          </button>
        </div>
      </div>

      {/* Hub Navigation Bar */}
      <div className="flex items-center gap-2 my-4 overflow-x-auto no-scrollbar pb-1">
        {[
          { id: 'catalog', label: 'Explore Masterclasses', icon: BookOpen },
          { id: 'my_learning', label: `My Learning (${enrollments.length})`, icon: GraduationCap },
          { id: 'instructor', label: 'Instructor Portal', icon: Sparkles },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setHubTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                hubTab === tab.id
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

      {/* Tab 1: Course Catalog */}
      {hubTab === 'catalog' && (
        <CourseCatalog
          courses={courses}
          userId={userId}
          userRole={userRole}
          enrollments={enrollments}
          activeSubscription={subscription}
          onSelectCourse={(course) => setDetailCourse(course)}
          onStartCourse={(course) => handleStartCourse(course)}
          onOpenCheckout={(course) => setCheckoutCourse(course)}
          onOpenSubscribe={handleOpenSubscribe}
        />
      )}

      {/* Tab 2: My Learning & Progress */}
      {hubTab === 'my_learning' && (
        <StudentDashboard
          courses={courses}
          enrollments={enrollments}
          certificates={certificates}
          orders={orders}
          subscription={subscription}
          userName={userName}
          onContinueCourse={(course, lessonId) => handleStartCourse(course, lessonId)}
          onViewCertificate={(cert) => setSelectedCertificate(cert)}
          onOpenVerifier={(code) => setVerifierCode(code)}
          onOpenSubscribe={handleOpenSubscribe}
          onBrowseCatalog={() => setHubTab('catalog')}
        />
      )}

      {/* Tab 3: Instructor Portal */}
      {hubTab === 'instructor' && (
        <div className="space-y-5">
          <div className="p-6 rounded-2xl bg-[#0b0f19] border border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-heading font-bold text-base text-slate-100">
                Instructor & Curriculum Management Portal
              </h3>
              <p className="text-xs text-gray-400">
                Author new masterclasses, generate lesson content with Gemini AI, and manage student enrollments.
              </p>
            </div>
            <button
              onClick={() => setEditingCourse(null)}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md shadow-indigo-600/20"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Masterclass</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {courses.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-2xl bg-[#0b0f19] border border-gray-800 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800">
                      {c.category}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        c.published
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : 'bg-gray-800 text-gray-400'
                      }`}
                    >
                      {c.published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <h4 className="font-heading font-bold text-sm text-slate-100 line-clamp-1">
                    {c.title}
                  </h4>
                  <p className="text-xs text-gray-400 line-clamp-2 mt-1">
                    {c.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-800/60">
                  <span className="text-xs font-bold text-indigo-400">
                    {c.courseType === 'FREE' ? 'Free' : `₹${c.price}`}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingCourse(c)}
                      className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold"
                    >
                      Edit Curriculum
                    </button>
                    <button
                      onClick={() => handleStartCourse(c)}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
                    >
                      Preview
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Course Detail Modal */}
      <CourseDetailModal
        course={detailCourse}
        isOpen={Boolean(detailCourse)}
        onClose={() => setDetailCourse(null)}
        userId={userId}
        userRole={userRole}
        enrollments={enrollments}
        activeSubscription={subscription}
        onStartLearning={(course, lessonId) => handleStartCourse(course, lessonId)}
        onOpenCheckout={(course) => setCheckoutCourse(course)}
        onOpenSubscribe={handleOpenSubscribe}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        course={checkoutCourse}
        isOpen={Boolean(checkoutCourse)}
        onClose={() => setCheckoutCourse(null)}
        userId={userId || 'scholar'}
        userEmail={userEmail}
        onSuccess={(ord, enr) => {
          setEnrollments((prev) => [...prev, enr]);
          setOrders((prev) => [ord, ...prev]);
          if (checkoutCourse) {
            handleStartCourse(checkoutCourse);
          }
        }}
      />

      {/* Verified Certificate Modal */}
      <CertificateModal
        certificate={selectedCertificate}
        isOpen={Boolean(selectedCertificate)}
        onClose={() => setSelectedCertificate(null)}
        onOpenVerifier={(code) => setVerifierCode(code)}
      />

      {/* Public Verifier Modal */}
      <CertificateVerifierModal
        initialCode={verifierCode || ''}
        isOpen={verifierCode !== null}
        onClose={() => setVerifierCode(null)}
      />

      {/* Instructor Course Editor Modal */}
      {editingCourse !== undefined && (
        <InstructorCourseEditorModal
          course={editingCourse}
          isOpen={true}
          onClose={() => setEditingCourse(undefined)}
          instructorId={userId || 'instructor'}
          instructorName={userName || 'Unovia Faculty'}
          onCourseSaved={(saved) => {
            setCourses((prev) => {
              const idx = prev.findIndex((c) => c.id === saved.id);
              if (idx >= 0) {
                const next = [...prev];
                next[idx] = saved;
                return next;
              }
              return [saved, ...prev];
            });
          }}
        />
      )}
    </div>
  );
};
