import React from 'react';
import { CheckCircle2, ArrowLeft, LayoutDashboard } from 'lucide-react';
import { ViewType, SettingsTabType } from '../types';

interface CancelSuccessPageProps {
  trialEndDate: string;
  onNavigateSettings: (tab: SettingsTabType) => void;
  onNavigate: (view: ViewType) => void;
}

export const CancelSuccessPage: React.FC<CancelSuccessPageProps> = ({
  trialEndDate,
  onNavigateSettings,
  onNavigate,
}) => {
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

        {/* Navigation options */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            id="btn-cancel-success-return"
            data-testid="btn-cancel-success-return"
            onClick={() => onNavigateSettings('billing')}
            className="w-full sm:w-auto px-6 py-2.5 text-xs font-medium text-[#2D2A32] bg-white hover:bg-[#F5F2EB] border-2 border-[#2D2A32] rounded-full transition-colors duration-150 cursor-pointer flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to billing</span>
          </button>

          <button
            id="btn-cancel-success-dashboard"
            data-testid="btn-cancel-success-dashboard"
            onClick={() => onNavigate('dashboard')}
            className="w-full sm:w-auto px-6 py-2.5 text-xs font-medium text-[#4A4650] hover:text-[#2D2A32] bg-[#FAF8F5] hover:bg-[#F0ECE4] border border-[#DDD8CE] rounded-full transition-colors duration-150 cursor-pointer flex items-center justify-center gap-2"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Go to dashboard</span>
          </button>
        </div>
      </div>
    </div>
  );
};
