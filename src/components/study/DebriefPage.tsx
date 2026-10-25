import React from 'react';
import { CheckCircle2, Mail, ExternalLink, RefreshCw } from 'lucide-react';
import { STUDY_CONFIG } from '../../study.config';

interface DebriefPageProps {
  onRestartDemo?: () => void;
}

export const DebriefPage: React.FC<DebriefPageProps> = ({ onRestartDemo }) => {
  return (
    <div 
      id="page-debrief"
      data-testid="page-debrief"
      className="min-h-screen bg-[#FAF8F5] text-[#2D2A32] flex items-center justify-center p-6"
    >
      <div className="max-w-xl w-full bg-white rounded-2xl border border-[#EBE7DF] p-8 shadow-[0_4px_24px_rgba(45,42,50,0.04)] text-center space-y-6">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#F2EFFB] text-[#5546A6] flex items-center justify-center border border-[#DFDAF4]">
          <CheckCircle2 className="w-8 h-8 text-[#8B7FD9]" />
        </div>

        <div className="space-y-3">
          <h1 className="text-xl font-bold text-[#2D2A32]">
            Study Debriefing & Thank You
          </h1>
          <p 
            id="text-debrief-statement"
            data-testid="text-debrief-statement"
            className="text-sm text-[#4A4650] leading-relaxed max-w-md mx-auto"
          >
            This study compared two versions of a subscription flow. One of them used design techniques that make cancelling harder. Thank you for taking part.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EBE7DF] text-xs text-[#6F6A62] text-left space-y-2">
          <p className="font-semibold text-[#2D2A32]">Purpose of the Research</p>
          <p className="leading-relaxed">
            Your responses and interaction metrics help empirical researchers measure the cognitive friction, effort, and transparency differences between straightforward user interfaces and deceptive patterns in subscription management.
          </p>
          <div className="pt-2 flex items-center gap-1.5 text-[#5546A6] font-medium">
            <Mail className="w-3.5 h-3.5" />
            <span>Questions or feedback? Contact us at: </span>
            <a 
              href={`mailto:${STUDY_CONFIG.CONTACT_EMAIL}`}
              className="underline hover:text-[#3C2E85]"
            >
              {STUDY_CONFIG.CONTACT_EMAIL}
            </a>
          </div>
        </div>

        {/* Closing actions */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <p className="text-xs text-[#8C867F]">
            You may now safely close this browser tab.
          </p>
          {onRestartDemo && (
            <button
              onClick={onRestartDemo}
              className="px-4 py-2 text-xs font-medium text-[#4A4650] hover:text-[#2D2A32] bg-[#FAF8F5] hover:bg-[#F0ECE4] border border-[#D5D0C6] rounded-full transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Run another test session</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
