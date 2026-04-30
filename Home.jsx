import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Loader from '../components/Loader';
import { Ticket, ShieldCheck, Smartphone, Users, Clock, Star } from 'lucide-react';

export default function Home() {
  return (
    <>
      <Loader text="Loading Smart Queue Management System..." />
      <Navbar />
      <div className="page">

        {/* Hero */}
        <section className="hero">
          <div className="hero-inner">
            <div>
              <p className="hero-eyebrow">De La Salle University – Dasmariñas</p>
              <h1>Smart Queue Management System</h1>
              <p>Your time matters. Enjoy quicker transactions and less waiting at the Ayuntamiento with smart, real-time queue notifications.</p>
              <p className="hero-note">ℹ️ Registration admin or service window admin must be logged in to accept registrations.</p>
              <Link to="/register" className="hero-cta">
                <Ticket size={20} /> Get Your Queue Number
              </Link>
            </div>
            <div className="hero-badge">
              <div className="hero-badge-inner">Q</div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <div className="stats-bar">
          <div className="stats-inner">
            <div className="stat-item">
              <span className="stat-num">4</span>
              <div className="stat-label">Service Windows</div>
            </div>
            <div className="stat-item">
              <span className="stat-num">Live</span>
              <div className="stat-label">Real-Time Updates</div>
            </div>
            <div className="stat-item">
              <span className="stat-num">SMS</span>
              <div className="stat-label">Notifications</div>
            </div>
          </div>
        </div>

        {/* Features */}
        <section className="section">
          <div className="section-inner">
            <h2 className="section-title text-center" style={{ marginBottom: 8 }}>Why Choose Our System?</h2>
            <p className="section-sub text-center">Experience the future of queue management with our innovative features</p>

            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon"><Ticket size={24} /></div>
                <h3>Streamlined Queue Management</h3>
                <p>Our system simplifies the entire queueing process by allowing users to register quickly and automatically placing them in the correct service queue. With real-time updates and organized request handling, transactions at the Ayuntamiento become faster, smoother, and more convenient.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon"><ShieldCheck size={24} /></div>
                <h3>Role-Based Admin Access</h3>
                <p>Each service window is equipped with a secure, dedicated admin portal. Staff can easily view and manage the queues in real time—ensuring efficient service delivery and full control over daily operations.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon"><Smartphone size={24} /></div>
                <h3>Mobile-Responsive Design</h3>
                <p>The platform is designed to work seamlessly across all devices. Whether on a tablet, phone, or computer, users can register effortlessly, and staff can manage queues anytime—ensuring accessibility and ease of use for everyone.</p>
              </div>
            </div>
          </div>
        </section>

        {/* About */}
        <section className="about-section" id="about">
          <div className="about-inner">
            <h2>About Us</h2>
            <p>
              Our innovative web-based queueing system is designed to transform how students and staff manage their time and access essential services at De La Salle University – Dasmariñas. By embracing a digital-first approach, the system delivers a faster, more transparent, and more efficient service experience—significantly reducing physical waiting times and creating a smoother flow for everyone on campus.
            </p>
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
}
