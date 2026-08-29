/**
 * Unovia AI - Firebase Initialization & Firestore / Auth Services
 */

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  getDocs,
  onSnapshot,
  getDocFromServer,
  serverTimestamp,
  Timestamp,
  Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  Conversation,
  ChatMessage,
  ResponseSettings,
  MemoryItem,
  Course,
  Enrollment,
  Order,
  Subscription,
  Certificate,
  Coupon,
  CourseReview,
  AuditLog,
  UserRole,
} from '../types';
import { COMMERCIAL_COURSES } from '../data/mockData';

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// CRITICAL: Specify databaseId from config
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Error Handling Definition from Firebase Skill
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Connection Validation on Boot
export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore is offline or unreachable. Using offline-first cache.');
    }
    return false;
  }
}

// Run connection test
testConnection();

// Authentication Helpers
export async function signInWithGoogle(): Promise<User | null> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error('Error during Google sign-in:', error);
    throw error;
  }
}

export async function logOut(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Error signing out:', error);
    throw error;
  }
}

// Firestore Conversations Persistence Service
export async function saveConversationToFirestore(
  conversation: Conversation,
  userId: string
): Promise<void> {
  const docPath = `conversations/${conversation.id}`;
  try {
    const docRef = doc(db, 'conversations', conversation.id);
    const existingSnap = await getDoc(docRef);

    if (existingSnap.exists()) {
      await updateDoc(docRef, {
        title: conversation.title || 'Untitled Chat',
        mode: conversation.mode || 'assistant',
        language: conversation.language || 'en-IN',
        messages: conversation.messages || [],
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        id: conversation.id,
        userId: userId,
        title: conversation.title || 'New Conversation',
        mode: conversation.mode || 'assistant',
        language: conversation.language || 'en-IN',
        messages: conversation.messages || [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function deleteConversationFromFirestore(
  conversationId: string
): Promise<void> {
  const docPath = `conversations/${conversationId}`;
  try {
    await deleteDoc(doc(db, 'conversations', conversationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export function subscribeToUserConversations(
  userId: string,
  onUpdate: (conversations: Conversation[]) => void
): Unsubscribe {
  const collectionPath = 'conversations';
  const q = query(
    collection(db, collectionPath),
    where('userId', '==', userId)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const convList: Conversation[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        convList.push({
          id: data.id || doc.id,
          userId: data.userId,
          title: data.title || 'Untitled Conversation',
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now(),
          updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toMillis() : Date.now(),
          messages: data.messages || [],
          mode: data.mode || 'assistant',
          language: data.language || 'en-IN',
        });
      });
      // Sort by updatedAt descending
      convList.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      onUpdate(convList);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, collectionPath);
    }
  );
}

// User Profile & Settings Persistence
export async function saveUserSettingsToFirestore(
  userId: string,
  settings: ResponseSettings,
  user?: User | null
): Promise<void> {
  const docPath = `users/${userId}`;
  try {
    const docRef = doc(db, 'users', userId);
    const existing = await getDoc(docRef);

    if (existing.exists()) {
      await updateDoc(docRef, {
        responseLength: settings.responseLength,
        teachingLevel: settings.teachingLevel,
        tone: settings.tone,
        autoRead: settings.autoRead ?? false,
        speechSpeed: settings.speechSpeed ?? 1.0,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        id: userId,
        userId: userId,
        email: user?.email || '',
        displayName: user?.displayName || 'Unovia Explorer',
        photoURL: user?.photoURL || '',
        role: (user?.email?.includes('@unovia.ai') || user?.email?.includes('admin')) ? 'admin' : 'student',
        responseLength: settings.responseLength,
        teachingLevel: settings.teachingLevel,
        tone: settings.tone,
        preferredLanguage: 'en-IN',
        autoRead: settings.autoRead ?? false,
        speechSpeed: settings.speechSpeed ?? 1.0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

// -------------------------------------------------------------
// 1. LMS COURSES SYNC
// -------------------------------------------------------------

export function subscribeToCourses(
  onUpdate: (courses: Course[]) => void,
  includeUnpublished: boolean = false
): Unsubscribe {
  const collectionPath = 'courses';
  const q = includeUnpublished
    ? query(collection(db, collectionPath))
    : query(collection(db, collectionPath), where('published', '==', true));

  return onSnapshot(
    q,
    (snapshot) => {
      const courses: Course[] = [];
      snapshot.forEach((doc) => {
        const d = doc.data();
        courses.push({
          id: d.id || doc.id,
          title: d.title || 'Untitled Course',
          description: d.description || '',
          thumbnail: d.thumbnail || '',
          category: d.category || 'AI & Prompt Engineering',
          language: d.language || 'en-IN',
          level: d.level || 'Beginner',
          instructorId: d.instructorId || 'instructor-default',
          instructorName: d.instructorName || 'Unovia Faculty',
          price: d.price ?? 0,
          originalPrice: d.originalPrice,
          currency: d.currency || 'INR',
          courseType: d.courseType || 'FREE',
          requiredPlan: d.requiredPlan,
          status: d.status || 'PUBLISHED',
          published: d.published ?? true,
          estimatedDuration: d.estimatedDuration || '4 Hours',
          chapters: d.chapters || [],
          learningObjectives: d.learningObjectives || [],
          prerequisites: d.prerequisites || [],
          enrolledCount: d.enrolledCount ?? 0,
          rating: d.rating ?? 4.9,
          ratingCount: d.ratingCount ?? 1,
          createdAt: d.createdAt instanceof Timestamp ? d.createdAt.toMillis() : (d.createdAt || Date.now()),
          updatedAt: d.updatedAt instanceof Timestamp ? d.updatedAt.toMillis() : (d.updatedAt || Date.now()),
        });
      });

      // If Firestore is empty (e.g. freshly bootstrapped), provide initial commercial catalog
      if (courses.length === 0) {
        onUpdate(COMMERCIAL_COURSES);
      } else {
        // Merge any mock default courses not yet uploaded for a complete rich experience
        const merged = [...courses];
        COMMERCIAL_COURSES.forEach(mc => {
          if (!merged.some(c => c.id === mc.id)) {
            merged.push(mc);
          }
        });
        onUpdate(merged);
      }
    },
    (error) => {
      console.warn('Firestore courses subscription fallback to local cache:', error);
      onUpdate(COMMERCIAL_COURSES);
    }
  );
}

export async function saveCourseToFirestore(course: Course): Promise<void> {
  const docPath = `courses/${course.id}`;
  try {
    const docRef = doc(db, 'courses', course.id);
    const existing = await getDoc(docRef);

    const payload = {
      ...course,
      updatedAt: serverTimestamp(),
    };

    if (existing.exists()) {
      await updateDoc(docRef, payload);
    } else {
      await setDoc(docRef, {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function deleteCourseFromFirestore(courseId: string): Promise<void> {
  const docPath = `courses/${courseId}`;
  try {
    await deleteDoc(doc(db, 'courses', courseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

// -------------------------------------------------------------
// 2. ENROLLMENTS & PROGRESS SYNC
// -------------------------------------------------------------

export function subscribeToUserEnrollments(
  userId: string,
  onUpdate: (enrollments: Enrollment[]) => void
): Unsubscribe {
  const collectionPath = 'enrollments';
  const q = query(
    collection(db, collectionPath),
    where('userId', '==', userId)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list: Enrollment[] = [];
      snapshot.forEach((doc) => {
        const d = doc.data();
        list.push({
          id: d.id || doc.id,
          courseId: d.courseId,
          userId: d.userId,
          courseTitle: d.courseTitle || 'Enrolled Course',
          enrolledAt: d.enrolledAt instanceof Timestamp ? d.enrolledAt.toMillis() : (d.enrolledAt || Date.now()),
          status: d.status || 'ACTIVE',
          accessType: d.accessType || 'FREE',
          expiresAt: d.expiresAt instanceof Timestamp ? d.expiresAt.toMillis() : d.expiresAt,
          paymentId: d.paymentId,
          progressPercent: d.progressPercent ?? 0,
          lastLessonId: d.lastLessonId,
          completedLessons: d.completedLessons || [],
          quizScores: d.quizScores || {},
          completedAt: d.completedAt instanceof Timestamp ? d.completedAt.toMillis() : d.completedAt,
          updatedAt: d.updatedAt instanceof Timestamp ? d.updatedAt.toMillis() : (d.updatedAt || Date.now()),
        });
      });
      onUpdate(list);
    },
    (error) => {
      console.warn('Enrollment snapshot warning:', error);
      onUpdate([]);
    }
  );
}

export async function saveEnrollmentToFirestore(enrollment: Enrollment): Promise<void> {
  const docPath = `enrollments/${enrollment.id}`;
  try {
    const docRef = doc(db, 'enrollments', enrollment.id);
    const existing = await getDoc(docRef);

    if (existing.exists()) {
      await updateDoc(docRef, {
        progressPercent: enrollment.progressPercent,
        lastLessonId: enrollment.lastLessonId,
        completedLessons: enrollment.completedLessons,
        quizScores: enrollment.quizScores,
        completedAt: enrollment.completedAt || null,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        ...enrollment,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

// -------------------------------------------------------------
// 3. ORDERS & TRANSACTIONS
// -------------------------------------------------------------

export function subscribeToUserOrders(
  userId: string,
  onUpdate: (orders: Order[]) => void
): Unsubscribe {
  const collectionPath = 'orders';
  const q = query(
    collection(db, collectionPath),
    where('userId', '==', userId)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const orders: Order[] = [];
      snapshot.forEach((doc) => {
        const d = doc.data();
        orders.push({
          id: d.id || doc.id,
          userId: d.userId,
          userEmail: d.userEmail,
          courseId: d.courseId,
          courseTitle: d.courseTitle,
          amount: d.amount,
          originalAmount: d.originalAmount,
          discountAmount: d.discountAmount || 0,
          couponCode: d.couponCode,
          currency: d.currency || 'INR',
          status: d.status || 'PENDING',
          provider: d.provider || 'SANDBOX_MOCK',
          providerOrderId: d.providerOrderId,
          providerPaymentId: d.providerPaymentId,
          createdAt: d.createdAt instanceof Timestamp ? d.createdAt.toMillis() : (d.createdAt || Date.now()),
          updatedAt: d.updatedAt instanceof Timestamp ? d.updatedAt.toMillis() : (d.updatedAt || Date.now()),
        });
      });
      orders.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      onUpdate(orders);
    },
    (error) => {
      console.warn('Orders snapshot warning:', error);
      onUpdate([]);
    }
  );
}

export function subscribeToAllOrders(
  onUpdate: (orders: Order[]) => void
): Unsubscribe {
  const collectionPath = 'orders';
  return onSnapshot(
    collection(db, collectionPath),
    (snapshot) => {
      const orders: Order[] = [];
      snapshot.forEach((doc) => {
        const d = doc.data();
        orders.push({
          id: d.id || doc.id,
          userId: d.userId,
          userEmail: d.userEmail,
          courseId: d.courseId,
          courseTitle: d.courseTitle,
          amount: d.amount,
          originalAmount: d.originalAmount,
          discountAmount: d.discountAmount || 0,
          couponCode: d.couponCode,
          currency: d.currency || 'INR',
          status: d.status || 'PENDING',
          provider: d.provider || 'SANDBOX_MOCK',
          providerOrderId: d.providerOrderId,
          providerPaymentId: d.providerPaymentId,
          createdAt: d.createdAt instanceof Timestamp ? d.createdAt.toMillis() : (d.createdAt || Date.now()),
          updatedAt: d.updatedAt instanceof Timestamp ? d.updatedAt.toMillis() : (d.updatedAt || Date.now()),
        });
      });
      orders.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      onUpdate(orders);
    },
    (error) => {
      console.warn('Admin orders error:', error);
      onUpdate([]);
    }
  );
}

export async function saveOrderToFirestore(order: Order): Promise<void> {
  const docPath = `orders/${order.id}`;
  try {
    const docRef = doc(db, 'orders', order.id);
    await setDoc(docRef, {
      ...order,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

// -------------------------------------------------------------
// 4. SUBSCRIPTIONS SYNC
// -------------------------------------------------------------

export function subscribeToUserSubscription(
  userId: string,
  onUpdate: (sub: Subscription | null) => void
): Unsubscribe {
  const collectionPath = 'subscriptions';
  const q = query(
    collection(db, collectionPath),
    where('userId', '==', userId),
    where('status', '==', 'ACTIVE')
  );

  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onUpdate(null);
        return;
      }
      const firstDoc = snapshot.docs[0].data();
      const sub: Subscription = {
        id: firstDoc.id || snapshot.docs[0].id,
        userId: firstDoc.userId,
        planId: firstDoc.planId || 'PRO',
        planName: firstDoc.planName || 'Academy Pro',
        amount: firstDoc.amount || 499,
        currency: firstDoc.currency || 'INR',
        billingPeriod: firstDoc.billingPeriod || 'MONTHLY',
        status: firstDoc.status || 'ACTIVE',
        provider: firstDoc.provider || 'SANDBOX_MOCK',
        providerSubscriptionId: firstDoc.providerSubscriptionId,
        currentPeriodStart: firstDoc.currentPeriodStart instanceof Timestamp ? firstDoc.currentPeriodStart.toMillis() : Date.now(),
        currentPeriodEnd: firstDoc.currentPeriodEnd instanceof Timestamp ? firstDoc.currentPeriodEnd.toMillis() : Date.now() + 30 * 86400000,
        createdAt: firstDoc.createdAt instanceof Timestamp ? firstDoc.createdAt.toMillis() : Date.now(),
        updatedAt: firstDoc.updatedAt instanceof Timestamp ? firstDoc.updatedAt.toMillis() : Date.now(),
      };
      onUpdate(sub);
    },
    (error) => {
      console.warn('Subscription snapshot warning:', error);
      onUpdate(null);
    }
  );
}

export async function saveSubscriptionToFirestore(subscription: Subscription): Promise<void> {
  const docPath = `subscriptions/${subscription.id}`;
  try {
    const docRef = doc(db, 'subscriptions', subscription.id);
    await setDoc(docRef, {
      ...subscription,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

// -------------------------------------------------------------
// 5. CERTIFICATES & PUBLIC VERIFICATION
// -------------------------------------------------------------

export function subscribeToUserCertificates(
  userId: string,
  onUpdate: (certs: Certificate[]) => void
): Unsubscribe {
  const collectionPath = 'certificates';
  const q = query(
    collection(db, collectionPath),
    where('userId', '==', userId)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const certs: Certificate[] = [];
      snapshot.forEach((doc) => {
        const d = doc.data();
        certs.push({
          id: d.id || doc.id,
          certificateNumber: d.certificateNumber,
          verificationCode: d.verificationCode,
          userId: d.userId,
          userName: d.userName,
          courseId: d.courseId,
          courseTitle: d.courseTitle,
          instructorName: d.instructorName,
          issuedAt: d.issuedAt instanceof Timestamp ? d.issuedAt.toMillis() : (d.issuedAt || Date.now()),
          completionDate: d.completionDate || '2026',
          grade: d.grade || 'Distinction',
        });
      });
      onUpdate(certs);
    },
    (error) => {
      console.warn('Certificates subscription warning:', error);
      onUpdate([]);
    }
  );
}

export async function saveCertificateToFirestore(cert: Certificate): Promise<void> {
  const docPath = `certificates/${cert.id}`;
  try {
    const docRef = doc(db, 'certificates', cert.id);
    await setDoc(docRef, {
      ...cert,
      issuedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function lookupCertificate(queryCode: string): Promise<Certificate | null> {
  const normalized = queryCode.trim().toUpperCase();
  try {
    const collRef = collection(db, 'certificates');
    const q1 = query(collRef, where('verificationCode', '==', normalized));
    const snap1 = await getDocs(q1);
    if (!snap1.empty) {
      const d = snap1.docs[0].data();
      return {
        id: d.id || snap1.docs[0].id,
        certificateNumber: d.certificateNumber,
        verificationCode: d.verificationCode,
        userId: d.userId,
        userName: d.userName,
        courseId: d.courseId,
        courseTitle: d.courseTitle,
        instructorName: d.instructorName,
        issuedAt: d.issuedAt instanceof Timestamp ? d.issuedAt.toMillis() : Date.now(),
        completionDate: d.completionDate,
        grade: d.grade,
      };
    }

    const q2 = query(collRef, where('certificateNumber', '==', queryCode.trim()));
    const snap2 = await getDocs(q2);
    if (!snap2.empty) {
      const d = snap2.docs[0].data();
      return {
        id: d.id || snap2.docs[0].id,
        certificateNumber: d.certificateNumber,
        verificationCode: d.verificationCode,
        userId: d.userId,
        userName: d.userName,
        courseId: d.courseId,
        courseTitle: d.courseTitle,
        instructorName: d.instructorName,
        issuedAt: d.issuedAt instanceof Timestamp ? d.issuedAt.toMillis() : Date.now(),
        completionDate: d.completionDate,
        grade: d.grade,
      };
    }

    return null;
  } catch (error) {
    console.error('Certificate lookup error:', error);
    return null;
  }
}

// -------------------------------------------------------------
// 6. COUPONS & AUDIT LOGS
// -------------------------------------------------------------

export function subscribeToCoupons(onUpdate: (coupons: Coupon[]) => void): Unsubscribe {
  const collectionPath = 'coupons';
  return onSnapshot(
    collection(db, collectionPath),
    (snapshot) => {
      const coupons: Coupon[] = [];
      snapshot.forEach((doc) => {
        const d = doc.data();
        coupons.push({
          id: d.id || doc.id,
          code: d.code,
          discountType: d.discountType || 'PERCENTAGE',
          discountValue: d.discountValue || 0,
          minPurchase: d.minPurchase,
          maxDiscount: d.maxDiscount,
          maxUses: d.maxUses,
          usedCount: d.usedCount || 0,
          validFrom: d.validFrom || Date.now(),
          validUntil: d.validUntil || Date.now() + 30 * 86400000,
          active: d.active ?? true,
          applicableCourses: d.applicableCourses,
        });
      });
      onUpdate(coupons);
    },
    (error) => {
      console.warn('Coupons listener error:', error);
      onUpdate([]);
    }
  );
}

export async function saveCouponToFirestore(coupon: Coupon): Promise<void> {
  const docPath = `coupons/${coupon.id}`;
  try {
    const docRef = doc(db, 'coupons', coupon.id);
    await setDoc(docRef, coupon);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function recordAuditLog(log: Omit<AuditLog, 'id' | 'timestamp'>): Promise<void> {
  const logId = `audit-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const docPath = `auditLogs/${logId}`;
  try {
    const docRef = doc(db, 'auditLogs', logId);
    await setDoc(docRef, {
      ...log,
      id: logId,
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    console.warn('Audit log write error (non-fatal):', error);
  }
}

export function subscribeToAuditLogs(onUpdate: (logs: AuditLog[]) => void): Unsubscribe {
  const collectionPath = 'auditLogs';
  return onSnapshot(
    collection(db, collectionPath),
    (snapshot) => {
      const logs: AuditLog[] = [];
      snapshot.forEach((doc) => {
        const d = doc.data();
        logs.push({
          id: d.id || doc.id,
          actorId: d.actorId || 'system',
          actorEmail: d.actorEmail,
          action: d.action,
          resourceType: d.resourceType,
          resourceId: d.resourceId,
          details: d.details,
          timestamp: d.timestamp instanceof Timestamp ? d.timestamp.toMillis() : (d.timestamp || Date.now()),
        });
      });
      logs.sort((a, b) => b.timestamp - a.timestamp);
      onUpdate(logs);
    },
    (error) => {
      console.warn('Audit logs listener error:', error);
      onUpdate([]);
    }
  );
}

