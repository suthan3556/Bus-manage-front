import { Link, Navigate } from 'react-router-dom';
import { Bus, ShieldCheck, GraduationCap, ArrowRight, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LoadingScreen from '../components/LoadingScreen';

const STOPS = ['Thuvakudi', 'BHEL', 'Palpannai', 'Thillai Nagar', 'College'];

export default function HomePage() {
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) return <LoadingScreen />;
  if (isAuthenticated) {
    return <Navigate to={role === 'admin' ? '/admin/dashboard' : '/student/dashboard'} replace />;
  }

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <div className="auth-visual">
          <div>
            <div className="auth-visual-badge">
              <Bus size={16} />
              VCET College · Bus E46
            </div>
            <h1>Bus Attendance Management System</h1>
            <p>
              GPS-verified daily attendance tracking, centralized student management, bus stop
              geofencing, and digital transport requests for VCET College Bus E46.
            </p>
            <div className="route-pills">
              {STOPS.map((stop, idx) => (
                <span key={stop} className="route-pill">
                  {idx + 1}. {stop}
                </span>
              ))}
            </div>
          </div>

          <div
            style={{
              marginTop: 36,
              paddingTop: 18,
              borderTop: '1px solid rgba(255,255,255,0.16)',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: '0.8rem',
              color: '#c4b5fd',
            }}
          >
            <MapPin size={15} />
            <span>Haversine GPS geofence verification backed by MongoDB</span>
          </div>
        </div>

        <div className="auth-form-pane">
          <div style={{ marginBottom: 6 }}>
            <span className="badge badge-purple">Select Login Role</span>
          </div>
          <h2 style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--text-main)' }}>
            Welcome to VCET Bus E46
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 6 }}>
            Choose your portal below to continue with your registered credentials.
          </p>

          <div className="role-card-grid">
            <Link to="/admin/login" className="role-card">
              <div className="role-card-icon">
                <ShieldCheck size={24} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-main)' }}>
                  Admin Login
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Manage students, bus stops, GPS radius, attendance, requests & settings
                </div>
              </div>
              <ArrowRight size={18} color="#6d28d9" />
            </Link>

            <Link to="/student/login" className="role-card">
              <div
                className="role-card-icon"
                style={{ background: 'linear-gradient(135deg, #8b5cf6 0%, #5b21b6 100%)' }}
              >
                <GraduationCap size={24} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-main)' }}>
                  Student Login
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  View assigned stop, mark GPS-verified attendance, history & requests
                </div>
              </div>
              <ArrowRight size={18} color="#6d28d9" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
