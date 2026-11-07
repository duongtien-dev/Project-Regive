import { useTranslations } from "next-intl";
import React from 'react';
import { CheckCircle2, Clock, AlertCircle, RefreshCw, XCircle } from 'lucide-react';
type StatusType =
  | 'donation'
  | 'volunteer'
  | 'support'
  | 'order'
  | 'payment'
  | 'campaign'
  | 'product';
interface StatusBadgeProps {
  type: StatusType;
  status?: string;
  className?: string;
}



export const StatusBadge: React.FC<StatusBadgeProps> = ({ type, status, className }) => {
  const translate = useTranslations("ui");
  const STATUS_CONFIG: Record<
    string,
    { label: string; color: string; icon?: React.ReactNode }
  > = {
    // Common
    pending: { label: translate("pendingReviewProcessing_1459"), color: 'orange', icon: <Clock className="w-3 h-3 mr-1 inline" /> },
    processing: { label: translate("processing_1460"), color: 'blue', icon: <RefreshCw className="w-3 h-3 mr-1 inline" /> },
    completed: { label: translate("complete_546"), color: 'green', icon: <CheckCircle2 className="w-3 h-3 mr-1 inline" /> },
    rejected: { label: translate("rejected_1461"), color: 'red', icon: <XCircle className="w-3 h-3 mr-1 inline" /> },
    cancelled: { label: translate("cancelled_676"), color: 'default', icon: <XCircle className="w-3 h-3 mr-1 inline" /> },

    confirmed: { label: translate('approved_182'), color: 'blue' },

    // Volunteer & Support
    approved: { label: translate("approved_182"), color: 'green', icon: <CheckCircle2 className="w-3 h-3 mr-1 inline" /> },
    in_progress: { label: translate("supportInProgress_798"), color: 'cyan', icon: <RefreshCw className="w-3 h-3 mr-1 inline animate-spin" /> },

    // Order
    paid: { label: translate("paid_669"), color: 'cyan', icon: <CheckCircle2 className="w-3 h-3 mr-1 inline" /> },
    shipped: { label: translate("shipped_673"), color: 'purple', icon: <RefreshCw className="w-3 h-3 mr-1 inline" /> },

    // Payment
    success: { label: translate("successful_1462"), color: 'green', icon: <CheckCircle2 className="w-3 h-3 mr-1 inline" /> },
    failed: { label: translate("failed_1463"), color: 'red', icon: <AlertCircle className="w-3 h-3 mr-1 inline" /> },

    // Campaign
    active: { label: translate("fundraising_1464"), color: 'green' },
    closed: { label: translate("ended_139"), color: 'default' },
    draft: { label: translate("draft_1465"), color: 'default' },

    // Product Condition
    new: { label: translate("brandNew_321"), color: 'green' },
    like_new: { label: translate("likeNew_322"), color: 'cyan' },
    good: { label: translate("good_352"), color: 'blue' },
    fair: { label: translate("fairCondition_324"), color: 'gold' },
    poor: { label: translate("used_1466"), color: 'default' },
    damaged: { label: translate("damaged_1467"), color: 'red' },
  };

  if (!status) return null;
  const cfg = STATUS_CONFIG[status.toLowerCase()] || {
    label: status,
    color: 'default',
  };

  if (status.toLowerCase() === 'pending') {
    cfg.label = translate(type === 'payment' || type === 'order' ? 'uxAwaitingPayment' : type === 'donation' ? 'uxAwaitingConfirmation' : 'uxPendingReview');
  }

  const colors: Record<string, string> = {
    green: 'bg-green-50 text-green-800 border-green-200',
    orange: 'bg-amber-50 text-amber-800 border-amber-200',
    gold: 'bg-amber-50 text-amber-800 border-amber-200',
    red: 'bg-red-50 text-red-800 border-red-200',
    blue: 'bg-blue-50 text-blue-800 border-blue-200',
    cyan: 'bg-teal-50 text-teal-800 border-teal-200',
    purple: 'bg-purple-50 text-purple-800 border-purple-200',
    default: 'bg-slate-100 text-slate-700 border-slate-300',
  };

  return (
    <span className={`inline-flex items-center border text-sm font-medium px-2 py-0.5 rounded-full ${colors[cfg.color] || colors.default} ${className || ''}`}>
      <span aria-hidden="true">{cfg.icon}</span>
      {cfg.label}
    </span>
  );
};
