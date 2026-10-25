-- ==============================================================================
-- PLANORA RESEARCH STUDY DATABASE SCHEMA
-- ==============================================================================
-- Instructions: Run this script ONCE in your Supabase project's SQL Editor.
-- It creates all required tables, indexes, security policies (RLS), storage bucket,
-- and the variant balancing function.
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==============================================================================
-- 2. TABLES
-- ==============================================================================

-- Sessions table: stores participant metadata, timing, and outcome summary
CREATE TABLE IF NOT EXISTS public.sessions (
    id TEXT PRIMARY KEY,
    variant TEXT NOT NULL CHECK (variant IN ('A', 'B')),
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    duration_ms INTEGER,
    user_agent TEXT,
    viewport_w INTEGER,
    viewport_h INTEGER,
    recording_storage_path TEXT,
    status TEXT NOT NULL DEFAULT 'in_progress',
    attention_check_passed BOOLEAN,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Task metrics: quantitative performance per task
CREATE TABLE IF NOT EXISTS public.task_metrics (
    id BIGSERIAL PRIMARY KEY,
    session_id TEXT NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
    variant TEXT NOT NULL,
    task_number INTEGER NOT NULL,
    time_to_complete_ms INTEGER NOT NULL,
    total_clicks INTEGER NOT NULL DEFAULT 0,
    minimum_clicks_required INTEGER NOT NULL DEFAULT 2,
    backtrack_count INTEGER NOT NULL DEFAULT 0,
    rage_click_count INTEGER NOT NULL DEFAULT 0,
    task_outcome TEXT NOT NULL, -- 'cancelled', 'deleted', 'gave_up'
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Mouse and interaction events: high-resolution interaction stream
CREATE TABLE IF NOT EXISTS public.mouse_events (
    id BIGSERIAL PRIMARY KEY,
    session_id TEXT NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
    variant TEXT NOT NULL,
    task_number INTEGER NOT NULL,
    t_ms INTEGER NOT NULL,
    event_type TEXT NOT NULL, -- 'mousemove', 'click', 'scroll', 'route_change', 'dialog_open', 'dialog_close', 'button_click'
    x_pct NUMERIC(6, 3), -- percentage of page width (0 to 100)
    y_pct NUMERIC(6, 3), -- percentage of page height (0 to 100)
    viewport_w INTEGER,
    viewport_h INTEGER,
    route TEXT,
    target_testid TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Survey responses: answers captured at the end of the study
CREATE TABLE IF NOT EXISTS public.survey_responses (
    id BIGSERIAL PRIMARY KEY,
    session_id TEXT NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
    variant TEXT NOT NULL,
    responses JSONB NOT NULL,
    attention_check_passed BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast admin queries, heatmaps, and analytics
CREATE INDEX IF NOT EXISTS idx_sessions_variant ON public.sessions(variant);
CREATE INDEX IF NOT EXISTS idx_sessions_started_at ON public.sessions(started_at DESC);
CREATE INDEX IF NOT EXISTS idx_task_metrics_session ON public.task_metrics(session_id);
CREATE INDEX IF NOT EXISTS idx_task_metrics_variant ON public.task_metrics(variant, task_number);
CREATE INDEX IF NOT EXISTS idx_mouse_events_session_task ON public.mouse_events(session_id, task_number);
CREATE INDEX IF NOT EXISTS idx_mouse_events_variant_task ON public.mouse_events(variant, task_number, event_type);
CREATE INDEX IF NOT EXISTS idx_survey_responses_session ON public.survey_responses(session_id);

-- ==============================================================================
-- 3. STORAGE BUCKET: "recordings" (Private)
-- ==============================================================================
-- Creates private bucket for session screen recordings if it doesn't already exist.
INSERT INTO storage.buckets (id, name, public)
VALUES ('recordings', 'recordings', false)
ON CONFLICT (id) DO NOTHING;

-- ==============================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
-- Enable RLS on all tables
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mouse_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.survey_responses ENABLE ROW LEVEL SECURITY;

-- Clean existing policies if re-running
DO $$
BEGIN
    DROP POLICY IF EXISTS "Anon may insert sessions" ON public.sessions;
    DROP POLICY IF EXISTS "Anon may update own session" ON public.sessions;
    DROP POLICY IF EXISTS "Admin full access sessions" ON public.sessions;

    DROP POLICY IF EXISTS "Anon may insert task_metrics" ON public.task_metrics;
    DROP POLICY IF EXISTS "Admin full access task_metrics" ON public.task_metrics;

    DROP POLICY IF EXISTS "Anon may insert mouse_events" ON public.mouse_events;
    DROP POLICY IF EXISTS "Admin full access mouse_events" ON public.mouse_events;

    DROP POLICY IF EXISTS "Anon may insert survey_responses" ON public.survey_responses;
    DROP POLICY IF EXISTS "Admin full access survey_responses" ON public.survey_responses;

    DROP POLICY IF EXISTS "Anon may upload recordings" ON storage.objects;
    DROP POLICY IF EXISTS "Admin full access recordings" ON storage.objects;
EXCEPTION
    WHEN OTHERS THEN NULL;
END $$;

-- --- SESSIONS POLICIES ---
-- Anonymous participant: can insert session and update it with completion details
CREATE POLICY "Anon may insert sessions"
    ON public.sessions
    FOR INSERT
    TO anon
    WITH CHECK (true);

CREATE POLICY "Anon may update own session"
    ON public.sessions
    FOR UPDATE
    TO anon
    USING (true)
    WITH CHECK (true);

-- Authenticated researcher: full access
CREATE POLICY "Admin full access sessions"
    ON public.sessions
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- --- TASK METRICS POLICIES ---
CREATE POLICY "Anon may insert task_metrics"
    ON public.task_metrics
    FOR INSERT
    TO anon
    WITH CHECK (true);

CREATE POLICY "Admin full access task_metrics"
    ON public.task_metrics
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- --- MOUSE EVENTS POLICIES ---
CREATE POLICY "Anon may insert mouse_events"
    ON public.mouse_events
    FOR INSERT
    TO anon
    WITH CHECK (true);

CREATE POLICY "Admin full access mouse_events"
    ON public.mouse_events
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- --- SURVEY RESPONSES POLICIES ---
CREATE POLICY "Anon may insert survey_responses"
    ON public.survey_responses
    FOR INSERT
    TO anon
    WITH CHECK (true);

CREATE POLICY "Admin full access survey_responses"
    ON public.survey_responses
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- --- STORAGE OBJECT POLICIES ---
CREATE POLICY "Anon may upload recordings"
    ON storage.objects
    FOR INSERT
    TO anon
    WITH CHECK (bucket_id = 'recordings');

CREATE POLICY "Admin full access recordings"
    ON storage.objects
    FOR ALL
    TO authenticated
    USING (bucket_id = 'recordings')
    WITH CHECK (bucket_id = 'recordings');

-- ==============================================================================
-- 5. VARIANT BALANCING FUNCTION: assign_variant()
-- ==============================================================================
-- Automatically assigns participant to 'A' or 'B' depending on which variant has
-- fewer recorded sessions. On a tie, assigns randomly (50/50).
CREATE OR REPLACE FUNCTION public.assign_variant()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    count_a INTEGER := 0;
    count_b INTEGER := 0;
BEGIN
    SELECT COUNT(*) INTO count_a FROM public.sessions WHERE variant = 'A';
    SELECT COUNT(*) INTO count_b FROM public.sessions WHERE variant = 'B';

    IF count_a < count_b THEN
        RETURN 'A';
    ELSIF count_b < count_a THEN
        RETURN 'B';
    ELSE
        -- Tie breaker: 50% random chance
        IF RANDOM() < 0.5 THEN
            RETURN 'A';
        ELSE
            RETURN 'B';
        END IF;
    END IF;
END;
$$;

-- Grant execution permissions
GRANT EXECUTE ON FUNCTION public.assign_variant() TO anon;
GRANT EXECUTE ON FUNCTION public.assign_variant() TO authenticated;
