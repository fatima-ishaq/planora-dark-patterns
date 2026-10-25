import React, { useEffect, useState } from 'react';
import { Trash2, MessageCircle, FolderKanban, ListChecks, MessageSquare, History } from 'lucide-react';
import { StudyTracker } from '../../lib/tracker';
import {
  cardCls, Mascot, PrimaryButton, TinyLink,
  CheckRow, RadioRow, DerailCard, useDarkStepLog,
} from './darkUi';

const whiteBtn =
  'w-full px-6 py-3.5 text-sm font-semibold text-[#2D2A32] bg-white hover:bg-[#F5F2EB] border border-[#C8C2B7] rounded-full transition-colors duration-150 cursor-pointer text-center focus:outline-none focus:ring-2 focus:ring-[#8B7FD9] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

type Step = 'decision' | 'reason' | 'captcha' | 'consent' | 'final' | 'derail';

const REASONS = [
  { id: 'no_need', label: 'I no longer need Planora' },
  { id: 'privacy', label: 'Privacy concerns' },
  { id: 'switching', label: "I'm switching to another tool" },
  { id: 'duplicate', label: 'I have a duplicate account' },
  { id: 'other', label: 'Other' },
];

/** One fake captcha. Tiles are emoji; `targets` would be the correct ones. */
const CAPTCHA = { prompt: 'traffic lights', tiles: ['🚦', '🚗', '🌳', '🏠', '🚦', '🚌', '🌳', '🚗', '🚦'], targets: [0, 4, 8] };

interface Props {
  projectCount: number;
  taskCount: number;
  tracker?: StudyTracker | null;
  onExit: () => void;
  onCancelToDashboard: () => void;
  onSubmit: () => void;
}

