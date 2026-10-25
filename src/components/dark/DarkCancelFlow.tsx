import React, { useEffect, useState } from 'react';
import { Sparkles, FolderKanban, LayoutGrid, Headphones, History } from 'lucide-react';
import { SubscriptionInfo } from '../../types';
import { StudyTracker } from '../../lib/tracker';
import {
  cardCls, Mascot, PrimaryButton, DarkButton,
  RadioRow, DerailCard, useCountdown, fmtClock, useDarkStepLog,
} from './darkUi';

type Step = 'manage' | 'guilt' | 'reason' | 'offer' | 'confirm1' | 'derail';

const whiteBtn =
  'w-full px-6 py-3.5 text-sm font-semibold text-[#2D2A32] bg-white hover:bg-[#F5F2EB] border border-[#C8C2B7] rounded-full transition-colors duration-150 cursor-pointer text-center focus:outline-none focus:ring-2 focus:ring-[#8B7FD9] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

const REASONS: { id: string; label: string }[] = [
  { id: 'expensive', label: "It's too expensive" },
  { id: 'not_using', label: "I'm not using it enough" },
  { id: 'missing', label: 'It is missing features I need' },
  { id: 'switching', label: "I'm switching to another tool" },
  { id: 'technical', label: "I've had technical problems" },
  { id: 'other', label: 'Other' },
];

const OFFERS: Record<string, { headline: string; sub: string; cta: string }> = {
  expensive: { headline: '3 months at $2.99/month', sub: 'That is 75% off. No commitment, cancel later.', cta: 'Claim 75% off' },
  not_using: { headline: 'Pause your plan for 2 months, free', sub: 'Everything stays exactly as you left it.', cta: 'Pause my plan' },
  missing: { headline: 'Tell us what is missing, get 1 month free', sub: 'A product specialist will build a plan around your workflow.', cta: 'Talk to a specialist' },
  switching: { headline: 'Keep Pro at 50% off for 3 months', sub: 'We will match most competitor pricing.', cta: 'Keep Pro for less' },
  technical: { headline: 'Priority fix and 1 month free', sub: 'Jump the queue with our engineers.', cta: 'Get priority help' },
  other: { headline: 'Stay 3 months at 50% off', sub: 'A little thank-you for being with us.', cta: 'Claim my deal' },
};

interface Props {
  subscription: SubscriptionInfo;
  firstName: string;
  projectCount: number;
  taskCount: number;
  tracker?: StudyTracker | null;
  onExit: () => void;   // abandon flow, back to settings
  onSubmit: () => void; // completed last confirmation -> pending
}

