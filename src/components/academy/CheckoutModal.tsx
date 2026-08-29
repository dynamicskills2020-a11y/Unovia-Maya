/**
 * Unovia AI Academy Pro - Commercial Checkout & Payment Modal
 * Integrates Sandbox / Razorpay / Stripe flows with coupon discounts and instant access provisioning
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CreditCard,
  CheckCircle2,
  X,
  Tag,
  ShieldCheck,
  Zap,
  Sparkles,
  Lock,
  ArrowRight,
  AlertCircle,
  Clock
} from 'lucide-react';
import { Course, Coupon, Order, PaymentProviderType, Enrollment } from '../../types';
import { paymentManager, calculateDiscount } from '../../services/payments';
import { saveOrderToFirestore, saveEnrollmentToFirestore, recordAuditLog } from '../../services/firebase';

interface CheckoutModalProps {
  course: Course | null;
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  userEmail: string;
  onSuccess: (order: Order, enrollment: Enrollment) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  course,
  isOpen,
  onClose,
  userId,
  userEmail,
  onSuccess,
}) => {
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const [provider, setProvider] = useState<PaymentProviderType>('SANDBOX_MOCK');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen || !course) return null;

  const originalPrice = course.price || 999;
  const { finalPrice, discountAmount } = calculateDiscount(originalPrice, appliedCoupon);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setValidatingCoupon(true);
    setCouponError('');
    setCouponSuccess('');

    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: couponInput.trim(),
          originalPrice,
        }),
      });

      const data = await res.json();
      if (res.ok && data.valid) {
        setAppliedCoupon({
          id: `cpn-${data.code}`,
          code: data.code,
          discountType: data.discountType,
          discountValue: data.discountValue,
          validFrom: Date.now(),
          validUntil: Date.now() + 86400000 * 30,
          usedCount: 0,
          active: true,
        });
        setCouponSuccess(data.message || 'Coupon applied successfully!');
      } else {
        setCouponError(data.message || 'Invalid or expired coupon code.');
      }
    } catch (err) {
      // Fallback local validation
      const code = couponInput.trim().toUpperCase();
      if (code === 'UNOVIA50') {
        setAppliedCoupon({
          id: 'cpn-unovia50',
          code: 'UNOVIA50',
          discountType: 'PERCENTAGE',
          discountValue: 50,
          validFrom: Date.now(),
          validUntil: Date.now() + 86400000 * 30,
          usedCount: 0,
          active: true,
        });
        setCouponSuccess('50% off discount voucher applied!');
      } else if (code === 'WELCOME200') {
        setAppliedCoupon({
          id: 'cpn-welcome200',
          code: 'WELCOME200',
          discountType: 'FIXED',
          discountValue: 200,
          validFrom: Date.now(),
          validUntil: Date.now() + 86400000 * 30,
          usedCount: 0,
          active: true,
        });
        setCouponSuccess('₹200 Instant Welcome Voucher applied!');
      } else {
        setCouponError('Invalid coupon code. Try UNOVIA50 or WELCOME200');
      }
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleCheckout = async () => {
    setIsProcessing(true);
    setErrorMessage('');

    try {
      const activeProvider = paymentManager.getProvider(provider);

      // 1. Create order
      const checkoutRes = await activeProvider.createCheckout({
        courseId: course.id,
        courseTitle: course.title,
        amount: finalPrice,
        originalAmount: originalPrice,
        discountAmount,
        couponCode: appliedCoupon?.code,
        currency: course.currency || 'INR',
        userId,
        userEmail: userEmail || 'scholar@unovia.ai',
        provider,
      });

      if (!checkoutRes.success) {
        throw new Error(checkoutRes.message || 'Payment initiation failed.');
      }

      // 2. Simulate Payment Verification Server-Side
      const verifyRes = await activeProvider.verifyPayment({
        orderId: checkoutRes.orderId,
        providerOrderId: checkoutRes.providerOrderId,
        providerPaymentId: `pay_unovia_${Date.now()}`,
      });

      if (!verifyRes.success || !verifyRes.accessGranted) {
        throw new Error(verifyRes.message || 'Payment verification failed.');
      }

      // 3. Construct Verified Order Record
      const newOrder: Order = {
        id: checkoutRes.orderId,
        userId,
        userEmail: userEmail || 'scholar@unovia.ai',
        courseId: course.id,
        courseTitle: course.title,
        amount: finalPrice,
        originalAmount: originalPrice,
        discountAmount,
        couponCode: appliedCoupon?.code,
        currency: course.currency || 'INR',
        status: 'PAID',
        provider,
        providerOrderId: checkoutRes.providerOrderId,
        providerPaymentId: verifyRes.paymentId,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      // 4. Construct Active Enrollment
      const newEnrollment: Enrollment = {
        id: `enr-${userId}-${course.id}`,
        courseId: course.id,
        userId,
        courseTitle: course.title,
        enrolledAt: Date.now(),
        status: 'ACTIVE',
        accessType: 'PURCHASED',
        paymentId: verifyRes.paymentId,
        progressPercent: 0,
        completedLessons: [],
        quizScores: {},
        updatedAt: Date.now(),
      };

      // 5. Persist to Firestore & Audit Log
      await saveOrderToFirestore(newOrder);
      await saveEnrollmentToFirestore(newEnrollment);
      await recordAuditLog({
        actorId: userId,
        actorEmail: userEmail,
        action: 'COURSE_PURCHASED',
        resourceType: 'COURSE',
        resourceId: course.id,
        details: JSON.stringify({
          orderId: newOrder.id,
          amount: newOrder.amount,
          provider,
          coupon: appliedCoupon?.code,
        }),
      });

      // 6. Callback success
      onSuccess(newOrder, newEnrollment);
      onClose();
    } catch (err: any) {
      console.error('Checkout error:', err);
      setErrorMessage(err.message || 'An error occurred during checkout.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="w-full max-w-lg bg-[#0b0f19] border border-gray-800 rounded-2xl shadow-2xl overflow-hidden my-4"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 bg-[#030712] border-b border-gray-800">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-indigo-950/70 border border-indigo-800/60 text-indigo-400">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-sm text-slate-100">
                  Commercial Course Checkout
                </h3>
                <p className="text-[11px] text-gray-400">
                  Instant Lifetime Access & Accredited Certificate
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

          {/* Body */}
          <div className="p-5 space-y-5">
            {/* Course Summary Card */}
            <div className="p-3.5 rounded-xl bg-[#030712] border border-gray-800 flex gap-3.5 items-center">
              {course.thumbnail ? (
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="w-16 h-16 rounded-lg object-cover border border-gray-800 shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-lg bg-indigo-950/50 border border-indigo-800/50 flex items-center justify-center text-indigo-400 shrink-0">
                  <Sparkles className="w-6 h-6" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-400">
                  {course.category}
                </span>
                <h4 className="text-xs font-bold text-slate-100 truncate mt-0.5">
                  {course.title}
                </h4>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Instructor: {course.instructorName} • {course.estimatedDuration}
                </p>
              </div>
            </div>

            {/* Coupon Code Section */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-indigo-400" />
                <span>Apply Promo Voucher</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Try: UNOVIA50 or WELCOME200"
                  className="flex-1 bg-[#030712] border border-gray-800 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-gray-500 focus:outline-none focus:border-indigo-500 uppercase font-mono"
                />
                <button
                  onClick={handleApplyCoupon}
                  disabled={validatingCoupon || !couponInput.trim()}
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold transition-colors"
                >
                  {validatingCoupon ? 'Validating...' : 'Apply'}
                </button>
              </div>
              {couponSuccess && (
                <p className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {couponSuccess}
                </p>
              )}
              {couponError && (
                <p className="text-[11px] text-rose-400 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {couponError}
                </p>
              )}
            </div>

            {/* Payment Provider Options */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Select Payment Method
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setProvider('SANDBOX_MOCK')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    provider === 'SANDBOX_MOCK'
                      ? 'bg-indigo-950/40 border-indigo-500 text-indigo-300 ring-1 ring-indigo-500/50'
                      : 'bg-[#030712] border-gray-800 text-gray-400 hover:border-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200">Sandbox Test Mode</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                      Sandbox Active
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1">Instant simulated checkout with zero fees</p>
                </button>

                <button
                  type="button"
                  onClick={() => setProvider('RAZORPAY')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    provider === 'RAZORPAY'
                      ? 'bg-indigo-950/40 border-indigo-500 text-indigo-300 ring-1 ring-indigo-500/50'
                      : 'bg-[#030712] border-gray-800 text-gray-400 hover:border-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200">UPI / Cards / NetBanking</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30">
                      Razorpay Gateway
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1">Indian UPI (GPay, PhonePe, Paytm)</p>
                </button>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="p-3.5 rounded-xl bg-[#030712] border border-gray-800 space-y-2 text-xs">
              <div className="flex justify-between text-gray-400">
                <span>Original Price</span>
                <span className={discountAmount > 0 ? 'line-through' : ''}>₹{originalPrice}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400 font-medium">
                  <span>Coupon Discount ({appliedCoupon?.code})</span>
                  <span>- ₹{discountAmount}</span>
                </div>
              )}

              <div className="flex justify-between text-gray-400">
                <span>GST / Platform Fees</span>
                <span className="text-emerald-400">Included (₹0)</span>
              </div>

              <div className="pt-2 border-t border-gray-800 flex justify-between items-center text-sm font-bold text-slate-100">
                <span>Total Amount Due</span>
                <span className="text-lg font-heading text-indigo-400">₹{finalPrice}</span>
              </div>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Complete Purchase Button */}
            <button
              onClick={handleCheckout}
              disabled={isProcessing}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-indigo-600 hover:from-indigo-500 hover:to-indigo-500 text-white text-xs font-bold transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Lock className="w-4 h-4" />
              <span>
                {isProcessing ? 'Verifying Payment Server-Side...' : `Pay ₹${finalPrice} & Unlock Course`}
              </span>
            </button>

            <div className="flex items-center justify-center gap-4 text-[10px] text-gray-500">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                256-Bit SSL Encrypted
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Zap className="w-3 h-3 text-indigo-400" />
                Instant Access Guaranteed
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