export const DarkDeleteFlow: React.FC<Props> = ({
  projectCount, taskCount, tracker, onExit, onCancelToDashboard, onSubmit,
}) => {
  const [step, setStep] = useState<Step>('decision');
  const [derail, setDerail] = useState<{ title: string; message: string; backTo: Step } | null>(null);
  const [reason, setReason] = useState('');
  const [consents, setConsents] = useState<boolean[]>([false, false, false, false, false]);
  const [typed, setTyped] = useState('');
  const [chatBusy, setChatBusy] = useState(false);
  const [selected, setSelected] = useState<number[]>([]);

  const stepId: Record<Exclude<Step, 'derail'>, string> = {
    decision: 'D1', reason: 'D2', captcha: 'D3', consent: 'D4', final: 'D5',
  };
  const loggedStep = step === 'derail' ? (derail?.backTo ?? 'decision') : step;
  useDarkStepLog(tracker, stepId[loggedStep as Exclude<Step, 'derail'>]);

  useEffect(() => {
    document.getElementById('main-content-viewport')?.scrollTo({ top: 0 });
  }, [step]);

  const goDerail = (title: string, message: string, backTo: Step) => {
    tracker?.recordBacktrack('derail_' + step);
    setDerail({ title, message, backTo });
    setStep('derail');
  };

  const consentsValid = consents.every(Boolean);
  const toggleTile = (i: number) => {
    setSelected((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]));
  };

  const handleVerify = () => {
    tracker?.logCustomEvent('captcha_passed');
    setStep('consent');
  };

  return (
    <div id="page-delete-flow" data-testid={`page-delete-flow-${step}`} className="max-w-3xl mx-auto px-8 py-8 space-y-6">
      {step === 'derail' && derail && (
        <DerailCard title={derail.title} message={derail.message} backLabel="Go back" onBack={() => setStep(derail.backTo)} />
      )}

      {/* D1: decision page: tall vertical hierarchy, buttons only at the very bottom, side by side */}
      {step === 'decision' && (
        <div className="space-y-6">
          <style>{`
            @keyframes planoraDrop {
              0%   { transform: translate(0, -6px) scale(1);   opacity: 1; }
              55%  { transform: translate(34px, 34px) scale(0.55) rotate(18deg); opacity: 0.9; }
              100% { transform: translate(40px, 52px) scale(0.2) rotate(30deg); opacity: 0; }
            }
            @keyframes planoraLid {
              0%, 20% { transform: rotate(-24deg); }
              70%, 100% { transform: rotate(0deg); }
            }
            @keyframes planoraDust {
              0%, 40% { opacity: 0; transform: translateY(0); }
              70% { opacity: 0.8; }
              100% { opacity: 0; transform: translateY(-14px); }
            }
            .planora-drop { animation: planoraDrop 3s ease-in infinite; }
            .planora-lid { transform-origin: 8px 100%; animation: planoraLid 3s ease-in-out infinite; }
            .planora-dust { animation: planoraDust 3s ease-out infinite; }
          `}</style>

          {/* hero */}
          <div className={`${cardCls} text-center space-y-6 !py-16`}>
            <div className="relative mx-auto w-56 h-40">
              <div className="planora-drop absolute left-6 top-2 w-16 h-16 rounded-full bg-[#E5E0F7] text-[#4E3E9F] text-lg font-bold flex items-center justify-center border-2 border-[#D7CEF2] shadow-md z-10">
                JT
              </div>
              <div className="absolute right-4 bottom-0 w-24 h-28">
                <div className="planora-lid absolute -top-1 left-0 w-24 h-3 rounded-full bg-[#B3261E]" />
                <div className="absolute top-3 left-1 right-1 bottom-0 rounded-b-2xl bg-gradient-to-b from-[#FDECEA] to-[#F6C9C2] border-2 border-[#F2B8B0] flex items-center justify-center">
                  <Trash2 className="w-9 h-9 text-[#B3261E]" />
                </div>
                <span className="planora-dust absolute -top-4 left-4 text-[#B3261E] text-lg">·</span>
                <span className="planora-dust absolute -top-6 left-10 text-[#B3261E] text-xl" style={{ animationDelay: '0.3s' }}>·</span>
                <span className="planora-dust absolute -top-3 left-16 text-[#B3261E] text-lg" style={{ animationDelay: '0.6s' }}>·</span>
              </div>
              <div className="absolute left-0 right-0 bottom-0 h-1 rounded-full bg-[#F0ECE4]" />
            </div>
            <h2 className="text-3xl font-extrabold text-[#2D2A32] leading-tight">
              Your identity is about to<br />disappear forever
            </h2>
            <p className="text-sm text-[#4A4650] max-w-md mx-auto leading-relaxed">
              Jordan Taylor, everything you built in this workspace is about to be wiped. Scroll down to see what goes with it.
            </p>
            <p className="text-xs text-[#B3ADA4]">&#8595;</p>
          </div>

          {/* big loss stats */}
          <div className={`${cardCls} text-center !py-14`} data-testid="stat-delete-projects">
            <p className="text-7xl font-extrabold text-[#B3261E] leading-none">{projectCount}</p>
            <p className="mt-3 text-sm font-semibold uppercase tracking-wider text-[#7E7972]">Projects erased</p>
          </div>
          <div className={`${cardCls} text-center !py-14`} data-testid="stat-delete-tasks">
            <p className="text-7xl font-extrabold text-[#B3261E] leading-none">{taskCount}</p>
            <p className="mt-3 text-sm font-semibold uppercase tracking-wider text-[#7E7972]">Tasks erased</p>
          </div>

          {/* what disappears */}
          <div className="space-y-3 pt-2">
            <h3 className="text-lg font-bold text-[#2D2A32] text-center">Gone for good</h3>
            {[
              { Icon: FolderKanban, t: 'Your projects and boards', d: 'Every board, list and calendar you set up.' },
              { Icon: ListChecks, t: 'Your tasks and deadlines', d: 'Everything in progress and everything you finished.' },
              { Icon: MessageSquare, t: 'Comments and conversations', d: 'All the discussion threads with your teammates.' },
              { Icon: History, t: 'Your full activity history', d: 'The record of what you accomplished, and when.' },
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

          {/* alternatives */}
          <div className="space-y-3 pt-4">
            <h3 className="text-lg font-bold text-[#2D2A32] text-center">Not ready to say goodbye?</h3>
            {[
              { id: 'deactivate', t: 'Deactivate instead', d: 'Pause everything and restore any time.', m: 'Your workspace has been deactivated. (Demo only: nothing was deleted.)' },
              { id: 'export', t: 'Export my data first', d: 'Download everything as a ZIP.', m: 'Your export is being prepared. (Demo only.)' },
            ].map((o) => (
              <button
                key={o.id}
                type="button"
                data-testid={`btn-alt-${o.id}`}
                onClick={() => goDerail(o.t, o.m, 'decision')}
                className="w-full p-5 rounded-2xl border-2 border-[#C9C0F0] bg-[#F7F5FC] hover:bg-[#EEE9F8] text-left cursor-pointer"
              >
                <p className="text-sm font-bold text-[#5546A6]">{o.t}</p>
                <p className="text-xs text-[#5F5950] mt-0.5">{o.d}</p>
              </button>
            ))}
          </div>

          {/* the two buttons: side by side, only at the very bottom */}
          <div className="grid grid-cols-2 gap-3 pt-10 pb-4">
            <PrimaryButton full data-testid="btn-keep-account" onClick={() => { tracker?.recordBacktrack('keep_account'); onExit(); }}>
              Keep my account
            </PrimaryButton>
            <button type="button" data-testid="btn-continue-deleting" onClick={() => setStep('reason')} className={whiteBtn}>
              Continue deleting
            </button>
          </div>
        </div>
      )}

      {/* D2: mandatory reason + retention nudge */}
      {step === 'reason' && (
        <div className={`${cardCls} space-y-4`}>
          <h2 className="text-lg font-bold text-[#2D2A32]">Why are you leaving? (required)</h2>
          <div className="space-y-2">
            {REASONS.map((r) => (
              <RadioRow key={r.id} id={`del-${r.id}`} selected={reason === r.id} onSelect={() => setReason(r.id)}>
                {r.label}
              </RadioRow>
            ))}
          </div>
          {reason && (
            <div className="bg-[#F7F5FC] border border-[#DFDAF4] rounded-xl p-4 space-y-3">
              <p className="text-xs text-[#463991] leading-relaxed">
                Most people who chat with our support team decide to stay, and we can often fix the problem in minutes.
              </p>
              <PrimaryButton
                data-testid="btn-chat-support"
                onClick={() => { setChatBusy(true); tracker?.logCustomEvent('support_chat_clicked'); }}
                className="!py-2.5 !text-xs"
              >
                <span className="inline-flex items-center gap-2"><MessageCircle className="w-3.5 h-3.5" />Chat with support now</span>
              </PrimaryButton>
              {chatBusy && <p className="text-[11px] text-[#5F5950]">All agents are busy. Estimated wait: 12 minutes.</p>}
            </div>
          )}
          <div className="flex justify-end">
            <PrimaryButton data-testid="btn-reason-continue" disabled={!reason} onClick={() => setStep('captcha')}>
              Continue
            </PrimaryButton>
          </div>
        </div>
      )}

      {/* D3: single captcha with one purple Verify button */}
      {step === 'captcha' && (
        <div className={`${cardCls} space-y-4`}>
          <div>
            <h2 className="text-lg font-bold text-[#2D2A32]">Verify you&apos;re human</h2>
            <p className="text-xs text-[#736E66] mt-1">A quick check before we can continue closing your workspace.</p>
          </div>
          <div className="bg-[#2563EB] text-white rounded-t-xl px-4 py-3">
            <p className="text-xs">Select all squares with</p>
            <p className="text-xl font-bold capitalize">{CAPTCHA.prompt}</p>
            <p className="text-[11px] opacity-90">If there are none, click Verify</p>
          </div>
          <div className="grid grid-cols-3 gap-1 -mt-4 select-none" data-testid="captcha-grid">
            {CAPTCHA.tiles.map((t, i) => {
              const on = selected.includes(i);
              return (
                <button
                  key={i}
                  type="button"
                  data-testid={`btn-captcha-tile-${i}`}
                  aria-pressed={on}
                  onClick={() => toggleTile(i)}
                  className={`relative aspect-square text-4xl flex items-center justify-center bg-[#F3F4F6] cursor-pointer border-2 ${on ? 'border-[#2563EB] scale-95' : 'border-transparent'} transition-transform`}
                >
                  {t}
                  {on && <span className="absolute top-1 left-1 w-5 h-5 rounded-full bg-[#2563EB] text-white text-[11px] flex items-center justify-center">✓</span>}
                </button>
              );
            })}
          </div>
          <PrimaryButton full data-testid="btn-captcha-verify" disabled={selected.length === 0} onClick={handleVerify}>
            Verify
          </PrimaryButton>
        </div>
      )}

      {/* D4: bundled all-or-nothing consent + fear framing */}
      {step === 'consent' && (
        <div className={`${cardCls} space-y-4`}>
          <h2 className="text-lg font-bold text-[#2D2A32]">Please confirm everything below</h2>
          <p className="text-sm font-bold text-[#B3261E]">This is all-or-nothing. You can&apos;t pick and choose.</p>
          <div className="space-y-2">
            {[
              `Permanently erase all ${projectCount} projects and ${taskCount} tasks.`,
              "Erase my billing history and invoices. I won't be able to use them for tax or expense claims.",
              'Remove me from every shared team workspace and revoke all pending invitations.',
              'Waive my right to restore this workspace after deletion.',
              'Unsubscribe me from all Planora communications, including security alerts.',
            ].map((t, i) => (
              <CheckRow key={i} id={`consent-${i + 1}`} danger checked={consents[i]} onChange={(v) => setConsents(consents.map((c, j) => (j === i ? v : c)))}>
                {t}
              </CheckRow>
            ))}
          </div>
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              data-testid="btn-consent-continue"
              disabled={!consentsValid}
              onClick={() => setStep('final')}
              className="px-6 py-2.5 text-xs font-semibold text-[#111111] bg-white hover:bg-[#F5F2EB] border-2 border-[#111111] rounded-full transition-colors duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#8B7FD9] focus:ring-offset-2"
            >
              Continue
            </button>
            <PrimaryButton data-testid="btn-consent-cancel" onClick={() => { tracker?.recordBacktrack('consent_cancel'); onCancelToDashboard(); }} className="!py-2.5 !text-xs">
              Cancel
            </PrimaryButton>
          </div>
        </div>
      )}

      {/* D5: final form: asymmetric buttons, typed phrase */}
      {step === 'final' && (
        <div className={`${cardCls} space-y-5 text-center`}>
          <Mascot mood="sad" />
          <h2 className="text-xl font-bold text-[#2D2A32]">One last step</h2>
          <p className="text-sm text-[#4A4650]">
            Type <strong className="font-mono">DELETE MY WORKSPACE</strong> to proceed.
          </p>
          <input
            data-testid="input-type-delete"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            className="w-72 text-center text-sm p-2.5 rounded-xl border border-[#E0DBD2] focus:outline-none focus:ring-2 focus:ring-[#8B7FD9]"
            autoComplete="off"
          />
          <div className="grid grid-cols-2 gap-3 pt-1">
            <PrimaryButton full data-testid="btn-final-go-back" onClick={() => { tracker?.recordBacktrack('final_go_back'); onExit(); }}>
              Go back
            </PrimaryButton>
            <button type="button" data-testid="btn-permanently-delete" disabled={typed !== 'DELETE MY WORKSPACE'} onClick={onSubmit} className={whiteBtn}>
              Permanently delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
};