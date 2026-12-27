import React, { useState, useEffect, useCallback } from 'react';
import {
  BusFront,
  UserCircle,
  Bell,
  Download,
  DatabaseBackup,
  KeyRound,
  Save,
  CalendarDays,
} from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';
import {
  getSettings,
  updateBusDetails,
  updateSystemSettings,
  updateAdminProfile,
  downloadAttendanceCsv,
  downloadStudentsCsv,
  downloadJsonBackup,
} from '../../services/adminService';
import { changeAdminPassword } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { triggerBlobDownload } from '../../utils/formatters';
import { getApiErrorMessage } from '../../utils/validators';

const SettingsPage = () => {
  const [tab, setTab] = useState('bus');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [busForm, setBusForm] = useState({
    collegeName: 'VCET College',
    registrationNumber: '',
    routeName: '',
    capacity: 60,
    driverName: '',
    driverPhone: '',
    driverLicense: '',
    departureTime: '07:30 AM',
    returnTime: '04:45 PM',
    status: 'Active',
  });

  const [systemForm, setSystemForm] = useState({
    collegeName: 'VCET College',
    academicYear: '2026-2027',
    attendanceWindowStart: '00:00',
    attendanceWindowEnd: '23:59',
    notifications: {
      emailAlerts: true,
      newRequestAlert: true,
      attendanceSummaryAlert: false,
      stopChangeAlert: true,
    },
  });

  const { admin, setAdmin } = useAuth();
  const [profileForm, setProfileForm] = useState({
    name: admin?.name || '',
    email: admin?.email || '',
    phone: admin?.phone || '',
    designation: admin?.designation || '',
  });

  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const toast = useToast();

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getSettings();
      if (data.bus) {
        setBusForm({
          collegeName: data.bus.collegeName || 'VCET College',
          registrationNumber: data.bus.registrationNumber || '',
          routeName: data.bus.routeName || '',
          capacity: data.bus.capacity || 60,
          driverName: data.bus.driverName || '',
          driverPhone: data.bus.driverPhone || '',
          driverLicense: data.bus.driverLicense || '',
          departureTime: data.bus.departureTime || '',
          returnTime: data.bus.returnTime || '',
          status: data.bus.status || 'Active',
        });
      }
      if (data.settings) {
        setSystemForm({
          collegeName: data.settings.collegeName || 'VCET College',
          academicYear: data.settings.academicYear || '2026-2027',
          attendanceWindowStart: data.settings.attendanceWindowStart || '00:00',
          attendanceWindowEnd: data.settings.attendanceWindowEnd || '23:59',
          notifications: {
            emailAlerts: Boolean(data.settings.notifications?.emailAlerts),
            newRequestAlert: Boolean(data.settings.notifications?.newRequestAlert),
            attendanceSummaryAlert: Boolean(data.settings.notifications?.attendanceSummaryAlert),
            stopChangeAlert: Boolean(data.settings.notifications?.stopChangeAlert),
          },
        });
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load settings.'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleSaveBus = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateBusDetails({ ...busForm, capacity: Number(busForm.capacity) });
      toast.success(res.message);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to save bus details.'));
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSystem = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateSystemSettings(systemForm);
      toast.success(res.message);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to save system settings.'));
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateAdminProfile(profileForm);
      setAdmin(res.data);
      toast.success(res.message);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      toast.error('New password and confirmation do not match.');
      return;
    }
    setSaving(true);
    try {
      const res = await changeAdminPassword(pwdForm.currentPassword, pwdForm.newPassword);
      toast.success(res.message);
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to change password.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadAttendanceCsv = async () => {
    try {
      const res = await downloadAttendanceCsv();
      triggerBlobDownload(new Blob([res.data], { type: 'text/csv' }), 'vcet-E46-attendance-all.csv');
      toast.success('Attendance CSV downloaded.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'CSV export failed.'));
    }
  };

  const handleDownloadStudentsCsv = async () => {
    try {
      const res = await downloadStudentsCsv();
      triggerBlobDownload(new Blob([res.data], { type: 'text/csv' }), 'vcet-E46-students.csv');
      toast.success('Students CSV downloaded.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'CSV export failed.'));
    }
  };

  const handleDownloadBackup = async () => {
    try {
      const res = await downloadJsonBackup();
      triggerBlobDownload(new Blob([res.data], { type: 'application/json' }), 'vcet-E46-backup.json');
      toast.success('JSON database backup downloaded (password hashes excluded).');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Backup export failed.'));
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading settings..." />;
  }

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h2>System Settings</h2>
          <p>Admin-only configuration for Bus E46, driver details, academic year, profile, and backups</p>
        </div>
      </div>

      <div className="tabs" style={{ marginBottom: 0 }}>
        <button type="button" className={`tab-btn ${tab === 'bus' ? 'active' : ''}`} onClick={() => setTab('bus')}>
          <BusFront size={15} /> Bus &amp; Driver
        </button>
        <button type="button" className={`tab-btn ${tab === 'academic' ? 'active' : ''}`} onClick={() => setTab('academic')}>
          <CalendarDays size={15} /> Academic Year
        </button>
        <button type="button" className={`tab-btn ${tab === 'notifications' ? 'active' : ''}`} onClick={() => setTab('notifications')}>
          <Bell size={15} /> Notifications
        </button>
        <button type="button" className={`tab-btn ${tab === 'profile' ? 'active' : ''}`} onClick={() => setTab('profile')}>
          <UserCircle size={15} /> Admin Profile &amp; Password
        </button>
        <button type="button" className={`tab-btn ${tab === 'backup' ? 'active' : ''}`} onClick={() => setTab('backup')}>
          <DatabaseBackup size={15} /> Export &amp; Backup
        </button>
      </div>

      {tab === 'bus' ? (
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Bus E46 &amp; Driver Details</h3>
              <p className="card-subtitle">Shown in both Admin and Student Bus Details pages</p>
            </div>
          </div>
          <form className="card-body form-grid" onSubmit={handleSaveBus}>
            <div className="form-group">
              <label className="form-label">Bus Number</label>
              <input type="text" className="form-input" value="E46" disabled />
            </div>
            <div className="form-group">
              <label className="form-label">Vehicle Registration Number</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. TN-45-AB-1234"
                value={busForm.registrationNumber}
                onChange={(e) => setBusForm({ ...busForm, registrationNumber: e.target.value })}
              />
            </div>
            <div className="form-group full">
              <label className="form-label">Bus Route Description</label>
              <input
                type="text"
                className="form-input"
                value={busForm.routeName}
                onChange={(e) => setBusForm({ ...busForm, routeName: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Bus Capacity (Seats)</label>
              <input
                type="number"
                min="1"
                max="200"
                className="form-input"
                value={busForm.capacity}
                onChange={(e) => setBusForm({ ...busForm, capacity: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Bus Status</label>
              <select
                className="form-select"
                value={busForm.status}
                onChange={(e) => setBusForm({ ...busForm, status: e.target.value })}
              >
                <option value="Active">Active</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Departure Time</label>
              <input
                type="text"
                className="form-input"
                value={busForm.departureTime}
                onChange={(e) => setBusForm({ ...busForm, departureTime: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Return Time</label>
              <input
                type="text"
                className="form-input"
                value={busForm.returnTime}
                onChange={(e) => setBusForm({ ...busForm, returnTime: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Driver Name</label>
              <input
                type="text"
                className="form-input"
                value={busForm.driverName}
                onChange={(e) => setBusForm({ ...busForm, driverName: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Driver Phone</label>
              <input
                type="tel"
                className="form-input"
                value={busForm.driverPhone}
                onChange={(e) => setBusForm({ ...busForm, driverPhone: e.target.value })}
              />
            </div>
            <div className="form-group full">
              <label className="form-label">Driver License Number</label>
              <input
                type="text"
                className="form-input"
                value={busForm.driverLicense}
                onChange={(e) => setBusForm({ ...busForm, driverLicense: e.target.value })}
              />
            </div>
            <div className="form-group full" style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Save size={15} /> {saving ? 'Saving...' : 'Save Bus Details'}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {tab === 'academic' ? (
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Academic Year</h3>
              <p className="card-subtitle">Manage the current academic session</p>
            </div>
          </div>
          <form className="card-body form-grid" onSubmit={handleSaveSystem}>
            <div className="form-group">
              <label className="form-label">College Name</label>
              <input
                type="text"
                className="form-input"
                value={systemForm.collegeName}
                onChange={(e) => setSystemForm({ ...systemForm, collegeName: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Academic Year</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. 2026-2027"
                value={systemForm.academicYear}
                onChange={(e) => setSystemForm({ ...systemForm, academicYear: e.target.value })}
              />
            </div>
            <div className="form-group full" style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Save size={15} /> {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {tab === 'notifications' ? (
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Notification Preferences</h3>
              <p className="card-subtitle">Control alert preferences stored in MongoDB</p>
            </div>
          </div>
          <form className="card-body stack-lg" onSubmit={handleSaveSystem}>
            {[
              { key: 'emailAlerts', label: 'Enable email notification preferences' },
              { key: 'newRequestAlert', label: 'Alert when a student submits a new request' },
              { key: 'stopChangeAlert', label: 'Alert when a bus stop change is approved' },
              { key: 'attendanceSummaryAlert', label: 'Daily attendance summary alert preference' },
            ].map((item) => (
              <label className="checkbox-row" key={item.key}>
                <input
                  type="checkbox"
                  checked={systemForm.notifications[item.key]}
                  onChange={(e) =>
                    setSystemForm({
                      ...systemForm,
                      notifications: {
                        ...systemForm.notifications,
                        [item.key]: e.target.checked,
                      },
                    })
                  }
                />
                <span>{item.label}</span>
              </label>
            ))}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Save size={15} /> {saving ? 'Saving...' : 'Save Preferences'}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {tab === 'profile' ? (
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">
                <UserCircle size={17} color="#6d28d9" /> Admin Profile
              </h3>
            </div>
            <form className="card-body stack-lg" onSubmit={handleSaveProfile}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input
                  type="tel"
                  className="form-input"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Designation</label>
                <input
                  type="text"
                  className="form-input"
                  value={profileForm.designation}
                  onChange={(e) => setProfileForm({ ...profileForm, designation: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Save size={15} /> Save Profile
              </button>
            </form>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">
                <KeyRound size={17} color="#6d28d9" /> Change Password
              </h3>
            </div>
            <form className="card-body stack-lg" onSubmit={handleChangePassword}>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input
                  type="password"
                  className="form-input"
                  value={pwdForm.currentPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <input
                  type="password"
                  minLength={6}
                  className="form-input"
                  value={pwdForm.newPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <input
                  type="password"
                  minLength={6}
                  className="form-input"
                  value={pwdForm.confirmPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <KeyRound size={15} /> Update Password
              </button>
            </form>
          </div>
        </div>
      ) : null}

      {tab === 'backup' ? (
        <div className="grid-2">
          <div className="card card-padded stack-lg">
            <div>
              <h3 className="card-title">
                <Download size={18} color="#6d28d9" /> CSV Data Exports
              </h3>
              <p className="card-subtitle">Download spreadsheet-ready CSV files directly from MongoDB</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button type="button" className="btn btn-primary" onClick={handleDownloadAttendanceCsv}>
                <Download size={16} /> Export All Attendance Records (CSV)
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleDownloadStudentsCsv}>
                <Download size={16} /> Export Student Directory (CSV)
              </button>
            </div>
          </div>

          <div className="card card-padded stack-lg">
            <div>
              <h3 className="card-title">
                <DatabaseBackup size={18} color="#6d28d9" /> Full JSON Backup
              </h3>
              <p className="card-subtitle">
                Exports Bus E46, bus stops, students, attendance records, requests, and settings as JSON.
                Password hashes are excluded for security.
              </p>
            </div>
            <button type="button" className="btn btn-primary" onClick={handleDownloadBackup}>
              <DatabaseBackup size={16} /> Download JSON Backup
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default SettingsPage;
