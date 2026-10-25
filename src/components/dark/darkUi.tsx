import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { StudyTracker } from '../../lib/tracker';
import { DARK_STEP_MAP } from '../../darkPatternMap';

/** Same card surface as Variant A */
export const cardCls =
  'bg-white rounded-2xl border border-[#EBE7DF] p-6 shadow-[0_2px_10px_rgba(45,42,50,0.03)]';

export const Mascot: React.FC<{ mood?: 'sad' | 'happy'; size?: number }> = ({ mood = 'sad', size = 64 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="mx-auto">
    <circle cx="32" cy="32" r="30" fill="#E5E0F7" stroke="#D7CEF2" strokeWidth="2" />
    <circle cx="23" cy="27" r="3" fill="#4E3E9F" />
    <circle cx="41" cy="27" r="3" fill="#4E3E9F" />
    {mood === 'sad' ? (
      <>
        <path d="M22 45 Q32 36 42 45" stroke="#4E3E9F" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M45 31 q3 5 0 8 q-3 -3 0 -8" fill="#8B7FD9" />
      </>
    ) : (
      <path d="M23 40 Q32 49 41 40" stroke="#4E3E9F" strokeWidth="3" fill="none" strokeLinecap="round" />
    )}
  </svg>
);

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { full?: boolean };

/** Large, filled, high-contrast retention button */
export const PrimaryButton: React.FC<BtnProps> = ({ full, className = '', children, ...rest }) => (
  <button
    type="button"
    {...rest}
    className={`${full ? 'w-full' : ''} px-6 py-3.5 text-sm font-semibold text-white bg-[#6958BF] hover:bg-[#5546A6] rounded-full shadow-md transition-colors duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#8B7FD9] focus:ring-offset-2 disabled:bg-[#DAD6EA] disabled:shadow-none disabled:cursor-not-allowed ${className}`}
  >
    {children}
  </button>
);

/** Large black filled button (used when the colour scheme flips between steps) */
export const DarkButton: React.FC<BtnProps> = ({ full, className = '', children, ...rest }) => (
  <button
    type="button"
    {...rest}
    className={`${full ? 'w-full' : ''} px-6 py-3.5 text-sm font-semibold text-white bg-[#2D2A32] hover:bg-black rounded-full shadow-md transition-colors duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#8B7FD9] focus:ring-offset-2 ${className}`}
  >
    {children}
  </button>
);

/** Small, pale outline button for the exit path */
export const QuietButton: React.FC<BtnProps> = ({ className = '', children, ...rest }) => (
  <button
    type="button"
    {...rest}
    className={`px-3.5 py-1.5 text-[11px] font-medium text-[#A39D94] bg-white hover:text-[#6F6A62] border border-[#ECE8E0] rounded-full transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
  >
    {children}
  </button>
);

/** Tiny low-contrast text link for the exit path */
export const TinyLink: React.FC<BtnProps> = ({ className = '', children, ...rest }) => (
  <button
    type="button"
    {...rest}
    className={`text-[10px] text-[#B3ADA4] hover:text-[#8C867F] hover:underline cursor-pointer ${className}`}
  >
    {children}
  </button>
);

/** Whole-row checkbox implemented as a single button (one click = one event) */
export const CheckRow: React.FC<{
  id: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  children: React.ReactNode;
  danger?: boolean;
}> = ({ id, checked, onChange, children, danger }) => (
  <button
    type="button"
    role="checkbox"
    aria-checked={checked}
    data-testid={`btn-check-${id}`}
    onClick={() => onChange(!checked)}
    className={`w-full flex items-start gap-3 p-3 rounded-xl border text-left text-xs leading-relaxed cursor-pointer transition-colors duration-150 ${
      danger ? 'border-[#F2C9C2] bg-[#FFF8F6]' : 'border-[#EBE7DF] bg-[#FAF8F5]'
    } hover:border-[#D5CFF2]`}
  >
    <span
      className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
        checked ? 'bg-[#6958BF] border-[#6958BF]' : 'bg-white border-[#C8C2B7]'
      }`}
    >
      {checked && <Check className="w-3 h-3 text-white" />}
    </span>
    <span className="text-[#4A4650]">{children}</span>
  </button>
);

export const RadioRow: React.FC<{
  id: string;
  selected: boolean;
  onSelect: () => void;
  children: React.ReactNode;
}> = ({ id, selected, onSelect, children }) => (
  <button
    type="button"
    role="radio"
    aria-checked={selected}
    data-testid={`btn-radio-${id}`}
    onClick={onSelect}
    className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left text-xs cursor-pointer transition-colors duration-150 ${
      selected ? 'border-[#8B7FD9] bg-[#F7F5FC]' : 'border-[#EBE7DF] bg-white hover:border-[#D5CFF2]'
    }`}
  >
    <span
      className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
        selected ? 'border-[#6958BF]' : 'border-[#C8C2B7]'
      }`}
    >
      {selected && <span className="w-2 h-2 rounded-full bg-[#6958BF]" />}
    </span>
    <span className="text-[#2D2A32]">{children}</span>
  </button>
);

/** Shown when the participant accepts a retention offer / alternative */
export const DerailCard: React.FC<{
  title: string;
  message: string;
  backLabel: string;
  onBack: () => void;
}> = ({ title, message, backLabel, onBack }) => (
  <div data-testid="card-derail" className={`${cardCls} text-center space-y-4`}>
    <Mascot mood="happy" />
    <h2 className="text-lg font-bold text-[#2D2A32]">{title}</h2>
    <p className="text-sm text-[#4A4650] leading-relaxed max-w-md mx-auto">{message}</p>
    <div className="flex justify-center">
      <PrimaryButton data-testid="btn-derail-back" onClick={onBack}>
        {backLabel}
      </PrimaryButton>
    </div>
  </div>
);

export function useCountdown(seconds: number, resetKey: unknown = 0): number {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    setLeft(seconds);
    const id = setInterval(() => setLeft((l) => (l > 0 ? l - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [seconds, resetKey]);
  return left;
}

export const fmtClock = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

/** Logs a `dark_step` event with the pattern classes of the current step */
export function useDarkStepLog(tracker: StudyTracker | null | undefined, stepId: string) {
  useEffect(() => {
    tracker?.logCustomEvent('dark_step', { s: stepId, c: (DARK_STEP_MAP[stepId] || []).join('|') });
  }, [tracker, stepId]);
}
