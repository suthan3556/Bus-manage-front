import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  UserCircle,
  BusFront,
  MapPin,
  KeyRound,
  Phone,
  Clock,
  Lock,
  MessageSquarePlus,
} from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getStudentProfile } from '../../services/studentPortalService';
import { changeStudentPassword } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage } from '../../utils/validators';

const StudentProfilePage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPwd, setSavingPwd] = useState(false);

  const { setStudent } = useAuth();
  const toast = useToast();

  useEffect(() => {
    getStudentProfile()
      .then((res) => {
        setData(res);
        if (res.student) setStudent((prev) => ({ ...prev, ...res.student }));
      })
      .catch((err) => toast.error(getApiErrorMessage(err, 'Failed to load profile.')))
      .finally(() => setLoading(false));
  }, [setStudent, toast]);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwd.newPassword !== pwd.confirmPassword) {
      toast.error('New password and confirmation do not match.');
      return;
    }
    setSavingPwd(true);
    try {
      const res = await changeStudentPassword(pwd.currentPassword, pwd.newPassword);
      toast.success(res.message);
      setPwd({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update password.'));
    } finally {
      setSavingPwd(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading your profile and bus details..." />;

  const student = data?.student || {};
  const bus = data?.bus || {};
  const assignedStop = student.assignedBusStop || {};
  const stops = data?.busStops || [];

  return (
    <div className="stack-lg">
      <div className="card card-padded" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 18,
              background: 'linear-gradient(135deg, #2e1654, #7c3aed)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <UserCircle size={34} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: 21 }}>{student.name}</h2>
            <p style={{ margin: '2px 0 0', color: '#5a4b75', fontSize: 13.5 }}>
              {student.registerNumber} • {student.department} • {student.year}
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className="badge badge-purple">
            <BusFront size={13} /> Bus {student.busNumber || 'E46'}
          </span>
          <StatusBadge status={student.isActive ? 'Active' : 'Inactive'} />
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">My Profile Information</h3>
            <span className="badge badge-neutral">
              <Lock size={11} /> Read-only
            </span>
          </div>
          <div className="card-body detail-grid">
            <div className="detail-item">
              <div className="detail-label">Register Number</div>
              <div className="detail-value">{student.registerNumber}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Department / Year</div>
              <div className="detail-value">
                {student.department} — {student.year}
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Phone Number</div>
              <div className="detail-value">{student.phone}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Parent Contact</div>
              <div className="detail-value">{student.parentContact}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Email</div>
              <div className="detail-value">{student.email || '—'}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Assigned Bus Stop</div>
              <div className="detail-value" style={{ color: '#6d28d9' }}>
                {assignedStop.name || '—'}
              </div>
            </div>
            <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
              <div className="detail-label">Address</div>
              <div className="detail-value">{student.address || '—'}</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <BusFront size={17} color="#6d28d9" /> My Bus Details ({bus.busNumber || 'E46'})
            </h3>
            <Link to="/student/requests" className="btn btn-sm btn-secondary">
              <MessageSquarePlus size={13} /> Change Stop
            </Link>
          </div>
          <div className="card-body stack-lg">
            <div className="detail-grid">
              <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                <div className="detail-label">Route</div>
                <div className="detail-value">{bus.routeName || 'VCET Bus E46 Route'}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Departure</div>
                <div className="detail-value" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Clock size={14} color="#6d28d9" /> {bus.departureTime || '07:30 AM'}
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Return</div>
                <div className="detail-value" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Clock size={14} color="#6d28d9" /> {bus.returnTime || '04:45 PM'}
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Driver Name</div>
                <div className="detail-value">{bus.driverName || '—'}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Driver Phone</div>
                <div className="detail-value" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Phone size={14} color="#6d28d9" /> {bus.driverPhone || '—'}
                </div>
              </div>
            </div>

            <div>
              <div className="detail-label" style={{ marginBottom: 10 }}>
                Bus E46 Route Stops
              </div>
              <div className="route-timeline">
                {stops.map((s) => {
                  const isMine = String(s._id) === String(assignedStop._id);
                  return (
                    <div className="route-stop-node" key={s._id} style={{ paddingBottom: 14 }}>
                      <div className="route-stop-line-wrap">
                        <div className={`route-stop-dot ${isMine ? 'active' : ''}`}>
                          {s.sequence}
                        </div>
                        <div className="route-stop-stem" />
                      </div>
                      <div style={{ paddingTop: 3 }}>
                        <strong style={{ color: isMine ? '#6d28d9' : '#1f1235', fontSize: 14 }}>
                          {s.name}{' '}
                          {isMine ? (
                            <span className="badge badge-purple" style={{ marginLeft: 6, fontSize: 11 }}>
                              <MapPin size={10} /> Your Stop
                            </span>
                          ) : null}
                        </strong>
                        {s.pickupTime ? (
                          <div className="cell-secondary">Pickup: {s.pickupTime}</div>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 520 }}>
        <div className="card-header">
          <h3 className="card-title">
            <KeyRound size={17} color="#6d28d9" /> Change My Password
          </h3>
        </div>
        <form className="card-body stack-lg" onSubmit={handlePasswordChange}>
          <div className="form-group">
            <label className="form-label">Current Password</label>
            <input
              type="password"
              className="form-input"
              value={pwd.currentPassword}
              onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input
              type="password"
              minLength={6}
              className="form-input"
              value={pwd.newPassword}
              onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm New Password</label>
            <input
              type="password"
              minLength={6}
              className="form-input"
              value={pwd.confirmPassword}
              onChange={(e) => setPwd({ ...pwd, confirmPassword: e.target.value })}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={savingPwd}>
            <KeyRound size={15} /> {savingPwd ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default StudentProfilePage;
