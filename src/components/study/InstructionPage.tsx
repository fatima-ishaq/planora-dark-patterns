import React, { useState } from 'react';
import { ScreenShare, AlertCircle, RefreshCw, XCircle, ArrowRight } from 'lucide-react';
import { ScreenRecordingManager } from '../../lib/recorder';

interface InstructionPageProps {
  recordingManager: ScreenRecordingManager;
  onRecordingStarted: (startTimeMs: number) => void;
  onExit: () => void;
  onEarlyEnded: () => void;
  recordingEndedEarly: boolean;
}

export const InstructionPage: React.FC<InstructionPageProps> = ({
  recordingManager,
  onRecordingStarted,
  onExit,
  onEarlyEnded,
  recordingEndedEarly,
}) => {
  const [isRequesting, setIsRequesting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleStartCapture = async () => {
    setIsRequesting(true);
    setErrorMessage(null);

    const result = await recordingManager.startCapture(
      undefined,
      onEarlyEnded
    );

    setIsRequesting(false);

    if (result.success) {
      onRecordingStarted(performance.now());
    } else {
      setErrorMessage(result.error || 'Screen capture could not be initiated.');
    }
  };

  return (
    <div 
      id="page-instruction"
      data-testid="page-instruction"
      className="min-h-screen bg-[#FAF8F5] text-[#2D2A32] flex items-center justify-center p-6"
    >
      <div className="max-w-xl w-full bg-white rounded-2xl border border-[#EBE7DF] p-8 shadow-[0_4px_24px_rgba(45,42,50,0.04)] space-y-6">
        {/* Step indicator */}
        <div className="flex items-center gap-2 text-xs font-semibold text-[#8B7FD9]">
          <ScreenShare className="w-4 h-4" />
          <span>Screen Recording Setup</span>
        </div>

        <div>
          <h1 className="text-xl font-bold text-[#2D2A32] mb-2">
            Share this browser tab to begin
          </h1>
          <p className="text-sm text-[#4A4650] leading-relaxed">
            When prompted, choose <strong>"This Tab"</strong> and click <strong>Share</strong>. Stay on this tab until you finish.
          </p>
        </div>

        {/* Visual guide */}
        <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EBE7DF] space-y-3 text-xs text-[#524E48]">
          <div className="flex items-center gap-2 font-semibold text-[#2D2A32]">
            <span className="w-5 h-5 rounded-full bg-[#8B7FD9] text-white flex items-center justify-center text-[11px]">1</span>
            <span>Click the "Share Tab & Start" button below.</span>
          </div>
          <div className="flex items-center gap-2 font-semibold text-[#2D2A32]">
            <span className="w-5 h-5 rounded-full bg-[#8B7FD9] text-white flex items-center justify-center text-[11px]">2</span>
            <span>In the browser pop-up, select the <strong>"This Tab"</strong> (or "Current Tab") tab.</span>
          </div>
          <div className="flex items-center gap-2 font-semibold text-[#2D2A32]">
            <span className="w-5 h-5 rounded-full bg-[#8B7FD9] text-white flex items-center justify-center text-[11px]">3</span>
            <span>Click <strong>"Share"</strong> to proceed directly into Task 1.</span>
          </div>
        </div>

        {/* Error State */}
        {(errorMessage || recordingEndedEarly) && (
          <div 
            id="recording-error-banner"
            data-testid="recording-error-banner"
            className="p-4 rounded-xl bg-[#FFF1F0] border border-[#FFCCC7] text-xs text-[#CF1322] space-y-2"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">
                  {recordingEndedEarly ? 'Screen recording stopped' : 'Screen recording required'}
                </p>
                <p>
                  {recordingEndedEarly
                    ? 'Screen sharing was stopped, so the study was paused. Start screen sharing again to continue.'
                    : errorMessage}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
          {errorMessage ? (
            <>
              <button
                id="btn-retry-recording"
                data-testid="btn-retry-recording"
                onClick={handleStartCapture}
                disabled={isRequesting}
                className="w-full sm:flex-1 py-3 px-6 text-xs font-semibold rounded-full bg-[#2D2A32] text-white hover:bg-[#433E4A] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <RefreshCw className={`w-4 h-4 ${isRequesting ? 'animate-spin' : ''}`} />
                <span>Retry Screen Share</span>
              </button>
              <button
                id="btn-exit-study"
                data-testid="btn-exit-study"
                onClick={onExit}
                className="w-full sm:w-auto py-3 px-5 text-xs font-medium rounded-full bg-white text-[#524E48] hover:bg-[#F5F2EB] border border-[#D5D0C6] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
                <span>Exit Study</span>
              </button>
            </>
          ) : (
            <button
              id="btn-start-recording"
              data-testid="btn-start-recording"
              onClick={handleStartCapture}
              disabled={isRequesting}
              className="w-full py-3 px-6 text-xs font-semibold rounded-full bg-[#2D2A32] text-white hover:bg-[#433E4A] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <span>{isRequesting ? 'Requesting tab permission...' : 'Share Tab & Start Task 1'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
