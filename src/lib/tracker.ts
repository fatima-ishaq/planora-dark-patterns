import { insertMouseEventsBatch } from './supabase';
import { StudyVariant } from '../study.config';

export interface MouseEventRecord {
  session_id: string;
  variant: StudyVariant;
  task_number: number;
  t_ms: number;
  event_type: string;
  x_pct: number;
  y_pct: number;
  viewport_w: number;
  viewport_h: number;
  route?: string;
  target_testid?: string | null;
}

export interface TaskMetricsData {
  time_to_complete_ms: number;
  total_clicks: number;
  minimum_clicks_required: number;
  backtrack_count: number;
  rage_click_count: number;
  task_outcome: 'cancelled' | 'deleted' | 'gave_up';
}

interface RecentClick {
  t: number;
  x: number;
  y: number;
}

export class StudyTracker {
  private sessionId: string;
  private variant: StudyVariant;
  private currentTask: number = 0; // 0 = prep, 1 = task 1, 2 = task 2
  private recordingStartTime: number = 0;
  private taskStartTime: number = 0;

  // Event batch buffer
  private buffer: MouseEventRecord[] = [];
  private flushIntervalId: any = null;

  // Task metrics counters
  private taskClicks: number = 0;
  private taskBacktracks: number = 0;
  private taskRageClicks: number = 0;
  private recentClicks: RecentClick[] = [];
  private currentRoute: string = '/';

  // Throttling
  private lastMouseMoveTime: number = 0;
  private lastScrollTime: number = 0;

  constructor(sessionId: string, variant: StudyVariant) {
    this.sessionId = sessionId;
    this.variant = variant;
  }

  public startRecording(startTimeMs: number) {
    this.recordingStartTime = startTimeMs;
    this.startBatchInterval();
    this.attachDOMListeners();
  }

  public startTask(taskNumber: number) {
    this.currentTask = taskNumber;
    this.taskStartTime = performance.now();
    this.taskClicks = 0;
    this.taskBacktracks = 0;
    this.taskRageClicks = 0;
    this.recentClicks = [];

    this.logCustomEvent('task_started', {
      taskNumber,
    });
  }

  public setRoute(route: string) {
    if (this.currentRoute !== route) {
      this.currentRoute = route;
      this.logCustomEvent('route_change', { route });
    }
  }

  public recordBacktrack(reason?: string) {
    this.taskBacktracks += 1;
    this.logCustomEvent('backtrack', { reason });
  }

  public getTaskMetrics(outcome: 'cancelled' | 'deleted' | 'gave_up'): TaskMetricsData {
    const elapsed = Math.round(performance.now() - this.taskStartTime);
    return {
      time_to_complete_ms: Math.max(elapsed, 0),
      total_clicks: this.taskClicks,
      minimum_clicks_required: 2,
      backtrack_count: this.taskBacktracks,
      rage_click_count: this.taskRageClicks,
      task_outcome: outcome,
    };
  }

  private getTimeOffsetMs(): number {
    if (!this.recordingStartTime) return 0;
    return Math.round(performance.now() - this.recordingStartTime);
  }

  private getClosestTestId(target: EventTarget | null): string | null {
    if (!(target instanceof Element)) return null;
    const closestWithTestId = target.closest('[data-testid]');
    if (closestWithTestId) {
      return closestWithTestId.getAttribute('data-testid');
    }
    if (target.id) return target.id;
    return target.tagName.toLowerCase();
  }

  private calculatePercents(clientX: number, clientY: number): { x_pct: number; y_pct: number; w: number; h: number } {
    const docWidth = Math.max(
      document.documentElement.scrollWidth,
      document.documentElement.clientWidth,
      window.innerWidth || 1
    );
    const docHeight = Math.max(
      document.documentElement.scrollHeight,
      document.documentElement.clientHeight,
      window.innerHeight || 1
    );

    const pageX = clientX + (window.scrollX || window.pageXOffset || 0);
    const pageY = clientY + (window.scrollY || window.pageYOffset || 0);

    const x_pct = Number(((pageX / docWidth) * 100).toFixed(3));
    const y_pct = Number(((pageY / docHeight) * 100).toFixed(3));

    return {
      x_pct: Math.min(Math.max(x_pct, 0), 100),
      y_pct: Math.min(Math.max(y_pct, 0), 100),
      w: window.innerWidth,
      h: window.innerHeight,
    };
  }

