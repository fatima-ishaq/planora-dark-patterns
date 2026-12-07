import React, { useState } from 'react';
import { ShieldCheck, Video, MousePointerClick, Laptop, ArrowRight } from 'lucide-react';
import { STUDY_CONFIG } from '../../study.config';

interface ConsentPageProps {
  onConsentGiven: () => void;
}

export const ConsentPage: React.FC<ConsentPageProps> = ({ onConsentGiven }) => {
  const [agreed, setAgreed] = useState(false);

  return (
    <div 
      id="page-consent"
      data-testid="page-consent"
      className="min-h-screen bg-[#FAF8F5] text-[#2D2A32] flex items-center justify-center p-6"
    >
      <div className="max-w-xl w-full bg-white rounded-2xl border border-[#EBE7DF] p-8 shadow-[0_4px_24px_rgba(45,42,50,0.04)] space-y-6">
        {/* Header */}
        <div className="space-y-2 border-b border-[#F0ECE4] pb-5">
          <div className="flex items-center gap-2.5 text-[#8B7FD9]">
            <ShieldCheck className="w-5 h-5 text-[#8B7FD9]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[#695CB8]">
              Academic Research Study
            </span>
          </div>
          <h1 className="text-xl font-bold text-[#2D2A32]">
            {STUDY_CONFIG.STUDY_NAME}
          </h1>
          <p className="text-xs text-[#706B62] leading-relaxed">
            Thank you for considering participation in this usability research study evaluating interactive user interfaces.
          </p>
        </div>

        {/* Study Details */}
        <div className="space-y-3.5 text-xs text-[#4A4650] leading-relaxed">
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE6DE]">
            <Video className="w-4 h-4 text-[#8B7FD9] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#2D2A32]">Browser Tab Screen Recording</p>
              <p className="text-[#69645C]">
                This study records the visual contents of this single browser tab, including video of your interactions, mouse movement, and clicks. No webcam or microphone will be accessed.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE6DE]">
            <Laptop className="w-4 h-4 text-[#8B7FD9] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#2D2A32]">Device Requirements</p>
              <p className="text-[#69645C]">
                Please complete this study on a laptop or desktop computer using Google Chrome or Microsoft Edge. Mobile browsers are not supported.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE6DE]">
            <MousePointerClick className="w-4 h-4 text-[#8B7FD9] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#2D2A32]">Privacy & Synthetic Data</p>
              <p className="text-[#69645C]">
                The workspace uses simulated mock data. Do not enter any real personal information, passwords, or payment details. All session logs and tab recordings are stored securely in encrypted research storage.
              </p>
            </div>
          </div>
        </div>

        {/* Terms notice */}
        <div className="text-xs text-[#756F67] space-y-1.5 p-3 rounded-xl bg-[#F7F5F0]">
          <p>
            Participation is entirely voluntary. You may stop at any point without penalty by closing your browser tab. If you have questions about the study, you may contact any member of the research team:
          </p>
          <ul className="space-y-1">
            {STUDY_CONFIG.CONTACTS.map((contact) => (
              <li key={contact.email}>
                <span className="font-medium text-[#524E48]">
                  {contact.name}, {contact.affiliation}:{' '}
                </span>
                <a
                  href={`mailto:${contact.email}`}
                  className="underline font-medium text-[#594BA4]"
                >
                  {contact.email}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Consent Checkbox */}
        <div className="pt-2 border-t border-[#F0ECE4] space-y-4">
          <label 
            htmlFor="chk-consent"
            className="flex items-start gap-3 text-xs text-[#2D2A32] cursor-pointer select-none"
          >
            <input
              type="checkbox"
              id="chk-consent"
              data-testid="chk-consent"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-[#C4BDB3] text-[#8B7FD9] focus:ring-[#8B7FD9]"
            />
            <span>
              I understand that this browser tab will be screen-recorded and interaction data will be collected for research purposes. I agree to participate.
            </span>
          </label>

          <button
            id="btn-consent-start"
            data-testid="btn-consent-start"
            disabled={!agreed}
            onClick={onConsentGiven}
            className={`w-full py-3 px-6 text-xs font-semibold rounded-full flex items-center justify-center gap-2 transition-all duration-150 ${
              agreed
                ? 'bg-[#2D2A32] text-white hover:bg-[#433E4A] cursor-pointer shadow-sm'
                : 'bg-[#E5E1D8] text-[#8A847C] cursor-not-allowed'
            }`}
          >
            <span>Start Study</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
