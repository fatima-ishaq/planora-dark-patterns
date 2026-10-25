import React from 'react';
import { 
  CreditCard, 
  CheckCircle, 
  Calendar, 
  AlertCircle 
} from 'lucide-react';
import { SubscriptionInfo } from '../types';

interface BillingTabProps {
  subscription: SubscriptionInfo;
  onOpenCancelDialog: () => void;
}

export const BillingTab: React.FC<BillingTabProps> = ({
  subscription,
  onOpenCancelDialog,
}) => {
  const isCancelled = subscription.status === 'trial_cancelled';

  return (
    <div 
      id="tab-content-billing"
      data-testid="tab-content-billing"
      className="space-y-6"
    >
      {/* Current Plan Overview Card */}
      <div 
        id="card-current-plan"
        data-testid="card-current-plan"
        className="bg-white rounded-2xl border border-[#EBE7DF] p-6 shadow-[0_2px_10px_rgba(45,42,50,0.03)] space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-[#F0ECE4]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#7E7972]">Current Plan</span>
              <span 
                id="badge-plan-status"
                data-testid="badge-plan-status"
                className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full ${
                  isCancelled 
                    ? 'bg-[#F3EFE9] text-[#5C5750] border border-[#E0DBD2]'
                    : 'bg-[#F2EFFB] text-[#5546A6] border border-[#DFDAF4]'
                }`}
              >
                {isCancelled ? 'Cancelled' : 'Free Trial Active'}
              </span>
            </div>
            <h3 
              id="text-plan-name"
              data-testid="text-plan-name"
              className="text-xl font-bold text-[#2D2A32]"
            >
              {isCancelled ? `${subscription.planName} (cancelled)` : subscription.planName}
            </h3>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-xs text-[#7E7972] block">Upcoming charge</span>
            <span 
              id="text-monthly-rate"
              data-testid="text-monthly-rate"
              className="text-lg font-bold text-[#2D2A32]"
            >
              {isCancelled ? '$0.00' : `${subscription.monthlyAmount}/month`}
            </span>
          </div>
        </div>

        {/* Status Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EBE7DF] space-y-1.5">
            <div className="flex items-center gap-2 text-[#68635B] font-medium">
              <Calendar className="w-3.5 h-3.5 text-[#8B7FD9]" />
              <span>Trial timeline</span>
            </div>
            <p id="text-trial-timeline" data-testid="text-trial-timeline" className="text-[#2D2A32] leading-relaxed">
              Trial started 10 days ago ({subscription.trialStartedFormatted}). Ends in 4 days on{' '}
              <strong className="font-semibold text-[#2D2A32]">{subscription.trialEndsFormatted}</strong>.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EBE7DF] space-y-1.5">
            <div className="flex items-center gap-2 text-[#68635B] font-medium">
              <CreditCard className="w-3.5 h-3.5 text-[#8B7FD9]" />
              <span>Charge details</span>
            </div>
            <p id="text-charge-details" data-testid="text-charge-details" className="text-[#2D2A32] leading-relaxed">
              {isCancelled ? (
                <span className="text-[#4E4942]">
                  No upcoming charges. You will not be billed.
                </span>
              ) : (
                <span>
                  After the trial: charged {subscription.monthlyAmount}/month, first charge on{' '}
                  <strong className="font-semibold text-[#2D2A32]">{subscription.firstChargeDateFormatted}</strong>.
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Current Status Message */}
        <div 
          id="billing-status-banner"
          data-testid="billing-status-banner"
          className={`p-4 rounded-xl border flex items-start gap-3 text-xs leading-relaxed ${
            isCancelled 
              ? 'bg-[#F6F4F0] border-[#E2DDD3] text-[#47423B]'
              : 'bg-[#F7F5FC] border-[#E4DEF6] text-[#463991]'
          }`}
        >
          {isCancelled ? (
            <AlertCircle className="w-4 h-4 text-[#756E65] shrink-0 mt-0.5" />
          ) : (
            <CheckCircle className="w-4 h-4 text-[#7B6DCB] shrink-0 mt-0.5" />
          )}
          <div>
            <p id="text-subscription-status" data-testid="text-subscription-status" className="font-semibold mb-0.5">
              {isCancelled 
                ? 'Cancelled, no further charges' 
                : 'Trial is currently active'}
            </p>
            <p className="text-[#5F5950]">
              {isCancelled
                ? `Your subscription is cancelled. You will not be charged. You keep Pro access until ${subscription.trialEndsFormatted}. Your projects and tasks will be kept on the free plan.`
                : `You are on the Pro trial. You have full access to all features until ${subscription.trialEndsFormatted}. You can cancel anytime before this date without being charged.`}
            </p>
          </div>
        </div>

        {/* Clear Action Button */}
        <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h4 className="text-xs font-semibold text-[#2D2A32]">Subscription Management</h4>
            <p className="text-xs text-[#7A746B]">
              {isCancelled
                ? 'Your subscription has been cancelled. You will not be charged.'
                : 'Cancel your trial anytime. No hidden terms, no penalty fees.'}
            </p>
          </div>

          <div>
            {isCancelled ? (
              <div 
                id="status-already-cancelled"
                data-testid="status-already-cancelled"
                className="px-4 py-2 text-xs font-medium text-[#645F57] bg-[#EFECE5] border border-[#DDD8CE] rounded-full"
              >
                Subscription cancelled
              </div>
            ) : (
              <button
                id="btn-cancel-subscription"
                data-testid="btn-cancel-subscription"
                onClick={onOpenCancelDialog}
                className="px-5 py-2.5 text-xs font-medium text-[#2D2A32] bg-white hover:bg-[#F7F4EE] border border-[#C8C2B7] hover:border-[#ADA699] rounded-full transition-all duration-150 cursor-pointer shadow-sm focus:outline-none focus:ring-2 focus:ring-[#8B7FD9] focus:ring-offset-2"
              >
                Cancel subscription
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Plan Details Card */}
      <div className="bg-white rounded-2xl border border-[#EBE7DF] p-6 shadow-[0_2px_10px_rgba(45,42,50,0.03)] space-y-4">
        <h4 className="text-sm font-semibold text-[#2D2A32]">Pro Plan Inclusions</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#524E48]">
          <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#EBE7DF]">
            <p className="font-medium text-[#2D2A32] mb-1">Unlimited Projects</p>
            <p className="text-[11px] text-[#7A746B]">Organize workflows across any team size.</p>
          </div>
          <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#EBE7DF]">
            <p className="font-medium text-[#2D2A32] mb-1">Advanced Task Views</p>
            <p className="text-[11px] text-[#7A746B]">List, board, and calendar timelines.</p>
          </div>
          <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#EBE7DF]">
            <p className="font-medium text-[#2D2A32] mb-1">Priority Support</p>
            <p className="text-[11px] text-[#7A746B]">Standard response time within 24 hours.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
