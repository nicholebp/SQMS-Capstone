import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { addToQueue, checkDuplicate, addTracking, SERVICE_MAP, ADMIN_SERVICE_MAP } from '../lib/appwrite';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ClipboardList, CheckCircle, Send, ArrowLeft, Home } from 'lucide-react';

const ALL_SERVICES = [
  'Assessment Window',
  'Posting and Unholding of Account',
  'Cashier Window',
  'Others',
];

export default function Register() {
  const { admin } = useAuthStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', contactnumber: '', service: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState('');
  const [success, setSuccess] = useState(null); // { queueNumber, service, name, contact }

  if (!admin) {
    return (
      <>
        <Navbar />
        <div className="page" style={{ padding: '80px 24px 40px' }}>
          <div style={{ maxWidth: 600, margin: '0 auto' }}>
            <div className="card">
              <div className="card-header">
                <h2>🔒 Admin Login Required</h2>
                <p>A service window admin must be logged in to accept registrations.</p>
              </div>
              <div className="card-body text-center">
                <div style={{ fontSize: '4rem', marginBottom: 16 }}>👤</div>
                <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
                  Before users can register for a queue, the admin for registration or a specific service window must be logged in.
                </p>
                <div className="alert alert-info">
                  <span>ℹ️</span>
                  <div><strong>For Admins:</strong> Please login to enable registrations for your service window.</div>
                </div>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 24 }}>
                  <Link to="/admin/login" className="btn btn-primary">
                    <LogIn size={16}/> Admin Login
                  </Link>
                  <Link to="/" className="btn btn-ghost">
                    <Home size={16}/> Back to Home
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const isRegistrationAdmin = admin.service_table === 'all_services';
  const adminCollectionId = ADMIN_SERVICE_MAP[admin.service_table];

  const availableServices = isRegistrationAdmin
    ? ALL_SERVICES
    : ALL_SERVICES.filter(s => SERVICE_MAP[s] === adminCollectionId);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Full name is required.';
    else if (!/^[a-zA-Z ]{2,}$/.test(form.name.trim())) errs.name = 'Letters and spaces only.';
    if (!form.contactnumber.trim()) errs.contactnumber = 'Contact number is required.';
    else if (!/^09\d{9}$/.test(form.contactnumber)) errs.contactnumber = 'Must start with 09 and be exactly 11 digits.';
    if (!form.service) errs.service = 'Please select a service.';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGlobalError('');
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);

    try {
      const collectionId = SERVICE_MAP[form.service];

      // Check duplicate
      const isDuplicate = await checkDuplicate(form.contactnumber, collectionId);
      if (isDuplicate) {
        setGlobalError(`You already have an active queue for ${form.service}. Please wait for your current number to be served.`);
        setLoading(false);
        return;
      }

      const doc = await addToQueue(collectionId, form.name.trim(), form.contactnumber);
      await addTracking(form.contactnumber, collectionId);

      setSuccess({
        queueNumber: doc.queuenumber,
        service: form.service,
        name: form.name.trim(),
        contact: form.contactnumber,
      });
    } catch (err) {
      setGlobalError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneInput = (e) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 11) val = val.slice(0, 11);
    setForm(f => ({ ...f, contactnumber: val }));
    if (errors.contactnumber) setErrors(er => ({ ...er, contactnumber: '' }));
  };

  if (success) {
    return (
      <>
        <Navbar />
        <div className="page" style={{ padding: '80px 24px 40px' }}>
          <div className="reg-wrap">
            <div className="success-box">
              <div className="success-icon">✓</div>
              <h2>Registration Successful!</h2>
              <p className="text-muted">Your queue number has been assigned.</p>
              <div className="queue-number-display">#{success.queueNumber}</div>
              <div style={{ background: 'white', border: '1px solid var(--green-200)', borderRadius: 'var(--radius-md)', padding: '16px 24px', marginBottom: 20, textAlign: 'left' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '8px 16px', fontSize: '0.9rem' }}>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Service</span>
                  <span>{success.service}</span>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Name</span>
                  <span>{success.name}</span>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Contact</span>
                  <span>{success.contact}</span>
                </div>
              </div>
              <div className="alert alert-info" style={{ textAlign: 'left' }}>
                <span>📱</span>
                <span>An SMS notification will be sent to your mobile number. You can also monitor the live queue display.</span>
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 24 }}>
                <button className="btn btn-outline" onClick={() => { setSuccess(null); setForm({ name: '', contactnumber: '', service: '' }); }}>
                  <ClipboardList size={16}/> Register Another
                </button>
                <Link to="/queue-display" className="btn btn-primary">
                  <Send size={16}/> View Live Queue
                </Link>
                <Link to="/" className="btn btn-ghost">
                  <Home size={16}/> Home
                </Link>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="page" style={{ padding: '40px 0' }}>
        <div className="reg-wrap">
          {/* Admin info banner */}
          <div className="alert alert-success mb-4">
            <CheckCircle size={16}/>
            <span>
              <strong>Active:</strong> {isRegistrationAdmin ? 'All Services' : availableServices[0] || 'N/A'} &nbsp;|&nbsp; Admin: <strong>{admin.username}</strong>
            </span>
          </div>

          <div className="card">
            <div className="card-header">
              <h2><ClipboardList size={22} style={{ display: 'inline', marginRight: 10 }}/>Register to Queue</h2>
              <p>Fill out the form below to get your queue number.</p>
            </div>
            <div className="card-body">
              {globalError && (
                <div className="alert alert-error">
                  <span>⚠️</span> {globalError}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="form-group">
                  <label className="form-label">Full Name <span className="req">*</span></label>
                  <input
                    className={`form-control ${errors.name ? 'error' : ''}`}
                    type="text"
                    placeholder="e.g., Juan Dela Cruz"
                    value={form.name}
                    onChange={e => {
                      const val = e.target.value.replace(/[^A-Za-z ]/g, '');
                      setForm(f => ({ ...f, name: val }));
                      if (errors.name) setErrors(er => ({ ...er, name: '' }));
                    }}
                  />
                  {errors.name && <div className="form-error">{errors.name}</div>}
                  <div className="form-hint">Letters and spaces only</div>
                </div>

                <div className="form-group">
                  <label className="form-label">Mobile Number <span className="req">*</span></label>
                  <input
                    className={`form-control ${errors.contactnumber ? 'error' : ''}`}
                    type="tel"
                    placeholder="e.g., 09123456789"
                    value={form.contactnumber}
                    onChange={handlePhoneInput}
                    maxLength={11}
                  />
                  {errors.contactnumber && <div className="form-error">{errors.contactnumber}</div>}
                  <div className="form-hint">Must start with 09 and be exactly 11 digits</div>
                </div>

                <div className="form-group">
                  <label className="form-label">Service Type <span className="req">*</span></label>
                  <select
                    className={`form-control ${errors.service ? 'error' : ''}`}
                    value={form.service}
                    onChange={e => { setForm(f => ({ ...f, service: e.target.value })); if (errors.service) setErrors(er => ({ ...er, service: '' })); }}
                  >
                    <option value="">-- Select Service --</option>
                    {availableServices.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  {errors.service && <div className="form-error">{errors.service}</div>}
                  <div className="form-hint">
                    {isRegistrationAdmin ? 'You can register for any service window' : `Currently accepting: ${availableServices[0] || 'N/A'}`}
                  </div>
                </div>

                <div className="mt-6">
                  <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
                    {loading ? <span className="spinner"/> : <Send size={18}/>}
                    {loading ? 'Processing...' : 'Get Queue Number'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <Link to="/" style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <ArrowLeft size={14}/> Back to Home
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}

// needed for the not-logged-in block
function LogIn({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/>
    </svg>
  );
}
