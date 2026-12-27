import React, { useState } from 'react';
import { UserCircle, KeyRound, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { updateAdminProfile } from '../../services/adminService';
import { changeAdminPassword } from '../../services/authService';
import { formatDateTime } from '../../utils/formatters';
import { getApiErrorMessage } from '../../utils/validators';

const AdminProfilePage = () => {
  const { admin, setAdmin } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    name: admin?.name || '',
    email: admin?.email || '',
    phone: admin?.phone || '',
    designation: admin?.designation || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPwd, setSavingPwd] = useState(false);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await updateAdminProfile(form);
      setAdmin(res.data);
      toast.success(res.message);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update admin profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (pwd.newPassword !== pwd.confirmPassword) {
      toast.error('New password and confirmation do not match.');
      return;
    }
    setSavingPwd(true);
    try {
      const res = await changeAdminPassword(pwd.currentPassword, pwd.newPassword);
      toast.success(res.message);
      setPwd({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to change password.'));
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="stack-lg">
      <div className="card card-padded" style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
        <div
          style={{
            width: 66,
            height: 66,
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
          <h2 style={{ margin: 0, fontSize: 21 }}>{admin?.name}</h2>
          <p style={{ margin: '2px 0 0', color: '#5a4b75', fontSize: 13.5 }}>
            {admin?.designation || 'Bus Transport Administrator'} • {admin?.email}
          </p>
          {admin?.lastLoginAt ? (
            <p style={{ margin: '4px 0 0', color: '#7f7099', fontSize: 12.5 }}>
              Last login: {formatDateTime(admin.lastLoginAt)}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Update Profile Information</h3>
          </div>
          <form className="card-body stack-lg" onSubmit={handleProfileSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                type="tel"
                className="form-input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Designation</label>
              <input
                type="text"
                className="form-input"
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={savingProfile}>
              <Save size={15} /> {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <KeyRound size={17} color="#6d28d9" /> Change Password
            </h3>
          </div>
          <form className="card-body stack-lg" onSubmit={handlePasswordSubmit}>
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
    </div>
  );
};

export default AdminProfilePage;
