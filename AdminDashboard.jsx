import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { fetchQueue, nextQueue, resetQueue, ADMIN_SERVICE_MAP, COLLECTION_TO_SERVICE } from '../lib/appwrite';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ArrowRight, RotateCcw, RefreshCw, Pause, Play, Users, ClipboardList } from 'lucide-react';

export default function AdminDashboard() {
  const { admin } = useAuthStore();
  const navigate = useNavigate();

  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [confirmReset, setConfirmReset] = useState(false);

  if (!admin || admin.service_table === 'all_services') {
    navigate('/admin/login');
    return null;
  }

  const collectionId = ADMIN_SERVICE_MAP[admin.service_table];
  const serviceName = COLLECTION_TO_SERVICE[collectionId] || admin.service_table;

  const loadQueue = useCallback(async () => {
    try {
      const data = await fetchQueue(collectionId);
      setQueue(data);
      setLastRefresh(new Date());
    } catch (err) {
      console.error('Queue load error:', err);
    } finally {
      setLoading(false);
    }
  }, [collectionId]);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(loadQueue, 3000);
    return () => clearInterval(interval);
  }, [autoRefresh, loadQueue]);

  const handleNext = async () => {
    if (!queue.length || processing) return;
    setProcessing(true);
    try {
      await nextQueue(collectionId);
      await loadQueue();
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleReset = async () => {
    if (!confirmReset) { setConfirmReset(true); return; }
    setProcessing(true);
    try {
      await resetQueue(collectionId);
      await loadQueue();
      setConfirmReset(false);
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setProcessing(false);
    }
  };

  const current = queue[0] || null;

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="dashboard-wrap">
          {/* Header */}
          <div className="card" style={{ marginBottom: 24 }}>
            <div className="card-header">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h2>Admin Dashboard</h2>
                  <p>Welcome, <strong>{admin.username}</strong></p>
                </div>
                <div>
                  <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 'var(--radius-sm)', padding: '8px 14px', fontSize: '0.85rem', color: 'rgba(255,255,255,0.9)' }}>
                    📋 {serviceName}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Auto-refresh controls */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'white', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '14px 20px', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              <div className="pulse-dot" style={{ background: autoRefresh ? 'var(--green-500)' : '#94a3b8' }}/>
              Auto-refresh: <strong style={{ color: 'var(--text-primary)' }}>{autoRefresh ? 'Active' : 'Paused'}</strong>
              &nbsp;· Last: {lastRefresh.toLocaleTimeString()}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setAutoRefresh(a => !a)}>
                {autoRefresh ? <Pause size={14}/> : <Play size={14}/>}
                {autoRefresh ? 'Pause' : 'Resume'}
              </button>
              <button className="btn btn-ghost btn-sm" onClick={loadQueue}>
                <RefreshCw size={14}/> Refresh
              </button>
            </div>
          </div>

          {/* Current serving */}
          <div className="current-serving-box">
            <div className="serving-label">
              <div className="pulse-dot"/>
              Now Serving
            </div>
            {current ? (
              <>
                <div className="serving-num">#{current.queuenumber}</div>
                <div className="serving-info">
                  <strong>{current.name}</strong> · {current.contactnumber}
                </div>
              </>
            ) : (
              <div style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No users currently in queue.</div>
            )}
          </div>

          {/* Action buttons */}
          <div className="action-row">
            <button
              className="btn btn-primary btn-lg btn-full"
              onClick={handleNext}
              disabled={!current || processing}
            >
              {processing ? <span className="spinner"/> : <ArrowRight size={20}/>}
              Next
            </button>
            <button
              className={`btn btn-lg btn-full ${confirmReset ? 'btn-danger' : 'btn-ghost'}`}
              onClick={handleReset}
              disabled={processing}
              onBlur={() => setTimeout(() => setConfirmReset(false), 300)}
            >
              {processing ? <span className="spinner" style={{ borderTopColor: confirmReset ? 'white' : 'var(--red-500)' }}/> : <RotateCcw size={20}/>}
              {confirmReset ? '⚠️ Confirm Reset?' : 'Reset Queue'}
            </button>
          </div>

          {confirmReset && (
            <div className="alert alert-warning mb-4">
              <span>⚠️</span>
              <span>Click "Confirm Reset?" again to clear ALL {queue.length} entries. This cannot be undone.</span>
            </div>
          )}

          {/* Queue table */}
          <div className="card">
            <div style={{ padding: '16px 20px', background: 'var(--green-50)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, color: 'var(--green-900)' }}>
                <ClipboardList size={18}/> Queue List
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Users size={14} style={{ color: 'var(--text-muted)' }}/>
                <span style={{ fontWeight: 700, color: 'var(--green-700)' }}>{queue.length}</span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>in queue</span>
              </div>
            </div>

            <div className="table-wrap" style={{ borderRadius: 0, border: 'none' }}>
              {loading ? (
                <div style={{ padding: 40, textAlign: 'center' }}>
                  <div className="spinner-dark" style={{ margin: '0 auto 12px', width: 32, height: 32 }}/>
                  Loading queue...
                </div>
              ) : queue.length === 0 ? (
                <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
                  <ClipboardList size={32} style={{ opacity: 0.3, display: 'block', margin: '0 auto 12px' }}/>
                  No entries in queue.
                </div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Queue #</th>
                      <th>Name</th>
                      <th>Contact Number</th>
                      <th>SMS Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {queue.map((row, idx) => (
                      <tr key={row.$id} className={idx === 0 ? 'row-current' : ''}>
                        <td><strong>#{row.queuenumber}</strong></td>
                        <td>{row.name}</td>
                        <td>{row.contactnumber}</td>
                        <td>
                          {row.sms_registered_sent
                            ? <span className="badge badge-success">✓ Sent</span>
                            : <span className="badge badge-warning">Pending</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          <div style={{ marginTop: 20, textAlign: 'center' }}>
            <Link to="/queue-display" style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              📺 View Live Queue Display
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
