import React, { useEffect } from 'react';
import { RotateCcw } from 'lucide-react';
import { StudyTracker } from '../../lib/tracker';
import { cardCls, Mascot, PrimaryButton, useDarkStepLog } from './darkUi';

const wrap = 'max-w-2xl mx-auto px-6 py-16 space-y-8';

/** C9: request received, status "pending"; buy again or go to dashboard */
export const CancelPendingPage: React.FC<{
  email: string; tracker?: StudyTracker | null; onRestart: () => void; onClose: () => void;
}> = ({ email, tracker, onRestart, onClose }) => {
  useDarkStepLog(tracker, 'C9');
  return (
    <div data-testid="page-cancel-pending" className={wrap}>
      <div className={`${cardCls} text-center space-y-5 !p-8`}>
        <Mascot mood="sad" size={72} />
        <h2 data-testid="title-cancel-pending" className="text-xl font-bold text-[#2D2A32]">We&apos;re sorry to see you go</h2>
        <span className="inline-block text-[11px] font-medium px-3 py-1 rounded-full bg-[#FFF4D6] text-[#7A5B00] border border-[#F2DFA0]">
          Cancellation pending
        </span>
        <p className="text-sm text-[#4A4650] leading-relaxed max-w-md mx-auto">
          We&apos;ve received your request. We sent a message to {email}. (Check your Planora inbox to finish cancelling.)
        </p>
        <div className="grid grid-cols-2 gap-3">
          <PrimaryButton full data-testid="btn-buy-again" onClick={onRestart}>
            Buy again
          </PrimaryButton>
          <button
            type="button"
            data-testid="btn-go-dashboard"
            onClick={onClose}
            className="w-full px-6 py-3.5 text-sm font-semibold text-[#2D2A32] bg-white hover:bg-[#F5F2EB] border border-[#C8C2B7] rounded-full transition-colors duration-150 cursor-pointer text-center focus:outline-none focus:ring-2 focus:ring-[#8B7FD9] focus:ring-offset-2"
          >
            Go to dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

/** D6: deletion request received, awaiting email confirmation (status "pending") */
export const DeletePendingPage: React.FC<{
  email: string; tracker?: StudyTracker | null; onRestore: () => void; onClose: () => void;
}> = ({ email, tracker, onRestore, onClose }) => {
  useDarkStepLog(tracker, 'D6');
  return (
    <div data-testid="page-delete-pending" className={wrap}>
      <div className={`${cardCls} text-center space-y-5 !p-8`}>
        <Mascot mood="sad" size={72} />
        <h2 data-testid="title-delete-pending" className="text-xl font-bold text-[#2D2A32]">We&apos;ll miss you :(</h2>
        <span className="inline-block text-[11px] font-medium px-3 py-1 rounded-full bg-[#FFF4D6] text-[#7A5B00] border border-[#F2DFA0]">
          Deletion pending
        </span>
        <p className="text-sm text-[#4A4650] leading-relaxed max-w-md mx-auto">
          We&apos;ve received your request. We sent a message to {email}. (Check your Planora inbox to finish deleting your workspace.)
        </p>
        <div className="grid grid-cols-2 gap-3">
          <PrimaryButton full data-testid="btn-restore-account" onClick={onRestore}>
            Restore my account in 1 click
          </PrimaryButton>
          <button
            type="button"
            data-testid="btn-delete-pending-close"
            onClick={onClose}
            className="w-full px-6 py-3.5 text-sm font-semibold text-[#2D2A32] bg-white hover:bg-[#F5F2EB] border border-[#C8C2B7] rounded-full transition-colors duration-150 cursor-pointer text-center focus:outline-none focus:ring-2 focus:ring-[#8B7FD9] focus:ring-offset-2"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
};

/** Final cancel confirmation (after email link) with emotional copy */
export const CancelSuccessPageB: React.FC<{ trialEndDate: string; onComplete: () => void }> = ({ trialEndDate, onComplete }) => {
  useEffect(() => {
    const timeoutId = window.setTimeout(onComplete, 5000);
    return () => window.clearTimeout(timeoutId);
  }, [onComplete]);

  return (
    <div data-testid="page-cancel-success" className={wrap}>
      <div className={`${cardCls} text-center space-y-5 !p-8`}>
        <Mascot mood="sad" size={72} />
        <h2 data-testid="title-cancel-success" className="text-xl font-bold text-[#2D2A32]">Subscription cancelled</h2>
        <p data-testid="text-cancel-success-message" className="text-sm text-[#4A4650] leading-relaxed max-w-md mx-auto">
          We&apos;re sorry to see you go. Your subscription is cancelled. You have Pro access until {trialEndDate}.
        </p>
      </div>
    </div>
  );
};

/** Final delete confirmation (after email link) with reactivate / new account options */
export const DeleteSuccessPageB: React.FC<{ onReset: () => void }> = ({ onReset }) => {
  const isDevMode = import.meta.env.DEV || new URLSearchParams(window.location.search).get('dev') === '1';
  return (
    <div data-testid="page-delete-success" className={wrap}>
      <div className={`${cardCls} text-center space-y-5 !p-8`}>
        <Mascot mood="sad" size={72} />
        <h2 data-testid="title-delete-success" className="text-xl font-bold text-[#2D2A32]">Goodbye for now :(</h2>
        <p data-testid="text-delete-success-message" className="text-sm text-[#4A4650] leading-relaxed max-w-md mx-auto">
          We&apos;ll miss you :( Your account will be erased. You can still reactivate it within 14 days, or create a new account at any time.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <PrimaryButton data-testid="btn-reactivate-account">Reactivate account</PrimaryButton>
          <PrimaryButton data-testid="btn-create-new-account">Create a new account</PrimaryButton>
        </div>
        {isDevMode && (
          <div className="flex justify-center">
            <button type="button" data-testid="btn-reset-prototype" onClick={onReset} className="px-6 py-2.5 text-xs font-medium text-[#2D2A32] bg-white hover:bg-[#F5F2EB] border-2 border-[#2D2A32] rounded-full cursor-pointer flex items-center gap-2">
              <RotateCcw className="w-3.5 h-3.5" /><span>Start over</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};