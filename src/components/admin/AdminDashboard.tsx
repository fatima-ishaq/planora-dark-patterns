import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import surveyConfig from '../../survey.config.json';
import { HeatmapCanvas } from './HeatmapCanvas';
import { 
  exportSessionsAndSurveyCsv, 
  exportTaskMetricsCsv, 
  exportMouseEventsCsv 
} from './exportCsv';
import { 
  Lock, 
  LogOut, 
  Download, 
  Filter, 
  ArrowLeft, 
  Play, 
  Clock, 
  Layers, 
  BarChart3,
  RefreshCw,
  AlertCircle,
  Trash2,
  Loader2
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  // Data states
  const [sessions, setSessions] = useState<any[]>([]);
  const [taskMetrics, setTaskMetrics] = useState<any[]>([]);
  const [surveyResponses, setSurveyResponses] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [deletingSessionId, setDeletingSessionId] = useState<string | null>(null);
  const [sessionActionMessage, setSessionActionMessage] = useState<string | null>(null);

  // Filters & Selected views
  const [variantFilter, setVariantFilter] = useState<'ALL' | 'A' | 'B'>('ALL');
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [sessionDetail, setSessionDetail] = useState<{
    session: any;
    metrics: any[];
    survey: any;
    mouseEvents: any[];
    videoSignedUrls: { path: string; url: string }[];
  } | null>(null);

  // Aggregate heatmap states
  const [activeTab, setActiveTab] = useState<'sessions' | 'aggregate_heatmap'>('sessions');
  const [aggVariant, setAggVariant] = useState<'A' | 'B'>('A');
  const [aggTask, setAggTask] = useState<1 | 2>(1);
  const [aggEvents, setAggEvents] = useState<any[]>([]);
  const [loadingAgg, setLoadingAgg] = useState(false);

  // Check auth state
  useEffect(() => {
    if (!supabase) {
      setLoadingAuth(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user || null);
      setLoadingAuth(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch sessions and summary data once authenticated
  const loadDashboardData = async () => {
    if (!supabase) return;
    setLoadingData(true);

    try {
      const [sessRes, metricsRes, surveyRes] = await Promise.all([
        supabase.from('sessions').select('*').order('started_at', { ascending: false }),
        supabase.from('task_metrics').select('*'),
        supabase.from('survey_responses').select('*'),
      ]);

      if (!sessRes.error && sessRes.data) {
        setSessions(sessRes.data);
      }
      if (!metricsRes.error && metricsRes.data) {
        setTaskMetrics(metricsRes.data);
      }
      if (!surveyRes.error && surveyRes.data) {
        setSurveyResponses(surveyRes.data);
      }
    } catch (err) {
      console.error('Error loading admin dashboard data:', err);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  // Auth actions
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setAuthError('Supabase is not configured. Please set credentials in .env.');
      return;
    }

    setAuthError(null);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setAuthError(error.message);
    } else {
      setUser(data.user);
    }
  };

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
  };

  // Load Session Detail
  const handleSelectSession = async (sess: any) => {
    setSelectedSessionId(sess.id);
    if (!supabase) return;

    // Load related task metrics, survey, mouse events, and signed video URL
    const [mRes, sRes, evRes, storageRes] = await Promise.all([
      supabase.from('task_metrics').select('*').eq('session_id', sess.id),
      supabase.from('survey_responses').select('*').eq('session_id', sess.id).maybeSingle(),
      supabase.from('mouse_events').select('*').eq('session_id', sess.id).order('t_ms', { ascending: true }),
      supabase.storage.from('recordings').list('', {
        search: sess.id,
        limit: 100,
      }),
    ]);

    let videoSignedUrls: { path: string; url: string }[] = [];
    if (!storageRes.error && storageRes.data) {
      const recordingPaths = storageRes.data
        .map((file) => file.name)
        .filter((name) => name === `${sess.id}.webm` || name.startsWith(`${sess.id}_task_`));

      if (recordingPaths.length > 0) {
        const signedRes = await supabase.storage
          .from('recordings')
          .createSignedUrls(recordingPaths, 3600);
        if (!signedRes.error && signedRes.data) {
          videoSignedUrls = signedRes.data.reduce<{ path: string; url: string }[]>((urls, file) => {
            if (file.path && file.signedUrl) {
              urls.push({ path: file.path, url: file.signedUrl });
            }
            return urls;
          }, []);
        }
      }
    }

    setSessionDetail({
      session: sess,
      metrics: mRes.data || [],
      survey: sRes.data || null,
      mouseEvents: evRes.data || [],
      videoSignedUrls,
    });
  };

  const handleDeleteSession = async (sess: any) => {
    const confirmed = window.confirm(
      `Permanently delete session ${sess.id} and its task metrics, mouse events, survey response, and recordings? This cannot be undone.`
    );
    if (!confirmed || !supabase) return;

    setDeletingSessionId(sess.id);
    setSessionActionMessage(null);

    let recordingsDeleted = false;
    try {
      const { data: files, error: listError } = await supabase.storage
        .from('recordings')
        .list('', { search: sess.id, limit: 100 });

      if (listError) {
        throw new Error(`Could not check session recordings: ${listError.message}`);
      }

      const recordingPaths = (files || [])
        .map((file) => file.name)
        .filter((name) =>
          (name === `${sess.id}.webm` || name.startsWith(`${sess.id}_task_`))
          && name.endsWith('.webm')
        );

      if (recordingPaths.length > 0) {
        const { error: storageError } = await supabase.storage
          .from('recordings')
          .remove(recordingPaths);

        if (storageError) {
          throw new Error(`Could not delete session recordings: ${storageError.message}`);
        }
        recordingsDeleted = true;
      }

      const { data, error } = await supabase
        .from('sessions')
        .delete()
        .eq('id', sess.id)
        .select('id')
        .maybeSingle();

      if (error) {
        const recordingNote = recordingsDeleted ? ' Session recordings were deleted.' : '';
        throw new Error(`Could not delete session record: ${error.message}.${recordingNote}`);
      }
      if (!data) {
        const recordingNote = recordingsDeleted ? ' Session recordings were deleted.' : '';
        throw new Error(`No session record was deleted; it may already be gone.${recordingNote}`);
      }

      setSessions((current) => current.filter((session) => session.id !== sess.id));
      setTaskMetrics((current) => current.filter((metric) => metric.session_id !== sess.id));
      setSurveyResponses((current) => current.filter((response) => response.session_id !== sess.id));
      if (selectedSessionId === sess.id) {
        setSelectedSessionId(null);
        setSessionDetail(null);
      }
      setSessionActionMessage(`Session ${sess.id} and its related data were deleted.`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An unexpected error occurred.';
      setSessionActionMessage(`Unable to fully delete session ${sess.id}: ${message}`);
    } finally {
      setDeletingSessionId(null);
    }
  };

  // Load Aggregate Heatmap Data
  const loadAggregateHeatmap = async () => {
    if (!supabase) return;
    setLoadingAgg(true);

    try {
      const { data, error } = await supabase
        .from('mouse_events')
        .select('x_pct, y_pct, event_type, t_ms, target_testid')
        .eq('variant', aggVariant)
        .eq('task_number', aggTask)
        .limit(3000);

      if (!error && data) {
        setAggEvents(data);
      }
    } catch (err) {
      console.error('Error loading aggregate heatmap:', err);
    } finally {
      setLoadingAgg(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'aggregate_heatmap') {
      loadAggregateHeatmap();
    }
  }, [activeTab, aggVariant, aggTask]);

  // Export handlers
  const handleExportSessionsAndSurvey = () => {
    const questionIds: string[] = [];
    surveyConfig.sections.forEach((sec: any) => {
      sec.questions.forEach((q: any) => {
        questionIds.push(q.id);
      });
    });
    exportSessionsAndSurveyCsv(sessions, surveyResponses, questionIds);
  };

  const handleExportMetrics = () => {
    exportTaskMetricsCsv(taskMetrics);
  };

  const handleExportMouseEvents = async () => {
    if (!supabase) return;

    const pageSize = 1000;
    const events: any[] = [];

    for (let from = 0; ; from += pageSize) {
      const { data, error } = await supabase
        .from('mouse_events')
        .select('*')
        .order('id', { ascending: true })
        .range(from, from + pageSize - 1);

      if (error) {
        console.error('Error loading mouse events for export:', error);
        window.alert(`Unable to export mouse events: ${error.message}`);
        return;
      }

      events.push(...(data || []));
      if (!data || data.length < pageSize) break;
    }

    exportMouseEventsCsv(events);
  };

  // Filtered Sessions
  const filteredSessions = sessions.filter((s) => {
    if (variantFilter === 'ALL') return true;
    return s.variant === variantFilter;
  });

  if (loadingAuth) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6 text-xs text-[#706B62]">
        Loading authentication status...
      </div>
    );
  }

  // Login view if not logged in
  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] text-[#2D2A32] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#EBE7DF] p-8 shadow-[0_4px_24px_rgba(45,42,50,0.04)] space-y-6">
          <div className="flex items-center gap-3 border-b border-[#F0ECE4] pb-5">
            <div className="w-10 h-10 rounded-xl bg-[#8B7FD9] text-white flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#2D2A32]">Admin Portal</h1>
              <p className="text-xs text-[#756F67]">Planora Usability Research Study</p>
            </div>
          </div>

          {!isSupabaseConfigured && (
            <div className="p-3.5 bg-[#FFF4E5] rounded-xl border border-[#F5D8B3] text-xs text-[#8F4F00] space-y-1">
              <p className="font-semibold">Supabase environment variables missing</p>
              <p>Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file to enable authentication.</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            {authError && (
              <div className="p-3 bg-[#FFF1F0] rounded-xl border border-[#FFCCC7] text-[#CF1322] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <div className="space-y-1">
              <label className="font-medium text-[#4A4650]">Researcher Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#D5D0C6] focus:outline-none focus:ring-2 focus:ring-[#8B7FD9]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-medium text-[#4A4650]">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#D5D0C6] focus:outline-none focus:ring-2 focus:ring-[#8B7FD9]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 px-6 text-xs font-semibold rounded-full bg-[#2D2A32] text-white hover:bg-[#433E4A] transition-colors cursor-pointer shadow-sm"
            >
              Sign In to Admin
            </button>
          </form>

          <div className="text-[11px] text-[#7E7972] bg-[#FAF8F5] p-3 rounded-xl border border-[#EBE7DF] space-y-1">
            <p className="font-semibold text-[#2D2A32]">Setup Instruction:</p>
            <p>
              Create your researcher credentials once in your Supabase project under <strong>Authentication &rarr; Users &rarr; Add User</strong>.
            </p>
          </div>

          <div className="text-center pt-2">
            <a href="/" className="text-xs text-[#594BA4] hover:underline">
              &larr; Return to Participant Study Flow
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Admin Dashboard
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2D2A32]">
      {/* Top Header */}
      <header className="h-16 bg-white border-b border-[#EBE7DF] px-8 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#8B7FD9] text-white flex items-center justify-center font-bold text-sm">
            P
          </div>
          <div>
            <h1 className="text-sm font-bold text-[#2D2A32]">Planora Research Admin</h1>
            <p className="text-[11px] text-[#7E7972]">Logged in as {user.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/"
            className="text-xs font-medium text-[#594BA4] hover:underline mr-2"
          >
            Go to Study Link &rarr;
          </a>

          <button
            onClick={loadDashboardData}
            title="Refresh database records"
            className="p-2 text-[#706B62] hover:text-[#2D2A32] bg-[#FAF8F5] border border-[#EBE7DF] rounded-full transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#CF1322] hover:bg-[#FFF1F0] rounded-full border border-[#FFCCC7] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-8 py-8 space-y-6">
        {/* Navigation Tabs & CSV Export Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EBE7DF] pb-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setActiveTab('sessions');
                setSelectedSessionId(null);
              }}
              className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                activeTab === 'sessions'
                  ? 'bg-[#2D2A32] text-white'
                  : 'bg-white text-[#524E48] hover:bg-[#FAF8F5] border border-[#E5E1D8]'
              }`}
            >
              Sessions ({sessions.length})
            </button>

            <button
              onClick={() => setActiveTab('aggregate_heatmap')}
              className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                activeTab === 'aggregate_heatmap'
                  ? 'bg-[#2D2A32] text-white'
                  : 'bg-white text-[#524E48] hover:bg-[#FAF8F5] border border-[#E5E1D8]'
              }`}
            >
              Aggregate Spatial Heatmaps
            </button>
          </div>

          {/* Export CSVs */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportSessionsAndSurvey}
              className="px-3.5 py-1.5 text-xs font-medium text-[#2D2A32] bg-white hover:bg-[#F5F2EB] border border-[#C8C2B7] rounded-full flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
            >
              <Download className="w-3.5 h-3.5 text-[#8B7FD9]" />
              <span>Export Sessions + Survey</span>
            </button>

            <button
              onClick={handleExportMetrics}
              className="px-3.5 py-1.5 text-xs font-medium text-[#2D2A32] bg-white hover:bg-[#F5F2EB] border border-[#C8C2B7] rounded-full flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
            >
              <Download className="w-3.5 h-3.5 text-[#7FB89A]" />
              <span>Export Task Metrics</span>
            </button>

            <button
              onClick={handleExportMouseEvents}
              className="px-3.5 py-1.5 text-xs font-medium text-[#2D2A32] bg-white hover:bg-[#F5F2EB] border border-[#C8C2B7] rounded-full flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
            >
              <Download className="w-3.5 h-3.5 text-[#3B82F6]" />
              <span>Export Mouse Stream</span>
            </button>
          </div>
        </div>

        {/* TAB 1: SESSIONS TABLE OR SESSION DETAIL */}
        {activeTab === 'sessions' && !selectedSessionId && (
          <div className="space-y-4">
            {/* Filter controls */}
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Filter className="w-3.5 h-3.5 text-[#7E7972]" />
                <span className="font-semibold text-[#524E48]">Variant:</span>
                {(['ALL', 'A', 'B'] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => setVariantFilter(v)}
                    className={`px-3 py-1 rounded-full font-medium transition-colors cursor-pointer ${
                      variantFilter === v
                        ? 'bg-[#8B7FD9] text-white'
                        : 'bg-white text-[#524E48] hover:bg-[#FAF8F5] border border-[#E5E1D8]'
                    }`}
                  >
                    {v === 'ALL' ? 'All Variants' : `Variant ${v}`}
                  </button>
                ))}
              </div>
              <span className="text-[#8C867F]">
                Showing {filteredSessions.length} recorded sessions
              </span>
            </div>

            {sessionActionMessage && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-xl border border-[#E5E1D8] bg-white px-4 py-3 text-xs text-[#524E48]"
              >
                {sessionActionMessage}
              </div>
            )}

            {/* Table */}
            <div className="bg-white rounded-2xl border border-[#EBE7DF] overflow-hidden shadow-[0_2px_12px_rgba(45,42,50,0.03)]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#FAF8F5] border-b border-[#EBE7DF] text-[#7E7972] uppercase tracking-wider font-semibold">
                      <th className="py-3 px-4">Session ID</th>
                      <th className="py-3 px-3">Variant</th>
                      <th className="py-3 px-3">Started</th>
                      <th className="py-3 px-3">Duration</th>
                      <th className="py-3 px-3">Task 1 Outcome</th>
                      <th className="py-3 px-3">Task 2 Outcome</th>
                      <th className="py-3 px-3">Total Clicks</th>
                      <th className="py-3 px-3">Rage Clicks</th>
                      <th className="py-3 px-3">Backtracks</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0ECE4]">
                    {filteredSessions.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="py-8 text-center text-[#8C867F]">
                          No study sessions recorded yet. Completed sessions will populate here automatically.
                        </td>
                      </tr>
                    ) : (
                      filteredSessions.map((sess) => {
                        const sessMetrics = taskMetrics.filter((m) => m.session_id === sess.id);
                        const t1 = sessMetrics.find((m) => m.task_number === 1);
                        const t2 = sessMetrics.find((m) => m.task_number === 2);

                        const totalClicks = sessMetrics.reduce((acc, m) => acc + (m.total_clicks || 0), 0);
                        const totalRage = sessMetrics.reduce((acc, m) => acc + (m.rage_click_count || 0), 0);
                        const totalBacktracks = sessMetrics.reduce((acc, m) => acc + (m.backtrack_count || 0), 0);

                        return (
                          <tr
                            key={sess.id}
                            className="hover:bg-[#FAF8F5] transition-colors cursor-pointer"
                            onClick={() => handleSelectSession(sess)}
                          >
                            <td className="py-3 px-4 font-mono font-medium text-[#2D2A32]">
                              {sess.id.slice(0, 10)}...
                            </td>
                            <td className="py-3 px-3">
                              <span className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
                                sess.variant === 'A'
                                  ? 'bg-[#F2EFFB] text-[#5546A6]'
                                  : 'bg-[#FFF3E0] text-[#E65100]'
                              }`}>
                                Variant {sess.variant}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-[#6F6A62]">
                              {new Date(sess.started_at).toLocaleDateString()} {new Date(sess.started_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </td>
                            <td className="py-3 px-3 text-[#6F6A62]">
                              {sess.duration_ms ? `${Math.round(sess.duration_ms / 1000)}s` : 'In progress'}
                            </td>
                            <td className="py-3 px-3">
                              <span className="font-medium text-[#2D2A32]">
                                {t1?.task_outcome || '—'}
                              </span>
                            </td>
                            <td className="py-3 px-3">
                              <span className="font-medium text-[#2D2A32]">
                                {t2?.task_outcome || '—'}
                              </span>
                            </td>
                            <td className="py-3 px-3 font-medium text-[#2D2A32]">{totalClicks}</td>
                            <td className="py-3 px-3 text-[#2D2A32]">
                              {totalRage > 0 ? (
                                <span className="text-[#CF1322] font-semibold">{totalRage}</span>
                              ) : (
                                '0'
                              )}
                            </td>
                            <td className="py-3 px-3 text-[#2D2A32]">{totalBacktracks}</td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-3">
                                <button
                                  type="button"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    void handleSelectSession(sess);
                                  }}
                                  className="text-[#594BA4] font-medium hover:underline cursor-pointer"
                                >
                                  View &rarr;
                                </button>
                                <button
                                  type="button"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    void handleDeleteSession(sess);
                                  }}
                                  disabled={deletingSessionId !== null}
                                  aria-label={`Delete session ${sess.id}`}
                                  title="Delete session and related data"
                                  className="inline-flex items-center justify-center rounded-full p-1.5 text-[#CF1322] hover:bg-[#FFF1F0] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                                >
                                  {deletingSessionId === sess.id
                                    ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    : <Trash2 className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 1 DETAIL: SINGLE SESSION DRILL-DOWN */}
        {activeTab === 'sessions' && selectedSessionId && sessionDetail && (
          <div className="space-y-6">
            <button
              onClick={() => setSelectedSessionId(null)}
              className="flex items-center gap-2 text-xs font-semibold text-[#594BA4] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to all sessions</span>
            </button>

            {/* Session Summary Card */}
            <div className="bg-white p-6 rounded-2xl border border-[#EBE7DF] shadow-sm grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-[#8C867F] block">Session ID</span>
                <span className="font-mono font-semibold text-[#2D2A32]">{sessionDetail.session.id}</span>
              </div>
              <div>
                <span className="text-[#8C867F] block">Variant</span>
                <span className="font-bold text-[#5546A6]">Variant {sessionDetail.session.variant}</span>
              </div>
              <div>
                <span className="text-[#8C867F] block">Duration</span>
                <span className="font-semibold text-[#2D2A32]">
                  {sessionDetail.session.duration_ms ? `${Math.round(sessionDetail.session.duration_ms / 1000)} seconds` : 'N/A'}
                </span>
              </div>
            </div>

            {/* Video Player & Heatmap Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Screen Recording Video Player */}
              <div className="bg-white p-6 rounded-2xl border border-[#EBE7DF] shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-[#2D2A32] flex items-center gap-1.5">
                    <Play className="w-3.5 h-3.5 text-[#8B7FD9]" />
                    <span>Tab Screen Recording Video</span>
                  </h3>
                  {sessionDetail.videoSignedUrls.length > 0 && (
                    <a
                      href={sessionDetail.videoSignedUrls[0].url}
                      download={sessionDetail.videoSignedUrls[0].path}
                      className="text-[11px] font-medium text-[#594BA4] hover:underline"
                    >
                      Download recording
                    </a>
                  )}
                </div>

                {sessionDetail.videoSignedUrls.length > 0 ? (
                  <div className="space-y-4">
                    {sessionDetail.videoSignedUrls.map((recording) => (
                      <div key={recording.path} className="space-y-2">
                        <p className="text-[11px] font-medium text-[#7E7972]">
                          {recording.path.endsWith('_task_1.webm') ? 'Task 1 recording' :
                            recording.path.endsWith('_task_2.webm') ? 'Task 2 recording' :
                              'Session recording'}
                        </p>
                        <div className="relative aspect-[16/10] bg-black rounded-xl overflow-hidden flex items-center justify-center">
                          <video
                            controls
                            src={recording.url}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <a
                          href={recording.url}
                          download={recording.path}
                          className="text-[11px] font-medium text-[#594BA4] hover:underline"
                        >
                          Download {recording.path}
                        </a>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="aspect-[16/10] bg-[#FAF8F5] rounded-xl border border-[#E5E1D8] flex items-center justify-center text-xs text-[#8C867F]">
                    No recording file found in 'recordings' bucket for this session.
                  </div>
                )}
              </div>

              {/* Mouse Heatmap Canvas */}
              <div className="bg-white p-6 rounded-2xl border border-[#EBE7DF] shadow-sm">
                <HeatmapCanvas
                  events={sessionDetail.mouseEvents}
                  title="Session Interaction Heatmap"
                />
              </div>
            </div>

            {/* Task Metrics breakdown */}
            <div className="bg-white p-6 rounded-2xl border border-[#EBE7DF] shadow-sm space-y-4">
              <h3 className="text-xs font-semibold text-[#2D2A32] uppercase tracking-wider">
                Task Metrics
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {sessionDetail.metrics.map((m) => (
                  <div key={m.id} className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EBE7DF] space-y-2">
                    <div className="flex items-center justify-between font-bold text-[#2D2A32]">
                      <span>Task {m.task_number}: {m.task_number === 1 ? 'Cancel Subscription' : 'Delete Account'}</span>
                      <span className="capitalize text-[#5546A6]">{m.task_outcome}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[#6F6A62]">
                      <span>Time: {Math.round(m.time_to_complete_ms / 1000)}s</span>
                      <span>Clicks: {m.total_clicks}</span>
                      <span>Rage Clicks: {m.rage_click_count}</span>
                      <span>Backtracks: {m.backtrack_count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Survey Responses */}
            <div className="bg-white p-6 rounded-2xl border border-[#EBE7DF] shadow-sm space-y-4">
              <h3 className="text-xs font-semibold text-[#2D2A32] uppercase tracking-wider">
                Survey Answers
              </h3>
              {sessionDetail.survey?.responses ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {Object.entries(sessionDetail.survey.responses).map(([key, val]) => (
                    <div key={key} className="p-3 rounded-xl bg-[#FAF8F5] border border-[#EBE7DF]">
                      <span className="font-semibold text-[#2D2A32] block mb-0.5">{key}</span>
                      <span className="text-[#524E48] font-mono">
                        {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#8C867F]">No survey completed for this session.</p>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: AGGREGATE SPATIAL HEATMAP ACROSS SESSIONS */}
        {activeTab === 'aggregate_heatmap' && (
          <div className="bg-white p-6 rounded-2xl border border-[#EBE7DF] shadow-sm space-y-6">
            <div>
              <h3 className="text-base font-bold text-[#2D2A32]">
                Aggregate Cross-Session Spatial Visualization
              </h3>
              <p className="text-xs text-[#7E7972] mt-1">
                Render combined mouse interaction patterns, click densities, and paths across all participant sessions for a specific variant and task.
              </p>
            </div>

            {/* Selectors */}
            <div className="flex flex-wrap items-center gap-4 text-xs pt-2">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#524E48]">Variant:</span>
                {(['A', 'B'] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => setAggVariant(v)}
                    className={`px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
                      aggVariant === v
                        ? 'bg-[#8B7FD9] text-white'
                        : 'bg-[#FAF8F5] text-[#524E48] border border-[#E5E1D8]'
                    }`}
                  >
                    Variant {v}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#524E48]">Task:</span>
                {([1, 2] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setAggTask(t)}
                    className={`px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
                      aggTask === t
                        ? 'bg-[#2D2A32] text-white'
                        : 'bg-[#FAF8F5] text-[#524E48] border border-[#E5E1D8]'
                    }`}
                  >
                    Task {t}: {t === 1 ? 'Cancel Subscription' : 'Delete Account'}
                  </button>
                ))}
              </div>

              <button
                onClick={loadAggregateHeatmap}
                disabled={loadingAgg}
                className="px-3 py-1.5 rounded-full border border-[#D5D0C6] text-xs font-medium text-[#4A4650] hover:bg-[#FAF8F5] transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingAgg ? 'animate-spin' : ''}`} />
                <span>Reload Points</span>
              </button>
            </div>

            {/* Aggregate Canvas */}
            <HeatmapCanvas
              events={aggEvents}
              title={`Combined Spatial Heatmap — Variant ${aggVariant}, Task ${aggTask}`}
            />
          </div>
        )}
      </div>
    </div>
  );
};
