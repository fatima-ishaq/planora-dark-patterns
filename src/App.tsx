import { useState, useEffect, useRef } from 'react';
import { StudyVariant, STUDY_CONFIG, MIN_CLICKS } from './study.config';
import { 
  determineStudyVariant, 
  insertSessionRecord, 
  insertTaskMetricsRecord,
} from './lib/supabase';
import { ScreenRecordingManager } from './lib/recorder';
import { StudyTracker } from './lib/tracker';
import { EnvWarningBanner } from './components/study/EnvWarningBanner';
import { ConsentPage } from './components/study/ConsentPage';
import { TaskOverviewPage } from './components/study/TaskOverviewPage';
import { InstructionPage } from './components/study/InstructionPage';
import { TaskHeaderBanner } from './components/study/TaskHeaderBanner';
import { UploadingPage } from './components/study/UploadingPage';
import { SurveyPage } from './components/study/SurveyPage';
import { DebriefPage } from './components/study/DebriefPage';
import { PlanoraApp } from './components/prototype/PlanoraApp';
import { AdminDashboard } from './components/admin/AdminDashboard';

type StudyStep = 
  | 'consent' 
  | 'task_overview'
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
  const [recordingSegments, setRecordingSegments] = useState<Blob[]>([]);
  const [recordingEndedEarly, setRecordingEndedEarly] = useState(false);

  const [resetSignal, setResetSignal] = useState(0);
  const resolvedTasksRef = useRef<Set<1 | 2>>(new Set());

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

    setStep('task_overview');
  };

  // Step 2: Screen Recording Started -> Start Tracker and advance to Task 1
  const handleRecordingStarted = (startTimeMs: number) => {
    setRecordingStartTime(startTimeMs);
    setRecordingEndedEarly(false);
    setRecordingSegments([]);

    const tracker = new StudyTracker(sessionId, variant);
    tracker.startRecording(startTimeMs);
    tracker.startTask(1);
    trackerRef.current = tracker;

    setStep('task_1');
  };

  const handleEarlyRecordingEnded = async () => {
    console.warn('Screen sharing was stopped by the user.');
    if (trackerRef.current) {
      trackerRef.current.logCustomEvent('screen_share_ended_early');
      trackerRef.current.destroy();
      trackerRef.current = null;
    }
    setStep('instruction');
    setRecordingEndedEarly(true);
  };

  const handleTaskOutcome = async (taskNumber: 1 | 2, outcome: 'completed' | 'gave_up') => {
    if (resolvedTasksRef.current.has(taskNumber)) {
      return;
    }

    resolvedTasksRef.current.add(taskNumber);

    let metricsInsertPromise: Promise<unknown> | null = null;
    if (trackerRef.current) {
      if (outcome === 'gave_up') {
        trackerRef.current.logCustomEvent('task_gave_up', { taskNumber });
      }
      const metrics = trackerRef.current.getTaskMetrics(outcome, MIN_CLICKS[variant][taskNumber]);

      metricsInsertPromise = insertTaskMetricsRecord({
        session_id: sessionId,
        variant,
        task_number: taskNumber,
        time_to_complete_ms: metrics.time_to_complete_ms,
        total_clicks: metrics.total_clicks,
        minimum_clicks_required: metrics.minimum_clicks_required,
        backtrack_count: metrics.backtrack_count,
        rage_click_count: metrics.rage_click_count,
        task_outcome: metrics.task_outcome,
      });
    }

    if (taskNumber === 1) {
      if (variant === 'B') {
        try {
          const taskOneRecording = await recordingManagerRef.current.rotateCapture();
          setRecordingSegments((current) => [...current, taskOneRecording]);
        } catch (error) {
          console.error('Failed to rotate Version B recording:', error);
        }
      }
      setResetSignal((prev) => prev + 1);
      trackerRef.current?.startTask(2);
      setStep('task_2');
      void metricsInsertPromise?.catch((error) => {
        console.error('Failed to save task 1 metrics:', error);
      });
      return;
    }

    await metricsInsertPromise;

    if (resolvedTasksRef.current.size !== 2) {
      return;
    }

    window.setTimeout(async () => {
      if (trackerRef.current) {
        await trackerRef.current.flush();
        trackerRef.current.destroy();
        trackerRef.current = null;
      }
      const blob = await recordingManagerRef.current.stopCapture();
      setRecordedBlob(blob);
      if (variant === 'B') {
        setRecordingSegments((current) => [...current, blob]);
      }
      setStep('uploading');
    }, 5000);
  };

  // Restart demo helper
  const handleRestartDemo = () => {
    const newId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    setSessionId(newId);
    setStep('consent');
    setRecordingEndedEarly(false);
    setRecordedBlob(null);
    setRecordingSegments([]);
    resolvedTasksRef.current.clear();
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

      {step === 'task_overview' && (
        <TaskOverviewPage onContinue={() => setStep('instruction')} />
      )}

      {/* 3. Instruction & Screen Recording Page */}
      {step === 'instruction' && (
        <InstructionPage
          recordingManager={recordingManagerRef.current}
          onRecordingStarted={handleRecordingStarted}
          onExit={handleRestartDemo}
          onEarlyEnded={handleEarlyRecordingEnded}
          recordingEndedEarly={recordingEndedEarly}
        />
      )}

      {/* 4. Task 1: Cancel Subscription */}
      {step === 'task_1' && (
        <div className="flex-1 flex flex-col h-screen overflow-hidden">
          <TaskHeaderBanner
            taskNumber={1}
            onGiveUp={() => handleTaskOutcome(1, 'gave_up')}
            onGiveUpEvent={(eventType) => trackerRef.current?.logCustomEvent(eventType)}
          />
          <div className="flex-1 overflow-hidden">
            <PlanoraApp
              variant={variant}
              tracker={trackerRef.current}
              taskNumber={1}
              onTaskComplete={(taskNumber) => handleTaskOutcome(taskNumber, 'completed')}
              resetSignal={resetSignal}
            />
          </div>
        </div>
      )}

      {/* 5. Task 2: Delete Account */}
      {step === 'task_2' && (
        <div className="flex-1 flex flex-col h-screen overflow-hidden">
          <TaskHeaderBanner
            taskNumber={2}
            onGiveUp={() => handleTaskOutcome(2, 'gave_up')}
            onGiveUpEvent={(eventType) => trackerRef.current?.logCustomEvent(eventType)}
          />
          <div className="flex-1 overflow-hidden">
            <PlanoraApp
              variant={variant}
              tracker={trackerRef.current}
              taskNumber={2}
              onTaskComplete={(taskNumber) => handleTaskOutcome(taskNumber, 'completed')}
              resetSignal={resetSignal}
            />
          </div>
        </div>
      )}

      {/* 6. Uploading Screen */}
      {step === 'uploading' && (
        <UploadingPage
          sessionId={sessionId}
          recordingBlob={recordedBlob}
          recordingSegments={variant === 'B' ? recordingSegments : undefined}
          onUploadComplete={() => setStep('survey')}
        />
      )}

      {/* 7. Survey Page */}
      {step === 'survey' && (
        <SurveyPage
          sessionId={sessionId}
          variant={variant}
          startTimeMs={recordingStartTime}
          onSurveyComplete={() => setStep('debrief')}
        />
      )}

      {/* 8. Debrief Page */}
      {step === 'debrief' && (
        <DebriefPage onRestartDemo={handleRestartDemo} />
      )}
    </div>
  );
}
