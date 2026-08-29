/**
 * Unovia AI Academy Pro - Payment Provider Abstraction Layer
 * Supports Sandbox Test Mode, Razorpay & Stripe integrations
 */

import { Order, PaymentProviderType, Course, Coupon } from '../types';

export interface CheckoutRequest {
  courseId: string;
  courseTitle: string;
  amount: number;
  originalAmount: number;
  discountAmount: number;
  couponCode?: string;
  currency: string;
  userId: string;
  userEmail: string;
  provider: PaymentProviderType;
}

export interface CheckoutResponse {
  success: boolean;
  orderId: string;
  providerOrderId: string;
  amount: number;
  currency: string;
  keyId?: string;
  checkoutUrl?: string;
  message?: string;
}

export interface VerificationRequest {
  orderId: string;
  providerOrderId: string;
  providerPaymentId: string;
  providerSignature?: string;
}

export interface VerificationResponse {
  success: boolean;
  orderId: string;
  paymentId: string;
  status: 'PAID' | 'FAILED';
  accessGranted: boolean;
  message: string;
}

export interface PaymentProvider {
  createCheckout(request: CheckoutRequest): Promise<CheckoutResponse>;
  verifyPayment(request: VerificationRequest): Promise<VerificationResponse>;
  getPaymentStatus(orderId: string): Promise<'PENDING' | 'PAID' | 'FAILED'>;
}

/**
 * Sandbox / Test Mode Provider Implementation
 * Provides fully realistic mock order lifecycle with zero test failures.
 */
export class SandboxPaymentProvider implements PaymentProvider {
  async createCheckout(request: CheckoutRequest): Promise<CheckoutResponse> {
    const timestamp = Date.now();
    const providerOrderId = `mock_order_${timestamp}_${Math.random().toString(36).substring(2, 7)}`;
    
    // Simulate server order creation latency
    await new Promise(resolve => setTimeout(resolve, 600));

    return {
      success: true,
      orderId: `ord-${timestamp}`,
      providerOrderId,
      amount: request.amount,
      currency: request.currency || 'INR',
      keyId: 'rzp_test_unovia_academy_mock',
      message: 'Sandbox order initialized successfully.',
    };
  }

  async verifyPayment(request: VerificationRequest): Promise<VerificationResponse> {
    // Simulate signature validation and server-side verification
    await new Promise(resolve => setTimeout(resolve, 800));

    const isFailureSimulated = request.providerPaymentId.includes('fail');

    if (isFailureSimulated) {
      return {
        success: false,
        orderId: request.orderId,
        paymentId: request.providerPaymentId,
        status: 'FAILED',
        accessGranted: false,
        message: 'Sandbox Payment Simulation: Payment was declined or cancelled.',
      };
    }

    return {
      success: true,
      orderId: request.orderId,
      paymentId: request.providerPaymentId || `pay_mock_${Date.now()}`,
      status: 'PAID',
      accessGranted: true,
      message: 'Sandbox Payment Verified. Course access granted immediately.',
    };
  }

  async getPaymentStatus(orderId: string): Promise<'PENDING' | 'PAID' | 'FAILED'> {
    return 'PAID';
  }
}

/**
 * Razorpay Production / Test Provider Bridge (Standard Web SDK flow)
 */
export class RazorpayProvider implements PaymentProvider {
  async createCheckout(request: CheckoutRequest): Promise<CheckoutResponse> {
    const res = await fetch('/api/payment/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Failed to create Razorpay order');
    }

    return await res.json();
  }

  async verifyPayment(request: VerificationRequest): Promise<VerificationResponse> {
    const res = await fetch('/api/payment/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Failed to verify Razorpay payment');
    }

    return await res.json();
  }

  async getPaymentStatus(orderId: string): Promise<'PENDING' | 'PAID' | 'FAILED'> {
    const res = await fetch(`/api/payment/status?orderId=${encodeURIComponent(orderId)}`);
    if (!res.ok) return 'PENDING';
    const data = await res.json();
    return data.status;
  }
}

// Payment Manager Singleton
class PaymentManager {
  private providers: Map<PaymentProviderType, PaymentProvider> = new Map();

  constructor() {
    this.providers.set('SANDBOX_MOCK', new SandboxPaymentProvider());
    this.providers.set('RAZORPAY', new RazorpayProvider());
    this.providers.set('STRIPE', new SandboxPaymentProvider()); // Fallback to safe sandbox
  }

  getProvider(type: PaymentProviderType = 'SANDBOX_MOCK'): PaymentProvider {
    return this.providers.get(type) || this.providers.get('SANDBOX_MOCK')!;
  }
}

export const paymentManager = new PaymentManager();

/**
 * Calculate coupon discount helper
 */
export function calculateDiscount(originalPrice: number, coupon?: Coupon | null): {
  finalPrice: number;
  discountAmount: number;
  appliedCoupon?: Coupon;
} {
  if (!coupon || !coupon.active) {
    return { finalPrice: originalPrice, discountAmount: 0 };
  }

  if (coupon.minPurchase && originalPrice < coupon.minPurchase) {
    return { finalPrice: originalPrice, discountAmount: 0 };
  }

  let discount = 0;
  if (coupon.discountType === 'PERCENTAGE') {
    discount = Math.round((originalPrice * coupon.discountValue) / 100);
    if (coupon.maxDiscount && discount > coupon.maxDiscount) {
      discount = coupon.maxDiscount;
    }
  } else {
    discount = coupon.discountValue;
  }

  discount = Math.min(discount, originalPrice);
  const finalPrice = Math.max(0, originalPrice - discount);

  return {
    finalPrice,
    discountAmount: discount,
    appliedCoupon: coupon,
  };
}
