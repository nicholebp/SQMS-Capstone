import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { LayoutDashboard, LogOut, Menu, X, Tv, ClipboardList, Lock } from 'lucide-react';

export default function Navbar() {
  const { admin, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
    setOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand" onClick={() => setOpen(false)}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
        Smart Queue Management System
      </Link>

      <button className="navbar-toggle" onClick={() => setOpen(o => !o)} aria-label="Toggle menu">
        {open ? <X size={20}/> : <Menu size={20}/>}
      </button>

      <div className={`nav-collapse ${open ? 'open' : ''}`}>
        <Link to="/queue-display" className={`nav-link ${isActive('/queue-display') ? 'active' : ''}`} onClick={() => setOpen(false)}>
          <Tv size={15}/> Live Queue
        </Link>

        {!admin && (
          <>
            <Link to="/register" className={`nav-link ${isActive('/register') ? 'active' : ''}`} onClick={() => setOpen(false)}>
              <ClipboardList size={15}/> Register
            </Link>
            <Link to="/admin/login" className={`nav-link ${isActive('/admin/login') ? 'active' : ''}`} onClick={() => setOpen(false)}>
              <Lock size={15}/> Admin Login
            </Link>
          </>
        )}

        {admin && (
          <>
            <span className="nav-link" style={{ opacity: 0.7, cursor: 'default' }}>
              {admin.username}
            </span>
            {admin.service_table !== 'all_services' && (
              <Link to="/admin/dashboard" className={`nav-link ${isActive('/admin/dashboard') ? 'active' : ''}`} onClick={() => setOpen(false)}>
                <LayoutDashboard size={15}/> Dashboard
              </Link>
            )}
            {admin.service_table === 'all_services' && (
              <Link to="/register" className={`nav-link ${isActive('/register') ? 'active' : ''}`} onClick={() => setOpen(false)}>
                <ClipboardList size={15}/> Register
              </Link>
            )}
            <button className="nav-link danger" onClick={handleLogout}>
              <LogOut size={15}/> Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
