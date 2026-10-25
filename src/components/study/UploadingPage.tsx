import React, { useEffect, useState } from 'react';
import { UploadCloud, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { uploadRecordingBlob } from '../../lib/supabase';

interface UploadingPageProps {
  sessionId: string;
  recordingBlob: Blob | null;
  recordingSegments?: Blob[];
  onUploadComplete: () => void;
}

export const UploadingPage: React.FC<UploadingPageProps> = ({
  sessionId,
  recordingBlob,
  recordingSegments,
  onUploadComplete,
}) => {
  const [progress, setProgress] = useState(10);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Block leaving until upload completes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = 'Please wait until your session data and recording upload finishes.';
      return e.returnValue;
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  const handleUpload = async () => {
    const recordings = recordingSegments?.length
      ? recordingSegments
      : recordingBlob
        ? [recordingBlob]
        : [];
    if (recordings.length === 0) {
      // If no blob was recorded, proceed to survey directly
      onUploadComplete();
      return;
    }

    setIsUploading(true);
    setError(null);
    setProgress(20);

    const timer = setInterval(() => {
      setProgress((prev) => (prev < 90 ? prev + 15 : prev));
    }, 400);

    let uploadError: Error | null = null;
    for (let index = 0; index < recordings.length; index += 1) {
      const result = await uploadRecordingBlob(
        sessionId,
        recordings[index],
        (progress) => setProgress(Math.round(((index + progress / 100) / recordings.length) * 100)),
        recordingSegments?.length ? `task_${index + 1}` : undefined,
      );
      if (result.error) {
        uploadError = result.error;
        break;
      }
    }

    clearInterval(timer);
    setIsUploading(false);

    if (uploadError) {
      setError(uploadError.message || 'Failed to upload session recording.');
    } else {
      setProgress(100);
      setTimeout(() => {
        onUploadComplete();
      }, 700);
    }
  };

  useEffect(() => {
    handleUpload();
  }, []);

  return (
    <div 
      id="page-uploading"
      data-testid="page-uploading"
      className="min-h-screen bg-[#FAF8F5] text-[#2D2A32] flex items-center justify-center p-6"
    >
      <div className="max-w-md w-full bg-white rounded-2xl border border-[#EBE7DF] p-8 shadow-[0_4px_24px_rgba(45,42,50,0.04)] text-center space-y-6">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#F2EFFB] text-[#5546A6] flex items-center justify-center border border-[#DFDAF4]">
          {error ? (
            <AlertCircle className="w-8 h-8 text-[#E11D48]" />
          ) : progress === 100 ? (
            <CheckCircle2 className="w-8 h-8 text-[#10B981]" />
          ) : (
            <UploadCloud className="w-8 h-8 text-[#8B7FD9] animate-pulse" />
          )}
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-bold text-[#2D2A32]">
            {error ? 'Upload Encountered an Issue' : progress === 100 ? 'Recording Uploaded' : 'Saving Session Recording'}
          </h2>
          <p className="text-xs text-[#6F6A62] leading-relaxed">
            {error
              ? 'We could not securely transfer the session recording to the research server.'
              : 'Please keep this tab open while your session recording and interaction logs are encrypted and transferred.'}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="w-full h-2 bg-[#F0EDE6] rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-300 rounded-full ${
                error ? 'bg-[#E11D48]' : 'bg-[#8B7FD9]'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] text-[#8C867F]">
            <span>{error ? 'Failed' : `${progress}%`}</span>
            <span>{error ? 'Storage bucket: recordings' : 'Encrypting & uploading...'}</span>
          </div>
        </div>

        {error && (
          <div className="space-y-3 pt-2">
            <p className="text-xs text-[#CF1322] bg-[#FFF1F0] p-3 rounded-xl border border-[#FFCCC7]">
              {error}
            </p>
            <div className="flex items-center gap-2">
              <button
                id="btn-retry-upload"
                data-testid="btn-retry-upload"
                onClick={handleUpload}
                disabled={isUploading}
                className="flex-1 py-2.5 px-4 text-xs font-semibold rounded-full bg-[#2D2A32] text-white hover:bg-[#433E4A] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isUploading ? 'animate-spin' : ''}`} />
                <span>Retry Upload</span>
              </button>

              <button
                id="btn-skip-upload"
                data-testid="btn-skip-upload"
                onClick={onUploadComplete}
                className="py-2.5 px-4 text-xs font-medium rounded-full bg-white text-[#706B62] border border-[#D5D0C6] hover:bg-[#F5F2EB] transition-colors cursor-pointer"
              >
                <span>Continue to Survey</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
