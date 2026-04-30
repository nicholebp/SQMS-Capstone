import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { fetchTopQueue } from '../lib/appwrite';
import { COLLECTIONS } from '../lib/appwrite';
import { Monitor, Ticket, Clock, RefreshCw } from 'lucide-react';

const WINDOWS = [
  {
    id: 'w1',
    label: 'Assessment Window',
    sub: 'Counter 12',
    collection: COLLECTIONS.ASSESSMENT_WINDOW,
    icon: '📋',
  },
  {
    id: 'w2',
    label: 'Posting Window',
    sub: 'Counter 10',
    collection: COLLECTIONS.POSTING_WINDOW,
    icon: '✏️',
  },
  {
    id: 'w3',
    label: 'Cashier Window',
    sub: 'Counter 15 & 16',
    collection: COLLECTIONS.CASHIER_WINDOW,
    icon: '💰',
  },
  {
    id: 'w4',
    label: 'Others',
    sub: 'Other Services',
    collection: COLLECTIONS.OTHER_SERVICE,
    icon: '⚙️',
  },
];

export default function QueueDisplay() {
  const [queues, setQueues] = useState({ w1: [], w2: [], w3: [], w4: [] });
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    try {
      const results = await Promise.all(
        WINDOWS.map(w => fetchTopQueue(w.collection, 10))
      );
      const updated = {};
      WINDOWS.forEach((w, i) => { updated[w.id] = results[i]; });
      setQueues(updated);
      setLastRefresh(new Date());
    } catch (err) {
      console.error('Queue fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <Navbar />
      <div className="page">
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, var(--green-700), var(--green-900))',
          padding: '48px 24px 60px',
          position: 'relative',
        }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 16 }}>
              <div className="pulse-dot"/>
              <span style={{ color: 'var(--green-200)', fontSize: '0.85rem', fontWeight: 600 }}>LIVE UPDATES</span>
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem,4vw,2.8rem)', fontWeight: 800, color: 'white', marginBottom: 12 }}>
              <Monitor size={32} style={{ display: 'inline', marginRight: 12, verticalAlign: 'middle' }}/>
              Live Queue Display
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.95rem' }}>
              Real-time queue monitoring — Top 10 per window
            </p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 12, color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem' }}>
              <RefreshCw size={12}/>
              Last updated: {lastRefresh.toLocaleTimeString()}
            </div>
          </div>
        </div>

        {/* Queue cards */}
        <div style={{ padding: '32px 24px', maxWidth: 1200, margin: '-24px auto 0' }}>
          <div className="queue-grid">
            {WINDOWS.map(w => (
              <div key={w.id} className="queue-window-card">
                <div className="queue-window-header">
                  <div className="queue-window-title">
                    <span style={{ fontSize: '1.2rem' }}>{w.icon}</span>
                    {w.label}
                  </div>
                  <div className="queue-window-sub">{w.sub}</div>
                </div>
                <div className="queue-list-inner">
                  {loading ? (
                    <div className="queue-empty">
                      <div className="spinner-dark" style={{ margin: '0 auto 12px', width: 28, height: 28 }}/>
                      <div>Loading...</div>
                    </div>
                  ) : queues[w.id].length === 0 ? (
                    <div className="queue-empty">
                      <Clock size={32} style={{ display: 'block', margin: '0 auto 10px', opacity: 0.3 }}/>
                      <div>No queue at the moment</div>
                    </div>
                  ) : (
                    queues[w.id].map((item, idx) => (
                      <div key={item.$id} className={`queue-item ${idx === 0 ? 'current' : 'waiting'}`}>
                        <Ticket size={14}/>
                        {idx === 0 ? '▶ ' : ''}{w.label.split(' ')[0]} #{item.queuenumber}
                        {idx === 0 && <span style={{ marginLeft: 'auto', fontSize: '0.75rem', opacity: 0.8 }}>NOW SERVING</span>}
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ height: 48 }}/>
        <Footer />
      </div>
    </>
  );
}
