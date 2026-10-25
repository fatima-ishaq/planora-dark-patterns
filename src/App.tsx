import { useState, useEffect, useRef } from 'react';
import { StudyVariant, STUDY_CONFIG } from './study.config';
import { 
  determineStudyVariant, 
  insertSessionRecord, 
  insertTaskMetricsRecord, 
  updateSessionRecord 
} from './lib/supabase';
import { ScreenRecordingManager } from './lib/recorder';
import { StudyTracker } from './lib/tracker';
import { EnvWarningBanner } from './components/study/EnvWarningBanner';
import { ConsentPage } from './components/study/ConsentPage';
import { InstructionPage } from './components/study/InstructionPage';
import { TaskHeaderBanner } from './components/study/TaskHeaderBanner';
import { UploadingPage } from './components/study/UploadingPage';
import { SurveyPage } from './components/study/SurveyPage';
import { DebriefPage } from './components/study/DebriefPage';
import { PlanoraApp } from './components/prototype/PlanoraApp';
import { AdminDashboard } from './components/admin/AdminDashboard';

type StudyStep = 
  | 'consent' 
  | 'instruction' 
  | 'task_1' 
  | 'task_2' 
  | 'uploading' 
  | 'survey' 
  | 'debrief';

export default function App() {
  // Check if viewing Admin Portal
  const [isAdminRoute, setIsAdminRoute] = useState(() => {
    return (
      window.location.pathname.startsWith('/admin') ||
      new URLSearchParams(window.location.search).has('admin')
    );
  });

  // Listen for popstate / URL changes
  useEffect(() => {
    const handleLocationChange = () => {
      setIsAdminRoute(
        window.location.pathname.startsWith('/admin') ||
        new URLSearchParams(window.location.search).has('admin')
      );
    };
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  // Study State Machine
  const [step, setStep] = useState<StudyStep>('consent');
  const [sessionId, setSessionId] = useState<string>('');
  const [variant, setVariant] = useState<StudyVariant>('A');
  const [recordingStartTime, setRecordingStartTime] = useState<number>(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);

  // App prototype state tracker between tasks
  const [appState, setAppState] = useState({ isCancelled: false, isDeleted: false });
  const [resetSignal, setResetSignal] = useState(0);

  // References to long-lived recording & tracking instances
  const recordingManagerRef = useRef<ScreenRecordingManager>(new ScreenRecordingManager());
  const trackerRef = useRef<StudyTracker | null>(null);

  // Assign variant and session ID on initialization
  useEffect(() => {
    const initStudy = async () => {
      const assignedVariant = await determineStudyVariant();
      const generatedId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      setVariant(assignedVariant);
      setSessionId(generatedId);
    };

    initStudy();
  }, []);

  // Step 1: Consent Given -> Move to Instruction & setup session in DB
  const handleConsentGiven = async () => {
    // Record session start in Supabase
    await insertSessionRecord({
      id: sessionId,
      variant,
      viewport_w: window.innerWidth,
      viewport_h: window.innerHeight,
      user_agent: navigator.userAgent,
    });

    setStep('instruction');
  };

  // Step 2: Screen Recording Started -> Start Tracker and advance to Task 1
  const handleRecordingStarted = (startTimeMs: number) => {
    setRecordingStartTime(startTimeMs);

    const tracker = new StudyTracker(sessionId, variant);
    tracker.startRecording(startTimeMs);
    tracker.startTask(1);
    trackerRef.current = tracker;

    setStep('task_1');
  };

  const handleEarlyRecordingEnded = async () => {
    console.warn('Screen sharing was stopped by the user.');
    // Stop tracker and gracefully handle what exists
    if (trackerRef.current) {
      trackerRef.current.logCustomEvent('screen_share_ended_early');
    }
  };

  // Step 3: Finish Task 1 -> Log metrics, reset mock data, advance to Task 2
  const handleFinishTask1 = async () => {
    if (trackerRef.current) {
      const outcome = appState.isCancelled ? 'cancelled' : 'gave_up';
      const metrics = trackerRef.current.getTaskMetrics(outcome);

      await insertTaskMetricsRecord({
        session_id: sessionId,
        variant,
        task_number: 1,
        time_to_complete_ms: metrics.time_to_complete_ms,
        total_clicks: metrics.total_clicks,
        minimum_clicks_required: metrics.minimum_clicks_required,
        backtrack_count: metrics.backtrack_count,
        rage_click_count: metrics.rage_click_count,
        task_outcome: metrics.task_outcome,
      });

      // Reset mock data for Task 2
      setResetSignal((prev) => prev + 1);
      setAppState({ isCancelled: false, isDeleted: false });

      // Start Task 2 tracking
      trackerRef.current.startTask(2);
      setStep('task_2');
    }
  };

  // Step 4: Finish Task 2 -> Log metrics, stop recorder, advance to Uploading
  const handleFinishTask2 = async () => {
    if (trackerRef.current) {
      const outcome = appState.isDeleted ? 'deleted' : 'gave_up';
      const metrics = trackerRef.current.getTaskMetrics(outcome);

      await insertTaskMetricsRecord({
        session_id: sessionId,
        variant,
        task_number: 2,
        time_to_complete_ms: metrics.time_to_complete_ms,
        total_clicks: metrics.total_clicks,
        minimum_clicks_required: metrics.minimum_clicks_required,
        backtrack_count: metrics.backtrack_count,
        rage_click_count: metrics.rage_click_count,
        task_outcome: metrics.task_outcome,
      });

      // Flush remaining buffered logs
      await trackerRef.current.flush();
      trackerRef.current.destroy();
      trackerRef.current = null;
    }

    // Stop recording and retrieve blob
    const blob = await recordingManagerRef.current.stopCapture();
    setRecordedBlob(blob);

    setStep('uploading');
  };

  // Restart demo helper
  const handleRestartDemo = () => {
    const newId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    setSessionId(newId);
    setStep('consent');
    setResetSignal((prev) => prev + 1);
  };

  // If user navigated to /admin, render the admin dashboard directly
  if (isAdminRoute) {
    return (
      <div>
        <EnvWarningBanner />
        <AdminDashboard />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2D2A32] flex flex-col font-sans">
      {/* Alert banner if Supabase env vars are missing */}
      <EnvWarningBanner />

      {/* PARTICIPANT FLOW */}

      {/* 1. Consent Page */}
      {step === 'consent' && (
        <ConsentPage onConsentGiven={handleConsentGiven} />
      )}

      {/* 2. Instruction & Screen Recording Page */}
      {step === 'instruction' && (
        <InstructionPage
          recordingManager={recordingManagerRef.current}
          onRecordingStarted={handleRecordingStarted}
          onExit={handleRestartDemo}
          onEarlyEnded={handleEarlyRecordingEnded}
        />
      )}

      {/* 3. Task 1: Cancel Subscription */}
      {step === 'task_1' && (
        <div className="flex-1 flex flex-col h-screen overflow-hidden">
          <TaskHeaderBanner
            taskNumber={1}
            onDone={handleFinishTask1}
            isTaskCompleteInApp={appState.isCancelled}
          />
          <div className="flex-1 overflow-hidden">
            <PlanoraApp
              variant={variant}
              tracker={trackerRef.current}
              onStatusChange={setAppState}
              resetSignal={resetSignal}
            />
          </div>
        </div>
      )}

      {/* 4. Task 2: Delete Account */}
      {step === 'task_2' && (
        <div className="flex-1 flex flex-col h-screen overflow-hidden">
          <TaskHeaderBanner
            taskNumber={2}
            onDone={handleFinishTask2}
            isTaskCompleteInApp={appState.isDeleted}
          />
          <div className="flex-1 overflow-hidden">
            <PlanoraApp
              variant={variant}
              tracker={trackerRef.current}
              onStatusChange={setAppState}
              resetSignal={resetSignal}
            />
          </div>
        </div>
      )}

      {/* 5. Uploading Screen */}
      {step === 'uploading' && (
        <UploadingPage
          sessionId={sessionId}
          recordingBlob={recordedBlob}
          onUploadComplete={() => setStep('survey')}
        />
      )}

      {/* 6. Survey Page */}
      {step === 'survey' && (
        <SurveyPage
          sessionId={sessionId}
          variant={variant}
          startTimeMs={recordingStartTime}
          onSurveyComplete={() => setStep('debrief')}
        />
      )}

      {/* 7. Debrief Page */}
      {step === 'debrief' && (
        <DebriefPage onRestartDemo={handleRestartDemo} />
      )}
    </div>
  );
}
