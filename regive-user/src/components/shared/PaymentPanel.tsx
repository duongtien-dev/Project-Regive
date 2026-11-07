'use client';

import { useId, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert, Button, Input, message } from 'antd';
import { Payment } from '@/types';
import { isTestPayment } from '@/lib/payment';

interface PaymentPanelProps {
  payment: Payment;
  onConfirmSandbox: (sandboxToken: string) => Promise<void>;
  onVnpayCheckout?: () => void;
  submitting?: boolean;
  className?: string;
}

export const PaymentPanel = ({ payment, onConfirmSandbox, onVnpayCheckout, submitting = false, className = '' }: PaymentPanelProps) => {
  const translate = useTranslations('ui');
  const inputId = useId();
  const [token, setToken] = useState(payment.sandboxToken || '');
  const [pending, setPending] = useState(false);
  const confirmationPending = useRef(false);
  const confirm = async () => {
    if (submitting || confirmationPending.current || payment.status !== 'pending' || payment.provider !== 'sandbox') return;
    const currentToken = token.trim();
    if (!currentToken) { message.error(translate('pleaseEnterSandboxtoken_1437')); return; }
    confirmationPending.current = true;
    setPending(true);
    try { await onConfirmSandbox(currentToken); }
    finally { confirmationPending.current = false; setPending(false); }
  };
  if (payment.status !== 'pending') return null;
  return <div className={`space-y-4 ${className}`}>
    {payment.provider !== 'sandbox' && isTestPayment(payment) && <Alert type="warning" showIcon title={translate('uxSandboxTitle')} description={translate('uxSandboxDescription')} />}
    {payment.provider === 'sandbox' ? <>
      <Alert type="warning" showIcon title={translate('uxSandboxTitle')} description={translate('uxSandboxDescription')} />
      <label htmlFor={inputId} className="block text-sm font-medium">{translate('sandboxAuthenticationToken_1125')}</label>
      <Input id={inputId} autoComplete="off" value={token} onChange={event => setToken(event.target.value)} disabled={submitting || pending} />
      <Button type="primary" block loading={submitting || pending} onClick={confirm}>{translate('uxConfirmTestPayment')}</Button>
    </> : payment.provider === 'vnpay' && onVnpayCheckout && payment.checkoutUrl ? <Button type="primary" block loading={submitting} onClick={onVnpayCheckout}>{translate('payViaVnpay')}</Button> : <Alert type="info" showIcon title={translate('uxPaymentMethodPending')} />}
  </div>;
};
