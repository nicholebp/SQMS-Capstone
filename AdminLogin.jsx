import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { adminLogin } from '../lib/appwrite';
import Navbar from '../components/Navbar';
import { Lock, Eye, EyeOff, LogIn } from 'lucide-react';

export default function AdminLogin() {
  const { setAdmin } = useAuthStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.username || !form.password) {
      setError('Please fill in all fields.');
      return;
    }
    setLoading(true);
    try {
      const admin = await adminLogin(form.username, form.password);
      setAdmin(admin);
      if (admin.service_table === 'all_services') {
        navigate('/register');
      } else {
        navigate('/admin/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="page auth-wrap">
        <div className="auth-card">
          <div className="auth-logo">
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div className="auth-logo-mark">
                <Lock size={28} color="white" />
              </div>
            </div>
            <h1>Admin Login</h1>
            <p>Enter your credentials to access the system</p>
          </div>

          <div className="card">
            <div className="card-body">
              {error && (
                <div className="alert alert-error">
                  <span>⚠️</span> {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Username</label>
                  <input
                    className="form-control"
                    type="text"
                    placeholder="Enter your username"
                    value={form.username}
                    onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                    autoComplete="username"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Password</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      className="form-control"
                      type={showPwd ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={form.password}
                      onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                      style={{ paddingRight: 48 }}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd(s => !s)}
                      style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}
                    >
                      {showPwd ? <EyeOff size={18}/> : <Eye size={18}/>}
                    </button>
                  </div>
                </div>

                <div className="mt-6">
                  <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
                    {loading ? <span className="spinner"/> : <LogIn size={18}/>}
                    {loading ? 'Logging in...' : 'Login'}
                  </button>
                </div>
              </form>

              <div className="divider" />
              <p className="text-center text-sm text-muted">
                <Link to="/" style={{ color: 'var(--green-700)', fontWeight: 600 }}>← Back to Home</Link>
              </p>
            </div>
          </div>

          <div className="alert alert-info mt-4" style={{ fontSize: '0.82rem' }}>
            <span>ℹ️</span>
            <div>
              <strong>Admin roles:</strong><br/>
              <strong>Registration Admin</strong> — can register users to any window<br/>
              <strong>Window Admins</strong> — manage queue for their specific window
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
