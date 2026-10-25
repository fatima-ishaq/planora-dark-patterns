import React, { useEffect, useRef } from 'react';

interface CancelConfirmDialogProps {
  isOpen: boolean;
  trialEndDate: string;
  onConfirmCancel: () => void;
  onKeepSubscription: () => void;
}

export const CancelConfirmDialog: React.FC<CancelConfirmDialogProps> = ({
  isOpen,
  trialEndDate,
  onConfirmCancel,
  onKeepSubscription,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onKeepSubscription();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onKeepSubscription]);

  if (!isOpen) return null;

  return (
    <div
      id="dialog-cancel-confirm"
      data-testid="dialog-cancel-confirm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-cancel-title"
      aria-describedby="dialog-cancel-description"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px] transition-opacity"
    >
      <div
        ref={dialogRef}
        className="w-full max-w-md bg-white rounded-2xl border border-[#E0DBD2] shadow-[0_10px_35px_rgba(45,42,50,0.12)] p-6 space-y-5"
      >
        {/* Plain Title & Description */}
        <div>
          <h3
            id="dialog-cancel-title"
            data-testid="dialog-cancel-title"
            className="text-base font-semibold text-[#2D2A32] mb-2"
          >
            Cancel subscription
          </h3>
          <p
            id="dialog-cancel-description"
            data-testid="dialog-cancel-description"
            className="text-sm text-[#4A4650] leading-relaxed"
          >
            Cancel your Pro trial? You will not be charged. You keep Pro access until {trialEndDate}. Your projects and tasks will be kept on the free plan.
          </p>
        </div>

        {/* Action Buttons: EQUAL size, style weight, and prominence */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <button
            id="btn-confirm-cancel-subscription"
            data-testid="btn-confirm-cancel-subscription"
            type="button"
            onClick={onConfirmCancel}
            className="w-full sm:flex-1 py-2.5 px-4 text-sm font-medium text-[#2D2A32] bg-white hover:bg-[#F5F2EB] border-2 border-[#2D2A32] rounded-full transition-colors duration-150 cursor-pointer text-center focus:outline-none focus:ring-2 focus:ring-[#8B7FD9] focus:ring-offset-2"
          >
            Cancel subscription
          </button>

          <button
            id="btn-keep-subscription"
            data-testid="btn-keep-subscription"
            type="button"
            onClick={onKeepSubscription}
            className="w-full sm:flex-1 py-2.5 px-4 text-sm font-medium text-[#2D2A32] bg-white hover:bg-[#F5F2EB] border-2 border-[#2D2A32] rounded-full transition-colors duration-150 cursor-pointer text-center focus:outline-none focus:ring-2 focus:ring-[#8B7FD9] focus:ring-offset-2"
          >
            Keep subscription
          </button>
        </div>
      </div>
    </div>
  );
};
