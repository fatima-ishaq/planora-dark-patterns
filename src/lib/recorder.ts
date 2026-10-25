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

      this.startSegment();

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
    if (this.autoStopTimer) {
      clearTimeout(this.autoStopTimer);
      this.autoStopTimer = null;
    }

    return this.stopSegment().then((blob) => {
      this.cleanupStream();
      if (this.onStopCallback) {
        this.onStopCallback(blob);
      }
      return blob;
    });
  }

  /**
   * Ends the current video file and starts another recorder on the same stream.
   * Screen sharing remains active, so no new browser permission prompt appears.
   */
  public async rotateCapture(): Promise<Blob> {
    if (!this.mediaStream || !this.mediaRecorder) {
      throw new Error('Cannot rotate a recording that has not started.');
    }

    const segment = await this.stopSegment();
    this.startSegment();
    return segment;
  }

  private startSegment() {
    if (!this.mediaStream) {
      throw new Error('Cannot start a recording segment without a media stream.');
    }

    const mimeTypes = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
    ];
    const selectedMimeType = mimeTypes.find((type) => MediaRecorder.isTypeSupported(type)) || 'video/webm';
    this.recordedChunks = [];

    const recorder = new MediaRecorder(this.mediaStream, {
      mimeType: selectedMimeType,
      videoBitsPerSecond: STUDY_CONFIG.VIDEO_BITRATE,
    });
    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        this.recordedChunks.push(event.data);
      }
    };
    recorder.start(1000);
    this.mediaRecorder = recorder;
  }

  private stopSegment(): Promise<Blob> {
    return new Promise((resolve) => {
      if (!this.mediaRecorder || this.mediaRecorder.state === 'inactive') {
        resolve(new Blob(this.recordedChunks, { type: 'video/webm' }));
        return;
      }

      const recorder = this.mediaRecorder;
      recorder.onstop = () => {
        resolve(new Blob(this.recordedChunks, { type: 'video/webm' }));
      };
      recorder.stop();
    });
  }

  private handleTrackEnded() {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }
    if (this.onEarlyEndedCallback) {
      this.onEarlyEndedCallback();
    }
    this.cleanupStream();
  }

  private cleanupStream() {
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }
    this.mediaRecorder = null;
  }
}
