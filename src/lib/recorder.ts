import { STUDY_CONFIG } from '../study.config';

export interface RecorderState {
  isRecording: boolean;
  isSupported: boolean;
  hasPermission: boolean;
  error: string | null;
  recordedBlob: Blob | null;
}

export class ScreenRecordingManager {
  private mediaStream: MediaStream | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private autoStopTimer: any = null;
  private onStopCallback?: (blob: Blob) => void;
  private onEarlyEndedCallback?: () => void;

  public static isSupported(): boolean {
    return Boolean(
      typeof navigator !== 'undefined' &&
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getDisplayMedia === 'function' &&
      typeof window.MediaRecorder !== 'undefined'
    );
  }

  public async startCapture(
    onAutoStop?: (blob: Blob) => void,
    onEarlyEnded?: () => void
  ): Promise<{ success: boolean; error?: string }> {
    if (!ScreenRecordingManager.isSupported()) {
      return {
        success: false,
        error: 'Screen recording is not supported in this browser. Please use Google Chrome or Microsoft Edge on a laptop or desktop computer.',
      };
    }

    this.onStopCallback = onAutoStop;
    this.onEarlyEndedCallback = onEarlyEnded;
    this.recordedChunks = [];

    try {
      // Prompt user to select "This Tab"
      // preferCurrentTab is supported in modern Chrome & Edge
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          displaySurface: 'browser',
          frameRate: { ideal: 15, max: 30 },
        } as any,
        audio: false,
        preferCurrentTab: true,
      } as any);

      this.mediaStream = stream;

      // Handle user stopping screen share from the browser bar
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.onended = () => {
          this.handleTrackEnded();
        };
      }

      // Determine supported mimeType
      const mimeTypes = [
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm',
      ];
      const selectedMimeType = mimeTypes.find((type) => MediaRecorder.isTypeSupported(type)) || 'video/webm';

      const recorder = new MediaRecorder(stream, {
        mimeType: selectedMimeType,
        videoBitsPerSecond: STUDY_CONFIG.VIDEO_BITRATE,
      });

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          this.recordedChunks.push(e.data);
        }
      };

      recorder.onstop = () => {
        const fullBlob = new Blob(this.recordedChunks, { type: 'video/webm' });
        this.cleanupStream();
        if (this.onStopCallback) {
          this.onStopCallback(fullBlob);
        }
      };

      // Request data in chunks every 1 second
      recorder.start(1000);
      this.mediaRecorder = recorder;

      // Set auto-stop timer at MAX_RECORDING_MINUTES
      const maxMs = STUDY_CONFIG.MAX_RECORDING_MINUTES * 60 * 1000;
      this.autoStopTimer = setTimeout(() => {
        this.stopCapture();
      }, maxMs);

      return { success: true };
    } catch (err: any) {
      this.cleanupStream();
      const message = err.name === 'NotAllowedError'
        ? 'Screen sharing permission was denied. Recording is required to participate in this study.'
        : err.message || 'Unable to start tab screen recording.';
      return { success: false, error: message };
    }
  }

  public stopCapture(): Promise<Blob> {
    return new Promise((resolve) => {
      if (this.autoStopTimer) {
        clearTimeout(this.autoStopTimer);
        this.autoStopTimer = null;
      }

      if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
        const prevOnStop = this.onStopCallback;
        this.onStopCallback = (blob) => {
          if (prevOnStop) prevOnStop(blob);
          resolve(blob);
        };
        this.mediaRecorder.stop();
      } else {
        const fullBlob = new Blob(this.recordedChunks, { type: 'video/webm' });
        this.cleanupStream();
        resolve(fullBlob);
      }
    });
  }

  private handleTrackEnded() {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }
    if (this.onEarlyEndedCallback) {
      this.onEarlyEndedCallback();
    }
  }

  private cleanupStream() {
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }
    this.mediaRecorder = null;
  }
}