  private handleMouseMove = (e: MouseEvent) => {
    const now = performance.now();
    if (now - this.lastMouseMoveTime < 50) return; // ~50ms throttle
    this.lastMouseMoveTime = now;

    const { x_pct, y_pct, w, h } = this.calculatePercents(e.clientX, e.clientY);

    this.pushEvent({
      session_id: this.sessionId,
      variant: this.variant,
      task_number: this.currentTask,
      t_ms: this.getTimeOffsetMs(),
      event_type: 'mousemove',
      x_pct,
      y_pct,
      viewport_w: w,
      viewport_h: h,
      route: this.currentRoute,
      target_testid: this.getClosestTestId(e.target),
    });
  };

  private handleClick = (e: MouseEvent) => {
    const now = performance.now();
    this.taskClicks += 1;

    const pageX = e.clientX + (window.scrollX || window.pageXOffset || 0);
    const pageY = e.clientY + (window.scrollY || window.pageYOffset || 0);

    // Rage click detection: 3+ clicks within 1s in a ~40px area
    this.recentClicks = this.recentClicks.filter((c) => now - c.t <= 1000);
    this.recentClicks.push({ t: now, x: pageX, y: pageY });

    if (this.recentClicks.length >= 3) {
      const nearbyCount = this.recentClicks.filter((c) => {
        const dx = c.x - pageX;
        const dy = c.y - pageY;
        return Math.sqrt(dx * dx + dy * dy) <= 40;
      }).length;

      if (nearbyCount >= 3) {
        this.taskRageClicks += 1;
        this.logCustomEvent('rage_click', { count: nearbyCount });
        // Clear to prevent multiple counting of the same burst
        this.recentClicks = [];
      }
    }

    const { x_pct, y_pct, w, h } = this.calculatePercents(e.clientX, e.clientY);
    const testId = this.getClosestTestId(e.target);

    this.pushEvent({
      session_id: this.sessionId,
      variant: this.variant,
      task_number: this.currentTask,
      t_ms: this.getTimeOffsetMs(),
      event_type: testId?.startsWith('btn-') ? 'button_click' : 'click',
      x_pct,
      y_pct,
      viewport_w: w,
      viewport_h: h,
      route: this.currentRoute,
      target_testid: testId,
    });
  };

  private handleScroll = () => {
    const now = performance.now();
    if (now - this.lastScrollTime < 150) return;
    this.lastScrollTime = now;

    const scrollX = window.scrollX || window.pageXOffset || 0;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const docWidth = Math.max(document.documentElement.scrollWidth, window.innerWidth || 1);
    const docHeight = Math.max(document.documentElement.scrollHeight, window.innerHeight || 1);

    this.pushEvent({
      session_id: this.sessionId,
      variant: this.variant,
      task_number: this.currentTask,
      t_ms: this.getTimeOffsetMs(),
      event_type: 'scroll',
      x_pct: Number(((scrollX / docWidth) * 100).toFixed(3)),
      y_pct: Number(((scrollY / docHeight) * 100).toFixed(3)),
      viewport_w: window.innerWidth,
      viewport_h: window.innerHeight,
      route: this.currentRoute,
      target_testid: null,
    });
  };

  public logCustomEvent(eventType: string, details?: any) {
    this.pushEvent({
      session_id: this.sessionId,
      variant: this.variant,
      task_number: this.currentTask,
      t_ms: this.getTimeOffsetMs(),
      event_type: eventType,
      x_pct: 0,
      y_pct: 0,
      viewport_w: window.innerWidth,
      viewport_h: window.innerHeight,
      route: this.currentRoute,
      target_testid: details ? JSON.stringify(details).slice(0, 100) : null,
    });
  }

  private pushEvent(event: MouseEventRecord) {
    this.buffer.push(event);
    if (this.buffer.length >= 80) {
      this.flush();
    }
  }

  private startBatchInterval() {
    this.flushIntervalId = setInterval(() => {
      this.flush();
    }, 5000);
  }

  public async flush() {
    if (this.buffer.length === 0) return;
    const toSend = [...this.buffer];
    this.buffer = [];

    try {
      await insertMouseEventsBatch(toSend);
    } catch (err) {
      console.error('Failed to flush mouse events buffer:', err);
      // Re-insert on transient failure
      this.buffer = [...toSend.slice(-50), ...this.buffer];
    }
  }

  private attachDOMListeners() {
    window.addEventListener('mousemove', this.handleMouseMove, { passive: true });
    window.addEventListener('click', this.handleClick, { capture: true, passive: true });
    window.addEventListener('scroll', this.handleScroll, { passive: true });
  }

  public destroy() {
    if (this.flushIntervalId) {
      clearInterval(this.flushIntervalId);
    }
    window.removeEventListener('mousemove', this.handleMouseMove);
    window.removeEventListener('click', this.handleClick, true);
    window.removeEventListener('scroll', this.handleScroll);
    this.flush();
  }
}