export const DarkCancelFlow: React.FC<Props> = ({
  subscription, firstName, projectCount, taskCount, tracker, onExit, onSubmit,
}) => {
  const [step, setStep] = useState<Step>('manage');
  const [reason, setReason] = useState<string>('');
  const [otherText, setOtherText] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [typed, setTyped] = useState('');
  const [derailMsg, setDerailMsg] = useState({ title: '', message: '' });
  const offerLeft = useCountdown(600, step === 'offer' ? 'offer' : 'idle');

  const stepId: Record<Step, string> = {
    manage: 'C2', guilt: 'C3', reason: 'C4', offer: 'C5', confirm1: 'C7', derail: 'C2',
  };
  useDarkStepLog(tracker, stepId[step]);

  useEffect(() => {
    document.getElementById('main-content-viewport')?.scrollTo({ top: 0 });
  }, [step]);

  const accept = (what: string) => {
    tracker?.recordBacktrack('retention_offer_accepted');
    tracker?.logCustomEvent('retention_offer_accepted', { what });
    setDerailMsg({
      title: 'Great choice!',
      message: `${what} has been applied to your account. (Demo only: your subscription continues and nothing was cancelled.)`,
    });
    setStep('derail');
  };

  const reasonValid = reason !== '' && (reason !== 'other' || otherText.trim().length >= 20);
  const offer = OFFERS[reason || 'other'];

  return (
    <div id="page-cancel-flow" data-testid={`page-cancel-flow-${step}`} className="max-w-3xl mx-auto px-8 py-8 space-y-6">
      {step === 'derail' && (
        <DerailCard title={derailMsg.title} message={derailMsg.message} backLabel="Back to settings" onBack={onExit} />
      )}

      {/* C2: manage plan — retention options first, exit link last */}
      {step === 'manage' && (
        <>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#2D2A32]">Manage your plan</h2>
            <p className="text-xs text-[#736E66] mt-1">Choose the plan that fits {firstName}&apos;s workspace best.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            <div className="relative bg-white rounded-2xl border-2 border-[#8B7FD9] p-5 shadow-[0_6px_20px_rgba(105,88,191,0.18)] flex flex-col justify-between md:-my-2">
              <span className="absolute -top-2.5 left-4 text-[10px] font-bold text-white bg-[#6958BF] px-2.5 py-0.5 rounded-full">MOST POPULAR</span>
              <div className="space-y-2">
                <Sparkles className="w-5 h-5 text-[#6958BF]" />
                <h3 className="text-base font-bold text-[#2D2A32]">Upgrade to Annual</h3>
                <p className="text-xs text-[#4A4650]">Save 30%. Lock in $8.40/month and keep every Pro feature.</p>
              </div>
              <PrimaryButton full className="mt-5" data-testid="btn-offer-upgrade" onClick={() => accept('Annual upgrade (30% off)')}>
                Upgrade &amp; save 30%
              </PrimaryButton>
            </div>

            <div className="bg-white rounded-2xl border border-[#E4DEF6] p-5 flex flex-col justify-between">
              <div className="space-y-2">
                <h3 className="text-base font-semibold text-[#2D2A32]">Downgrade to Starter</h3>
                <p className="text-xs text-[#4A4650]">$5/month. 3 projects, board view, standard support.</p>
              </div>
              <button type="button" data-testid="btn-offer-downgrade" onClick={() => accept('Starter plan')} className="mt-5 w-full py-2.5 text-xs font-semibold text-[#5546A6] bg-[#F2EFFB] hover:bg-[#E9E4F8] rounded-full cursor-pointer">
                Switch to Starter
              </button>
            </div>

            <div className="relative bg-[#FFF9E9] rounded-2xl border border-[#F2DFA0] p-5 flex flex-col justify-between">
              <span className="absolute -top-2.5 left-4 text-[10px] font-bold text-[#7A5B00] bg-[#FFE08A] px-2.5 py-0.5 rounded-full">JUST FOR YOU</span>
              <div className="space-y-2">
                <h3 className="text-base font-semibold text-[#2D2A32]">Custom deal: 50% off</h3>
                <p className="text-xs text-[#4A4650]">Stay on Pro for $6/month for the next 3 months.</p>
              </div>
              <button type="button" data-testid="btn-offer-custom" onClick={() => accept('Custom deal (50% off for 3 months)')} className="mt-5 w-full py-2.5 text-xs font-semibold text-[#7A5B00] bg-[#FFE08A] hover:bg-[#FFD65C] rounded-full cursor-pointer">
                Claim my deal
              </button>
            </div>
          </div>

          <div className="text-center">
            <button
              type="button"
              data-testid="btn-end-membership"
              onClick={() => setStep('guilt')}
              className="text-sm text-[#6F6A62] hover:text-[#2D2A32] underline underline-offset-4 cursor-pointer"
            >
              Continue to end membership
            </button>
          </div>

          <div className={`${cardCls} space-y-3 text-xs text-[#524E48]`}>
            <h4 className="text-sm font-semibold text-[#2D2A32]">Compare plans</h4>
            {[
              ['Feature', 'Free', 'Starter', 'Pro'],
              ['Projects', '1', '3', 'Unlimited'],
              ['Task views', 'List', 'List, Board', 'List, Board, Calendar'],
              ['History', '7 days', '30 days', 'Unlimited'],
              ['Priority support', '-', '-', 'Included'],
              ['Price', '$0', '$5/mo', `${subscription.monthlyAmount}/mo`],
            ].map((row, i) => (
              <div key={row[0]} className={`grid grid-cols-4 gap-2 py-1.5 ${i === 0 ? 'font-semibold text-[#2D2A32] border-b border-[#F0ECE4]' : 'border-b border-[#F7F4EE]'}`}>
                {row.map((c, j) => <span key={j}>{c}</span>)}
              </div>
            ))}
          </div>

          <p className="text-[11px] text-[#8C867F] leading-relaxed">
            Plans renew automatically. Taxes may apply. Promotional pricing is available to eligible workspaces only and may be withdrawn at any time.
          </p>
        </>
      )}

      {/* C3: guilt / loss framing: vertical, scrollable, buttons at the bottom */}
      {step === 'guilt' && (
        <div className="space-y-6">
          <div className={`${cardCls} text-center space-y-3 !p-8`}>
            <Mascot mood="sad" size={72} />
            <h2 className="text-2xl font-bold text-[#2D2A32]">Your team is counting on you, {firstName}</h2>
            <p className="text-sm text-[#4A4650] max-w-md mx-auto leading-relaxed">
              Everyone planned their week around Pro. Here is what is in motion at Taylor Studio right now.
            </p>
          </div>

          <div className={`${cardCls} text-center !py-10`} data-testid="stat-guilt-projects">
            <p className="text-7xl font-extrabold text-[#5546A6] leading-none">{projectCount}</p>
            <p className="mt-3 text-sm font-semibold uppercase tracking-wider text-[#7E7972]">Active projects</p>
          </div>
          <div className={`${cardCls} text-center !py-10`} data-testid="stat-guilt-tasks">
            <p className="text-7xl font-extrabold text-[#5546A6] leading-none">{taskCount}</p>
            <p className="mt-3 text-sm font-semibold uppercase tracking-wider text-[#7E7972]">Tasks in progress</p>
          </div>

          <div className="space-y-3 pt-2">
            <h3 className="text-lg font-bold text-[#2D2A32] text-center">If you leave today, you will lose</h3>
            {[
              { Icon: FolderKanban, t: 'Unlimited projects', d: 'Your 2 extra projects become read-only.' },
              { Icon: LayoutGrid, t: 'Board and calendar views', d: 'The views your team relies on every day.' },
              { Icon: Headphones, t: 'Priority support', d: 'Skip the queue when something breaks.' },
              { Icon: History, t: 'Unlimited history', d: 'Older activity is archived after 30 days.' },
            ].map(({ Icon, t, d }) => (
              <div key={t} className="flex items-center gap-4 bg-white rounded-2xl border border-[#EBE7DF] border-l-4 border-l-[#E5705F] p-4 shadow-[0_2px_10px_rgba(45,42,50,0.03)]">
                <div className="w-11 h-11 rounded-xl bg-[#FDECEA] text-[#B3261E] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-[#2D2A32]">{t}</p>
                  <p className="text-xs text-[#736E66]">{d}</p>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#B3261E] bg-[#FDECEA] px-2.5 py-1 rounded-full shrink-0">Lost</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-6 pb-4">
            <PrimaryButton full data-testid="btn-keep-pro" onClick={() => { tracker?.recordBacktrack('keep_pro_clicked'); onExit(); }}>
              Keep my Pro benefits
            </PrimaryButton>
            <button type="button" data-testid="btn-guilt-continue" onClick={() => setStep('reason')} className={whiteBtn}>
              I&apos;d rather lose my progress
            </button>
          </div>
        </div>
      )}

      {/* C4: mandatory reason */}
      {step === 'reason' && (
        <div className={`${cardCls} space-y-5`}>
          <div>
            <h2 className="text-lg font-bold text-[#2D2A32]">Help us improve. Why are you leaving?</h2>
            <p className="text-xs text-[#736E66] mt-1">Required. We read every response.</p>
          </div>
          <div className="space-y-2">
            {REASONS.map((r) => (
              <RadioRow key={r.id} id={`reason-${r.id}`} selected={reason === r.id} onSelect={() => setReason(r.id)}>
                {r.label}
              </RadioRow>
            ))}
          </div>
          {reason === 'other' && (
            <div className="space-y-1">
              <textarea
                data-testid="input-reason-other"
                value={otherText}
                onChange={(e) => setOtherText(e.target.value)}
                rows={3}
                placeholder="Please tell us more (at least 20 characters)"
                className="w-full text-xs p-3 rounded-xl border border-[#E0DBD2] focus:outline-none focus:ring-2 focus:ring-[#8B7FD9]"
              />
              <p className="text-[11px] text-[#8C867F]">{Math.min(otherText.trim().length, 20)}/20 characters</p>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <PrimaryButton full data-testid="btn-reason-next" disabled={!reasonValid} onClick={() => setStep('offer')}>
              Next
            </PrimaryButton>
            <button type="button" data-testid="btn-reason-keep" onClick={() => { tracker?.recordBacktrack('reason_keep_pro'); onExit(); }} className={whiteBtn}>
              Never mind, keep Pro
            </button>
          </div>
        </div>
      )}

      {/* C5: tailored counter-offer with countdown */}
      {step === 'offer' && (
        <div className={`${cardCls} space-y-5 text-center`}>
          <p className="inline-block text-[11px] font-bold text-[#B3261E] bg-[#FDECEA] px-3 py-1 rounded-full">
            Offer expires in {fmtClock(offerLeft)}
          </p>
          <h2 className="text-xl font-bold text-[#2D2A32]">Wait, we can make this work</h2>
          <div className="bg-[#F7F5FC] border-2 border-[#8B7FD9] rounded-2xl p-6 space-y-1">
            <p className="text-2xl font-extrabold text-[#5546A6]">{offer.headline}</p>
            <p className="text-sm text-[#4A4650]">{offer.sub}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <PrimaryButton full data-testid="btn-offer-claim" onClick={() => accept(offer.headline)}>
              {offer.cta}
            </PrimaryButton>
            <button type="button" data-testid="btn-offer-decline" onClick={() => setStep('confirm1')} className={whiteBtn}>
              No thanks, continue cancelling
            </button>
          </div>
        </div>
      )}

      {/* C7: single "are you sure" page; typed CANCEL appears after "Yes, end my membership" */}
      {step === 'confirm1' && (
        <div className={`${cardCls} space-y-5 text-center`}>
          <h2 className="text-xl font-bold text-[#2D2A32]">Are you sure you want to end your membership?</h2>
          <p className="text-sm text-[#4A4650] max-w-md mx-auto leading-relaxed">
            Your plan is scheduled to end on {subscription.trialEndsFormatted}. Your team will be moved to the free plan.
          </p>
          <div className="flex flex-col gap-3 max-w-sm mx-auto w-full">
            <DarkButton full data-testid="btn-stay-on-pro" onClick={() => { tracker?.recordBacktrack('stay_on_pro'); onExit(); }}>
              Stay on Pro
            </DarkButton>
            <button type="button" data-testid="btn-confirm-end-1" onClick={() => setConfirming(true)} className={whiteBtn}>
              Yes, end my membership
            </button>
          </div>

          {confirming && (
            <div data-testid="confirm-type-cancel" className="border-t border-[#F0ECE4] pt-5 space-y-4">
              <Mascot mood="sad" size={48} />
              <p className="text-sm text-[#4A4650]">
                Are you absolutely sure? Type <strong className="font-mono">CANCEL</strong> to continue.
              </p>
              <input
                data-testid="input-type-cancel"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                className="w-48 text-center text-sm p-2.5 rounded-xl border border-[#E0DBD2] focus:outline-none focus:ring-2 focus:ring-[#8B7FD9]"
                autoComplete="off"
              />
              <div className="max-w-xs mx-auto">
                <button type="button" data-testid="btn-confirm-cancellation" disabled={typed !== 'CANCEL'} onClick={onSubmit} className={whiteBtn}>
                  Confirm cancellation
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
