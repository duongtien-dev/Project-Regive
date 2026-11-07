import type { Payment } from '@/types';

export function isTestPayment(payment: Pick<Payment, 'provider' | 'checkoutUrl'>): boolean {
  if (payment.provider === 'sandbox') return true;
  try {
    return new URL(payment.checkoutUrl || '').hostname === 'sandbox.vnpayment.vn';
  } catch {
    return false;
  }
}
