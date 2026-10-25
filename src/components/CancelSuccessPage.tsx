import React, { useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';

interface CancelSuccessPageProps {
  trialEndDate: string;
  onComplete: () => void;
}

export const CancelSuccessPage: React.FC<CancelSuccessPageProps> = ({
  trialEndDate, onComplete,
}) => {
  useEffect(() => {
    const timeoutId = window.setTimeout(onComplete, 5000);
    return () => window.clearTimeout(timeoutId);
  }, [onComplete]);

  return (
    <div 
      id="page-cancel-success"
      data-testid="page-cancel-success"
      className="max-w-2xl mx-auto px-6 py-16 space-y-8"
    >
      <div className="bg-white rounded-2xl border border-[#EBE7DF] p-8 shadow-[0_4px_20px_rgba(45,42,50,0.04)] text-center space-y-6">
        {/* Soft, neutral success icon */}
        <div 
          id="icon-cancel-success"
          data-testid="icon-cancel-success"
          className="w-14 h-14 mx-auto rounded-2xl bg-[#F2EFFB] text-[#5546A6] flex items-center justify-center border border-[#DFDAF4]"
        >
          <CheckCircle2 className="w-7 h-7" />
        </div>

        {/* Exact specified copy */}
        <div className="space-y-3">
          <h2 
            id="title-cancel-success"
            data-testid="title-cancel-success"
            className="text-xl font-bold text-[#2D2A32]"
          >
            Subscription cancelled
          </h2>
          <p 
            id="text-cancel-success-message"
            data-testid="text-cancel-success-message"
            className="text-sm text-[#4A4650] leading-relaxed max-w-md mx-auto"
          >
            Your subscription is cancelled. You will not be charged. You have Pro access until {trialEndDate}.
          </p>
        </div>

        {/* Status card */}
        <div className="p-4 bg-[#FAF8F5] rounded-xl border border-[#EBE7DF] text-xs text-[#5E5950] text-left space-y-1.5">
          <p className="font-semibold text-[#2D2A32]">Next steps:</p>
          <p>
            Your projects and tasks remain completely safe. After {trialEndDate}, your account will transition to the free plan with no charges.
          </p>
        </div>

      </div>
    </div>
  );
};
