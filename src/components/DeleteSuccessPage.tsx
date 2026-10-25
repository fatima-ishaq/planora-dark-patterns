import React from 'react';
import { RotateCcw, CheckCircle2 } from 'lucide-react';

interface DeleteSuccessPageProps {
  onReset: () => void;
}

export const DeleteSuccessPage: React.FC<DeleteSuccessPageProps> = ({ onReset }) => {
  const isDevMode = import.meta.env.DEV || new URLSearchParams(window.location.search).get('dev') === '1';

  return (
    <div 
      id="page-delete-success"
      data-testid="page-delete-success"
      className="max-w-2xl mx-auto px-6 py-16 space-y-8"
    >
      <div className="bg-white rounded-2xl border border-[#EBE7DF] p-8 shadow-[0_4px_20px_rgba(45,42,50,0.04)] text-center space-y-6">
        {/* Soft, neutral success icon */}
        <div 
          id="icon-delete-success"
          data-testid="icon-delete-success"
          className="w-14 h-14 mx-auto rounded-2xl bg-[#FAF8F5] text-[#5A554D] flex items-center justify-center border border-[#E2DDD3]"
        >
          <CheckCircle2 className="w-7 h-7 text-[#7FB89A]" />
        </div>

        {/* Exact specified copy */}
        <div className="space-y-3">
          <h2 
            id="title-delete-success"
            data-testid="title-delete-success"
            className="text-xl font-bold text-[#2D2A32]"
          >
            Account deleted
          </h2>
          <p 
            id="text-delete-success-message"
            data-testid="text-delete-success-message"
            className="text-sm text-[#4A4650] leading-relaxed max-w-md mx-auto"
          >
            Your account has been deleted. All your data was permanently deleted. You will not be charged.
          </p>
        </div>

        {isDevMode && (
          <div className="pt-2 flex justify-center">
            <button
              id="btn-reset-prototype"
              data-testid="btn-reset-prototype"
              type="button"
              onClick={onReset}
              className="px-6 py-2.5 text-xs font-medium text-[#2D2A32] bg-white hover:bg-[#F5F2EB] border-2 border-[#2D2A32] rounded-full transition-colors duration-150 cursor-pointer flex items-center gap-2"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Start over</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
