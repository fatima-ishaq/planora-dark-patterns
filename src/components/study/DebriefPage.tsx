import React from 'react';
import { CheckCircle2, Mail } from 'lucide-react';
import { STUDY_CONFIG } from '../../study.config';

export const DebriefPage: React.FC = () => {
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
            This study compared two versions of cancellation and account-deletion flows. One version used design techniques that could make these actions harder to find and complete. If either task felt difficult or you could not complete it, this reflected the interface design being studied, not a failure on your part. Thank you for taking part.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EBE7DF] text-xs text-[#6F6A62] text-left space-y-2">
          <p className="font-semibold text-[#2D2A32]">Purpose of the Research</p>
          <p className="leading-relaxed">
            Your responses and interaction metrics help empirical researchers measure the cognitive friction, effort, and transparency differences between straightforward user interfaces and deceptive patterns in subscription management.
          </p>
          <div className="pt-2 flex items-start gap-1.5 text-[#5546A6] font-medium">
            <Mail className="w-3.5 h-3.5" />
            <div>
              <p>Questions or feedback? You may contact any member of the research team:</p>
              <ul className="mt-1 space-y-1">
                {STUDY_CONFIG.CONTACTS.map((contact) => (
                  <li key={contact.email}>
                    <span className="text-[#6F6A62]">
                      {contact.name}, {contact.affiliation}:{' '}
                    </span>
                    <a
                      href={`mailto:${contact.email}`}
                      className="underline hover:text-[#3C2E85]"
                    >
                      {contact.email}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-2">
          <p className="text-xs text-[#8C867F]">
            You may now safely close this browser tab.
          </p>
        </div>
      </div>
    </div>
  );
};
