import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { STUDY_CONFIG, StudyVariant } from '../study.config';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  !supabaseUrl.includes('your-project-id') &&
  !supabaseAnonKey.includes('your-anon-public-key')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Assigns study variant according to hierarchy:
 * 1. Forced config in study.config.ts
 * 2. URL parameter ?v=
 * 3. Supabase RPC assign_variant() (balanced)
 * 4. Fallback 'A'
 */
export async function determineStudyVariant(): Promise<StudyVariant> {
  // 1. Config override
  if (STUDY_CONFIG.FORCED_VARIANT) {
    return STUDY_CONFIG.FORCED_VARIANT;
  }

  // 2. URL parameter override
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const paramVariant = urlParams.get('v')?.toUpperCase();
    if (paramVariant === 'A' || paramVariant === 'B') {
      return paramVariant as StudyVariant;
    }
  } catch (err) {
    console.warn('Could not read URL parameters for variant assignment:', err);
  }

  // 3. Supabase RPC balanced assignment
  if (supabase) {
    try {
      const { data, error } = await supabase.rpc('assign_variant');
      if (!error && (data === 'A' || data === 'B')) {
        return data as StudyVariant;
      }
    } catch (err) {
      console.warn('assign_variant RPC failed, falling back:', err);
    }
  }

  // 4. Default fallback
  return 'A';
}

/**
 * Insert new session row
 */
export async function insertSessionRecord(session: {
  id: string;
  variant: StudyVariant;
  viewport_w: number;
  viewport_h: number;
  user_agent: string;
}) {
  if (!supabase) return { error: 'Supabase not configured' };
  return await supabase.from('sessions').insert({
    id: session.id,
    variant: session.variant,
    viewport_w: session.viewport_w,
    viewport_h: session.viewport_h,
    user_agent: session.user_agent,
    status: 'in_progress',
    started_at: new Date().toISOString(),
  });
}

/**
 * Update session on completion or status change
 */
export async function updateSessionRecord(
  sessionId: string,
  updates: {
    completed_at?: string;
    duration_ms?: number;
    recording_storage_path?: string;
    status?: string;
    attention_check_passed?: boolean;
  }
) {
  if (!supabase) return { error: 'Supabase not configured' };
  return await supabase.from('sessions').update(updates).eq('id', sessionId);
}

/**
 * Insert task metrics
 */
export async function insertTaskMetricsRecord(metrics: {
  session_id: string;
  variant: StudyVariant;
  task_number: number;
  time_to_complete_ms: number;
  total_clicks: number;
  minimum_clicks_required?: number;
  backtrack_count: number;
  rage_click_count: number;
  task_outcome: 'completed' | 'gave_up';
}) {
  if (!supabase) return { error: 'Supabase not configured' };
  return await supabase.from('task_metrics').insert({
    ...metrics,
    minimum_clicks_required: metrics.minimum_clicks_required ?? 2,
  });
}

/**
 * Batch insert mouse and interaction events
 */
export async function insertMouseEventsBatch(
  events: Array<{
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
  }>
) {
  if (!supabase || events.length === 0) return { error: null };
  return await supabase.from('mouse_events').insert(events);
}

/**
 * Insert survey responses
 */
export async function insertSurveyResponsesRecord(data: {
  session_id: string;
  variant: StudyVariant;
  responses: Record<string, any>;
  attention_check_passed: boolean;
}) {
  if (!supabase) return { error: 'Supabase not configured' };
  return await supabase.from('survey_responses').insert({
    session_id: data.session_id,
    variant: data.variant,
    responses: data.responses,
    attention_check_passed: data.attention_check_passed,
  });
}

/**
 * Upload recording webm blob to Supabase Storage 'recordings' bucket
 */
export async function uploadRecordingBlob(
  sessionId: string,
  blob: Blob,
  onProgress?: (progress: number) => void,
  segmentName?: string
): Promise<{ path: string | null; error: Error | null }> {
  if (!supabase) {
    return { path: null, error: new Error('Supabase is not configured in .env') };
  }

  const filePath = `${sessionId}${segmentName ? `_${segmentName}` : ''}.webm`;

  try {
    if (onProgress) onProgress(20);

    const { data, error } = await supabase.storage
      .from('recordings')
      .upload(filePath, blob, {
        contentType: 'video/webm',
        upsert: true,
      });

    if (error) {
      throw error;
    }

    if (onProgress) onProgress(100);
    return { path: data.path, error: null };
  } catch (err: any) {
    return { path: null, error: err };
  }
}
