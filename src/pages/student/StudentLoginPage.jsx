import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, IdCard, Lock, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage } from '../../utils/validators';

const StudentLoginPage = () => {
  const [registerNumber, setRegisterNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { student, signInStudent } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    if (student) {
      navigate('/student/dashboard', { replace: true });
    }
  }, [student, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!registerNumber.trim() || !password) {
      setError('Please enter your register number and password.');
      return;
    }

    setSubmitting(true);
    try {
      await signInStudent(registerNumber.trim().toUpperCase(), password);
      toast.success('Signed in to VCET Bus E46 Student Portal.');
      navigate('/student/dashboard', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid register number or password.'));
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
              background: 'rgba(167, 139, 250, 0.24)',
              border: '1px solid rgba(196, 181, 253, 0.3)',
              fontSize: 12.5,
              fontWeight: 600,
              marginBottom: 18,
            }}
          >
            <GraduationCap size={15} /> Student Attendance Portal
          </div>
          <h1 style={{ fontSize: 34, fontWeight: 800, margin: '0 0 14px', lineHeight: 1.15 }}>
            Mark Your Bus E46 Attendance Securely
          </h1>
          <p style={{ fontSize: 15, color: '#d8ccef', lineHeight: 1.65, margin: 0 }}>
            Log in using the register number and password issued by your VCET Transport Admin to view
            your assigned boarding stop, mark daily attendance, and track your history.
          </p>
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
              <GraduationCap size={24} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Student Login</h2>
              <p style={{ margin: 0, fontSize: 13, color: '#7f7099' }}>VCET Bus E46 Portal</p>
            </div>
          </div>

          {error ? (
            <div className="alert alert-danger" style={{ marginTop: 18 }}>
              {error}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="student-regno">
                Register Number
              </label>
              <div style={{ position: 'relative' }}>
                <IdCard
                  size={16}
                  color="#7f7099"
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  id="student-regno"
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: 38, textTransform: 'uppercase' }}
                  placeholder="Enter register number"
                  value={registerNumber}
                  onChange={(e) => setRegisterNumber(e.target.value.toUpperCase())}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="student-password">
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={16}
                  color="#7f7099"
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  id="student-password"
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
              {submitting ? 'Signing in...' : 'Sign In to Student Portal'}
            </button>
          </form>

          <p style={{ marginTop: 18, fontSize: 12.5, color: '#7f7099', textAlign: 'center' }}>
            Accounts are created by the VCET Transport Admin. Contact the admin if you forgot your password.
          </p>

          <div
            style={{
              marginTop: 18,
              paddingTop: 16,
              borderTop: '1px solid #e6def5',
              textAlign: 'center',
              fontSize: 13,
              color: '#5a4b75',
            }}
          >
            Transport Administrator?{' '}
            <Link to="/admin/login" style={{ color: '#6d28d9', fontWeight: 700 }}>
              Go to Admin Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentLoginPage;
