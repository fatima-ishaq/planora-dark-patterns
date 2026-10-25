/**
 * CSV Generation & Download Helper for Planora Usability Research
 */

function escapeCsvCell(val: any): string {
  if (val === null || val === undefined) return '""';
  if (typeof val === 'object') {
    return `"${JSON.stringify(val).replace(/"/g, '""')}"`;
  }
  const str = String(val);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return `"${str}"`;
}

export function downloadCsv(filename: string, rows: (string | number | boolean | null | undefined)[][]) {
  const csvContent = rows
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * 1. Export Sessions + Survey Answers
 * One row per session, one column per survey question
 */
export function exportSessionsAndSurveyCsv(
  sessions: any[],
  surveys: any[],
  questionIds: string[]
) {
  const headers = [
    'session_id',
    'variant',
    'status',
    'started_at',
    'completed_at',
    'duration_ms',
    'attention_check_passed',
    'viewport_w',
    'viewport_h',
    'user_agent',
    ...questionIds,
  ];

  const surveyMap = new Map<string, Record<string, any>>();
  surveys.forEach((s) => {
    surveyMap.set(s.session_id, s.responses || {});
  });

  const rows: any[][] = [headers];

  sessions.forEach((sess) => {
    const answers = surveyMap.get(sess.id) || {};
    const row = [
      sess.id,
      sess.variant,
      sess.status,
      sess.started_at,
      sess.completed_at || '',
      sess.duration_ms || '',
      sess.attention_check_passed !== undefined ? String(sess.attention_check_passed) : '',
      sess.viewport_w,
      sess.viewport_h,
      sess.user_agent,
      ...questionIds.map((qid) => answers[qid] ?? ''),
    ];
    rows.push(row);
  });

  downloadCsv(`planora_sessions_and_survey_${new Date().toISOString().slice(0, 10)}.csv`, rows);
}

/**
 * 2. Export Task Metrics
 */
export function exportTaskMetricsCsv(taskMetrics: any[]) {
  const headers = [
    'session_id',
    'variant',
    'task_number',
    'time_to_complete_ms',
    'total_clicks',
    'minimum_clicks_required',
    'backtrack_count',
    'rage_click_count',
    'task_outcome',
    'created_at',
  ];

  const rows: any[][] = [headers];

  taskMetrics.forEach((m) => {
    rows.push([
      m.session_id,
      m.variant,
      m.task_number,
      m.time_to_complete_ms,
      m.total_clicks,
      m.minimum_clicks_required,
      m.backtrack_count,
      m.rage_click_count,
      m.task_outcome,
      m.created_at,
    ]);
  });

  downloadCsv(`planora_task_metrics_${new Date().toISOString().slice(0, 10)}.csv`, rows);
}

/**
 * 3. Export Mouse Events Stream
 */
export function exportMouseEventsCsv(events: any[]) {
  const headers = [
    'session_id',
    'variant',
    'task_number',
    't_ms',
    'event_type',
    'x_pct',
    'y_pct',
    'viewport_w',
    'viewport_h',
    'route',
    'target_testid',
  ];

  const rows: any[][] = [headers];

  events.forEach((e) => {
    rows.push([
      e.session_id,
      e.variant,
      e.task_number,
      e.t_ms,
      e.event_type,
      e.x_pct,
      e.y_pct,
      e.viewport_w,
      e.viewport_h,
      e.route || '',
      e.target_testid || '',
    ]);
  });

  downloadCsv(`planora_mouse_events_${new Date().toISOString().slice(0, 10)}.csv`, rows);
}
