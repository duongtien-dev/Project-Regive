'use client';

import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Alert, Button, Input, Result, message } from 'antd';
import { paymentService } from '@/services/paymentService';
import { Payment } from '@/types';
import { isTestPayment } from '@/lib/payment';
import { useLocalizedFormat } from '@/i18n/useLocalizedFormat';
import { AuthGuard } from '@/components/shared/AuthGuard';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { DetailSkeleton } from '@/components/shared/LoadingSkeleton';

export default function PaymentCheckoutPage() {
  return <AuthGuard><CheckoutContent /></AuthGuard>;
}

function CheckoutContent() {
  const translate = useTranslations('ui');
  const { formatVND } = useLocalizedFormat();
  const { id } = useParams<{ id: string }>();
  const [payment, setPayment] = useState<Payment | null>(null);
  const [sandboxToken, setSandboxToken] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(false);
  const confirmationPending = useRef(false);
  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const result = await paymentService.getById(id);
      setPayment(result);
      setSandboxToken(result.sandboxToken || '');
    } catch { setError(true); }
    finally { setLoading(false); }
  }, [id]);
  useEffect(() => { void load(); }, [load]);
  const sandbox = payment?.provider === 'sandbox';
  const testPayment = payment ? isTestPayment(payment) : false;
  const successful = payment?.status === 'success';
  const pending = payment?.status === 'pending';
  const confirm = async () => {
    if (!sandbox || !pending || confirmationPending.current) return;
    if (!sandboxToken.trim()) { message.error(translate('enterASandboxtokenToConfirmATestPayment_1094')); return; }
    confirmationPending.current = true;
    setSubmitting(true);
    setError(false);
    try {
      setPayment(await paymentService.confirmSandbox({ paymentId: id, sandboxToken: sandboxToken.trim() }));
    } catch { setError(true); }
    finally { confirmationPending.current = false; setSubmitting(false); }
  };
  let checkoutUrl: string | undefined;
  try {
    const parsed = new URL(payment?.checkoutUrl || '');
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:' && parsed.hostname === 'localhost') checkoutUrl = parsed.href;
  } catch {}

  return <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
    {loading ? <DetailSkeleton /> : <div className="clay-card p-5 sm:p-8 space-y-6">
      <h1 className="text-2xl sm:text-3xl">{translate('uxPaymentTitle')}</h1>
      {testPayment && <Alert type="warning" showIcon title={translate('uxSandboxTitle')} description={translate('uxSandboxDescription')} />}
      {error && <Alert type="error" showIcon title={translate('uxPaymentError')} description={translate('uxRetryDescription')} action={<Button onClick={load} disabled={submitting}>{translate('tryAgain_47')}</Button>} />}
      {payment && <>
        <dl className="space-y-4">
          <div><dt className="text-sm text-n-s600">{translate('transactionId_1108')}</dt><dd className="font-mono break-all">{payment.paymentCode}</dd></div>
          <div><dt className="text-sm text-n-s600">{translate('purpose_1109')}</dt><dd>{payment.purpose === 'donation' ? translate('charityCampaignDonation_1110') : translate('fundraisingItemPurchase_1111')}</dd></div>
          <div><dt className="text-sm text-n-s600">{translate('currentStatus_1112')}</dt><dd className="mt-1"><StatusBadge type="payment" status={payment.status} /></dd></div>
          <div><dt className="text-sm text-n-s600">{translate('totalAmountDue_1113')}</dt><dd className="text-3xl font-semibold text-p-s700 tabular-nums">{formatVND(payment.amount)}</dd></div>
        </dl>
        {successful ? <Result status="success" title={testPayment ? translate('uxSandboxRecorded') : payment.purpose === 'order' ? translate('uxOrderPaid') : translate('donationPaymentSuccessful_1099')} /> : pending ? checkoutUrl ? <a href={checkoutUrl} className="clay-btn-primary w-full">{translate('payViaVnpay')}</a> : sandbox ? <div className="space-y-4">
          <label htmlFor="sandbox-token" className="block text-sm font-medium">{translate('sandboxAuthenticationToken_1125')}</label>
          <Input id="sandbox-token" value={sandboxToken} onChange={event => setSandboxToken(event.target.value)} disabled={submitting} autoComplete="off" />
          <Button type="primary" loading={submitting} onClick={confirm} block>{translate('uxConfirmTestPayment')}</Button>
        </div> : <Alert type="info" showIcon title={translate('uxPaymentMethodPending')} /> : <Alert type="info" showIcon title={translate('uxPaymentClosed')} />}
        <Link href={payment.purpose === 'donation' ? '/me/donations' : '/me/orders'} className="clay-btn-outline w-full">{payment.purpose === 'donation' ? translate('viewDonationHistory_93') : translate('viewMyOrders_1104')}</Link>
      </>}
    </div>}
  </div>;
}
