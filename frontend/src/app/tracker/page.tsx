'use client';

import { useState, useEffect } from 'react';
import { ChevronLeft, Plus, CheckCircle, Clock, XCircle, AlertCircle, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { getUserApplications, updateApplicationStatus, explainRejection } from '@/lib/api';

const STATUS_CONFIG: Record<string, { label: string; icon: any; cls: string }> = {
  applied:  { label: 'Applied',       icon: Clock,        cls: 'status-applied' },
  review:   { label: 'Under Review',  icon: RefreshCw,    cls: 'status-review' },
  approved: { label: 'Approved',      icon: CheckCircle,  cls: 'status-approved' },
  received: { label: 'Money Received',icon: CheckCircle,  cls: 'status-received' },
  rejected: { label: 'Rejected',      icon: XCircle,      cls: 'status-rejected' },
};

const STATUS_FLOW = ['applied', 'review', 'approved', 'received'];

const HELPLINES: Record<string, string> = {
  'pm-kisan': '155261',
  'ayushman-bharat': '14555',
  'pm-awas-gramin': '1800-11-6446',
  'widow-pension': '1800-11-0001',
};

export default function TrackerPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<any | null>(null);
  const [rejectionText, setRejectionText] = useState('');
  const [rejectionExplanation, setRejectionExplanation] = useState<any | null>(null);
  const [explaining, setExplaining] = useState(false);
  const [language, setLanguage] = useState('hi');
  const [now, setNow] = useState<number>(Date.now());

  useEffect(() => {
    const uid = localStorage.getItem('graami_user_id');
    const lang = localStorage.getItem('graami_language') || 'hi';
    setLanguage(lang);
    if (uid) {
      setUserId(uid);
      loadApplications(uid);
    } else {
      setLoading(false);
    }

    // Refresh timestamp every 5 seconds to update stale alerts dynamically
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const loadApplications = async (uid: string) => {
    try {
      const data = await getUserApplications(uid);
      // Ensure we store dates correctly
      setApplications(data.applications || []);
    } catch {}
    setLoading(false);
  };

  const handleStatusUpdate = async (appId: string, newStatus: string) => {
    try {
      await updateApplicationStatus(appId, newStatus);
      setApplications(prev => prev.map(a => a.id === appId ? { ...a, status: newStatus, updated_at: new Date().toISOString() } : a));
    } catch { alert('Failed to update status. Please try again.'); }
  };

  const handleExplainRejection = async () => {
    if (!rejectionText.trim()) return;
    setExplaining(true);
    try {
      const result = await explainRejection(rejectionText, language, selectedApp?.scheme_name);
      setRejectionExplanation(result);
    } catch { alert('Could not explain rejection. Please try again.'); }
    setExplaining(false);
  };

  const formatDate = (iso: string) => {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  // Nudge users if application status hasn't changed for a threshold (30 seconds for easy verification / live testing)
  const isStale = (app: any) => {
    if (app.status !== 'applied' && app.status !== 'review') return false;
    const updateTime = new Date(app.updated_at || app.created_at).getTime();
    const elapsed = now - updateTime;
    return elapsed > 30 * 1000; // 30 seconds threshold for live testing! (7 days in production)
  };

  return (
    <div className="min-h-screen bg-gov-bg">
      <div className="tricolor-bar" />
      <header className="govt-header text-white py-3 px-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="hover:opacity-80"><ChevronLeft className="w-5 h-5" /></Link>
            <div>
              <div className="font-bold">Application Status Tracker</div>
              <div className="text-blue-200 text-xs">आवेदन स्थिति ट्रैकर</div>
            </div>
          </div>
          <Link href="/chat" className="bg-gov-orange px-3 py-1.5 rounded text-sm font-semibold">
            Find New Schemes
          </Link>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {!userId ? (
          <div className="govt-card p-8 text-center">
            <div className="text-5xl mb-4">📊</div>
            <h2 className="text-xl font-bold text-gov-blue mb-2">Track Your Applications</h2>
            <p className="text-gov-muted mb-4 text-sm">
              Use the eligibility checker first to find schemes, then track your applications here.
            </p>
            <Link href="/chat" className="inline-block bg-gov-blue text-white px-6 py-2 rounded font-semibold">
              Start Eligibility Check
            </Link>
          </div>
        ) : loading ? (
          <div className="text-center py-12 text-gov-muted font-medium">Loading your applications...</div>
        ) : applications.length === 0 ? (
          <div className="govt-card p-8 text-center">
            <div className="text-5xl mb-4">📋</div>
            <h2 className="text-xl font-bold text-gov-blue mb-2">No Applications Yet</h2>
            <p className="text-gov-muted mb-4 text-sm">
              After finding eligible schemes, mark them as applied here to track their status.
            </p>
            <Link href="/chat" className="inline-block bg-gov-blue text-white px-6 py-2 rounded font-semibold">
              Find Schemes
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-semibold text-gov-blue">Your Applications ({applications.length})</h2>
            </div>

            {applications.map(app => {
              const cfg = STATUS_CONFIG[app.status] || STATUS_CONFIG['applied'];
              const StatusIcon = cfg.icon;
              const currentIdx = STATUS_FLOW.indexOf(app.status);

              return (
                <div key={app.id} className="govt-card overflow-hidden">
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gov-text text-sm">{app.scheme_name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-xs px-2 py-0.5 rounded font-medium ${cfg.cls}`}>
                            <StatusIcon className="w-3 h-3 inline mr-1 animate-spin-slow" />
                            {cfg.label}
                          </span>
                          <span className="text-xs text-gov-muted">Applied: {formatDate(app.created_at)}</span>
                        </div>
                        {app.notes && <p className="text-xs text-gov-muted mt-1">{app.notes}</p>}
                      </div>
                    </div>

                    {/* Stale Status Nudge */}
                    {isStale(app) && (
                      <div className="mt-3 bg-yellow-50 border border-yellow-200 text-yellow-800 text-xs p-3 rounded flex flex-col gap-1.5 shadow-sm">
                        <div className="font-bold flex items-center gap-1.5 text-yellow-900">
                          <AlertCircle className="w-4 h-4 text-gov-orange flex-shrink-0 animate-pulse" />
                          <span>⚠️ Stale Status Alert</span>
                        </div>
                        <p className="leading-relaxed text-[11px]">
                          This application has been in the <strong>{STATUS_CONFIG[app.status].label}</strong> stage with no updates. We recommend checking in with the nearest government office or contacting the scheme support line at <a href={`tel:${HELPLINES[app.scheme_id] || '1800-11-0001'}`} className="font-bold text-gov-blue underline">{HELPLINES[app.scheme_id] || '1800-11-0001'}</a>.
                        </p>
                      </div>
                    )}

                    {/* Status progress bar */}
                    {app.status !== 'rejected' && (
                      <div className="mt-4">
                        <div className="flex items-center justify-between mb-1">
                          {STATUS_FLOW.map((s, i) => (
                            <div key={s} className="flex flex-col items-center flex-1">
                              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
                                i <= currentIdx
                                  ? 'bg-gov-blue border-gov-blue text-white'
                                  : 'bg-white border-gov-border text-gov-muted'
                              }`}>
                                {i <= currentIdx ? '✓' : i + 1}
                              </div>
                              <div className={`text-xs mt-1 text-center ${i <= currentIdx ? 'text-gov-blue font-medium' : 'text-gov-muted'}`}>
                                {STATUS_CONFIG[s].label.split(' ')[0]}
                              </div>
                              {i < STATUS_FLOW.length - 1 && (
                                <div className={`h-0.5 w-full mt-3 ${i < currentIdx ? 'bg-gov-blue' : 'bg-gov-border'}`} />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Update status buttons */}
                    <div className="mt-4 flex flex-wrap gap-2 pt-2 border-t border-gov-border">
                      <span className="text-xs text-gov-muted self-center">Update Status:</span>
                      {STATUS_FLOW.filter((s, i) => i > currentIdx).map(s => (
                        <button
                          key={s}
                          onClick={() => handleStatusUpdate(app.id, s)}
                          className="text-xs bg-gov-bg border border-gov-border px-2 py-1 rounded hover:border-gov-blue hover:text-gov-blue transition-colors"
                        >
                          → {STATUS_CONFIG[s].label}
                        </button>
                      ))}
                      {app.status !== 'rejected' && (
                        <button
                          onClick={() => handleStatusUpdate(app.id, 'rejected')}
                          className="text-xs bg-red-50 border border-red-200 text-red-600 px-2 py-1 rounded hover:bg-red-100 transition-colors"
                        >
                          Mark Rejected
                        </button>
                      )}
                    </div>

                    {/* Rejection explainer */}
                    {app.status === 'rejected' && (
                      <div className="mt-3 bg-red-50 border border-red-200 rounded p-3">
                        <p className="text-xs font-semibold text-red-700 mb-2">
                          ❓ Why was I rejected? Get plain language explanation:
                        </p>
                        <textarea
                          value={selectedApp?.id === app.id ? rejectionText : ''}
                          onChange={e => { setSelectedApp(app); setRejectionText(e.target.value); }}
                          placeholder="Paste your rejection reason here (e.g. invalid document, income exceeded, name mismatch)..."
                          className="w-full text-xs border border-red-200 rounded p-2 mb-2 resize-none h-16 focus:outline-none focus:border-red-400 bg-white"
                        />
                        <button
                          onClick={handleExplainRejection}
                          disabled={explaining || !rejectionText.trim()}
                          className="text-xs bg-red-600 text-white px-3 py-1.5 rounded hover:bg-red-700 disabled:opacity-50 transition-colors shadow-sm"
                        >
                          {explaining ? 'Explaining...' : 'Explain in Simple Language'}
                        </button>

                        {rejectionExplanation && selectedApp?.id === app.id && (
                          <div className="mt-3 bg-white rounded p-3 border border-red-100 shadow-inner">
                            <p className="text-xs font-semibold text-red-700 mb-1">What Went Wrong:</p>
                            <p className="text-xs text-gov-text mb-2 leading-relaxed">
                              {rejectionExplanation.plain_explanation || rejectionExplanation.explanation}
                            </p>
                            {rejectionExplanation.steps?.length > 0 && (
                              <>
                                <p className="text-xs font-semibold text-gov-blue mb-1">Next Steps:</p>
                                <ol className="list-decimal list-inside space-y-1">
                                  {rejectionExplanation.steps.map((step: string, i: number) => (
                                    <li key={i} className="text-xs text-gov-text">{step}</li>
                                  ))}
                                </ol>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
