import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, ArrowLeft, Eye, EyeOff, BusFront } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage } from '../../utils/validators';

const AdminLoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { admin, signInAdmin } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    if (admin) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [admin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both admin email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await signInAdmin(email.trim(), password);
      toast.success('Welcome back to VCET Bus E46 Admin Portal.');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid admin credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="auth-visual-inner">
          <BrandLogo light />
        </div>
        <div className="auth-visual-inner" style={{ maxWidth: 460 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              padding: '6px 13px',
              borderRadius: 999,
              background: 'rgba(124, 58, 237, 0.3)',
              border: '1px solid rgba(196, 181, 253, 0.3)',
              fontSize: 12.5,
              fontWeight: 600,
              marginBottom: 18,
            }}
          >
            <BusFront size={15} /> VCET Transport Administration
          </div>
          <h1 style={{ fontSize: 34, fontWeight: 800, margin: '0 0 14px', lineHeight: 1.15 }}>
            Centralized Control for Bus E46 Attendance
          </h1>
          <p style={{ fontSize: 15, color: '#d8ccef', lineHeight: 1.65, margin: 0 }}>
            Monitor student-submitted attendance in real time, manage student assignments and bus stops,
            and review student requests securely.
          </p>
        </div>
        <div className="auth-visual-inner" style={{ fontSize: 12.5, color: '#c4b5fd' }}>
          VCET College • PARAPALAYAM — ELLAKADAI — MANKARADU — MODAKURICHI — 46-PUDUR — AANAKALPALAYAM — ERODE COLONY
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-card">
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13,
              fontWeight: 600,
              color: '#6d28d9',
              marginBottom: 22,
            }}
          >
            <ArrowLeft size={15} /> Back to role selection
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: '#ede9fe',
                color: '#6d28d9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ShieldCheck size={24} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Admin Login</h2>
              <p style={{ margin: 0, fontSize: 13, color: '#7f7099' }}>VCET Bus E46 Management</p>
            </div>
          </div>

          {error ? (
            <div className="alert alert-danger" style={{ marginTop: 18 }}>
              {error}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="admin-email">
                Admin Email
              </label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={16}
                  color="#7f7099"
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  id="admin-email"
                  type="email"
                  className="form-input"
                  style={{ paddingLeft: 38 }}
                  placeholder="Enter admin email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="admin-password">
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={16}
                  color="#7f7099"
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  style={{ paddingLeft: 38, paddingRight: 40 }}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    border: 'none',
                    background: 'transparent',
                    color: '#7f7099',
                    cursor: 'pointer',
                    display: 'flex',
                  }}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: 6 }}
              disabled={submitting}
            >
              {submitting ? 'Signing in...' : 'Sign In to Admin Portal'}
            </button>
          </form>

          <div
            style={{
              marginTop: 22,
              paddingTop: 18,
              borderTop: '1px solid #e6def5',
              textAlign: 'center',
              fontSize: 13,
              color: '#5a4b75',
            }}
          >
            Are you a student?{' '}
            <Link to="/student/login" style={{ color: '#6d28d9', fontWeight: 700 }}>
              Go to Student Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
