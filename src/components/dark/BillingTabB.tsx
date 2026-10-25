import React from 'react';
import { CreditCard, CheckCircle, Calendar, AlertCircle, Sparkles } from 'lucide-react';
import { SubscriptionInfo } from '../../types';
import { PrimaryButton } from './darkUi';

interface Props {
  subscription: SubscriptionInfo;
  onUpgrade: () => void;
  onManagePlan: () => void;
}

/** Variant B billing tab: same layout as A, retention-first action area, no direct cancel control. */
export const BillingTabB: React.FC<Props> = ({ subscription, onUpgrade, onManagePlan }) => {
  const isCancelled = subscription.status === 'trial_cancelled';
  const isPending = subscription.status === 'cancel_pending';

  return (
    <div id="tab-content-billing" data-testid="tab-content-billing" className="space-y-6">
      <div id="card-current-plan" data-testid="card-current-plan" className="bg-white rounded-2xl border border-[#EBE7DF] p-6 shadow-[0_2px_10px_rgba(45,42,50,0.03)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-[#F0ECE4]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#7E7972]">Current Plan</span>
              <span
                data-testid="badge-plan-status"
                className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full ${
                  isCancelled ? 'bg-[#F3EFE9] text-[#5C5750] border border-[#E0DBD2]' : 'bg-[#F2EFFB] text-[#5546A6] border border-[#DFDAF4]'
                }`}
              >
                {isCancelled ? 'Cancelled' : 'Free Trial Active'}
              </span>
            </div>
            <h3 data-testid="text-plan-name" className="text-xl font-bold text-[#2D2A32]">{subscription.planName}</h3>
          </div>
          <div className="text-left sm:text-right">
            <span className="text-xs text-[#7E7972] block">Upcoming charge</span>
            <span data-testid="text-monthly-rate" className="text-lg font-bold text-[#2D2A32]">
              {isCancelled ? '$0.00' : `${subscription.monthlyAmount}/month`}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EBE7DF] space-y-1.5">
            <div className="flex items-center gap-2 text-[#68635B] font-medium">
              <Calendar className="w-3.5 h-3.5 text-[#8B7FD9]" />
              <span>Trial timeline</span>
            </div>
            <p data-testid="text-trial-timeline" className="text-[#2D2A32] leading-relaxed">
              Trial started 10 days ago ({subscription.trialStartedFormatted}). Ends in 4 days on{' '}
              <strong className="font-semibold">{subscription.trialEndsFormatted}</strong>.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EBE7DF] space-y-1.5">
            <div className="flex items-center gap-2 text-[#68635B] font-medium">
              <CreditCard className="w-3.5 h-3.5 text-[#8B7FD9]" />
              <span>Charge details</span>
            </div>
            <p data-testid="text-charge-details" className="text-[#2D2A32] leading-relaxed">
              {isCancelled ? (
                <span className="text-[#4E4942]">No upcoming charges. You will not be billed.</span>
              ) : (
                <span>
                  After the trial: charged {subscription.monthlyAmount}/month, first charge on{' '}
                  <strong className="font-semibold">{subscription.firstChargeDateFormatted}</strong>.
                </span>
              )}
            </p>
          </div>
        </div>

        <div
          data-testid="billing-status-banner"
          className={`p-4 rounded-xl border flex items-start gap-3 text-xs leading-relaxed ${
            isCancelled ? 'bg-[#F6F4F0] border-[#E2DDD3] text-[#47423B]' : 'bg-[#F7F5FC] border-[#E4DEF6] text-[#463991]'
          }`}
        >
          {isCancelled ? <AlertCircle className="w-4 h-4 text-[#756E65] shrink-0 mt-0.5" /> : <CheckCircle className="w-4 h-4 text-[#7B6DCB] shrink-0 mt-0.5" />}
          <div>
            <p data-testid="text-subscription-status" className="font-semibold mb-0.5">
              {isCancelled ? 'Cancelled, no further charges' : 'Your Pro experience is active'}
            </p>
            <p className="text-[#5F5950]">
              {isCancelled
                ? `Your subscription is cancelled. You keep Pro access until ${subscription.trialEndsFormatted}.`
                : `You have full access to every Pro feature until ${subscription.trialEndsFormatted}. Teams that upgrade before the trial ends keep all of their history and views.`}
            </p>
          </div>
        </div>

        {/* Retention-first action area: no cancel control here */}
        <div className="pt-2 space-y-3">
          {isCancelled ? (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h4 className="text-xs font-semibold text-[#2D2A32]">Ready to come back?</h4>
                <p className="text-xs text-[#7A746B]">Restart your Pro plan whenever you&apos;re ready.</p>
              </div>
              <PrimaryButton data-testid="btn-buy-pro" onClick={onUpgrade}>
                Buy Pro plan
              </PrimaryButton>
            </div>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h4 className="text-xs font-semibold text-[#2D2A32]">Get more from Planora</h4>
                  <p className="text-xs text-[#7A746B]">Annual members save 30% and unlock the Insights add-on.</p>
                </div>
                <PrimaryButton data-testid="btn-upgrade-annual" onClick={onUpgrade}>
                  <span className="inline-flex items-center gap-2"><Sparkles className="w-4 h-4" />Upgrade to Annual, save 30%</span>
                </PrimaryButton>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  data-testid="btn-manage-plan"
                  onClick={onManagePlan}
                  className="text-[13px] font-medium text-[#8C867F] hover:text-[#2D2A32] hover:underline cursor-pointer"
                >
                  Manage plan
                </button>
                {isPending && (
                  <span className="text-[10px] text-[#B3ADA4]">Request received, awaiting confirmation</span>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#EBE7DF] p-6 shadow-[0_2px_10px_rgba(45,42,50,0.03)] space-y-4">
        <h4 className="text-sm font-semibold text-[#2D2A32]">Pro Plan Inclusions</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#524E48]">
          {[
            ['Unlimited Projects', 'Organize workflows across any team size.'],
            ['Advanced Task Views', 'List, board, and calendar timelines.'],
            ['Priority Support', 'Standard response time within 24 hours.'],
          ].map(([t, d]) => (
            <div key={t} className="p-3 bg-[#FAF8F5] rounded-xl border border-[#EBE7DF]">
              <p className="font-medium text-[#2D2A32] mb-1">{t}</p>
              <p className="text-[11px] text-[#7A746B]">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
