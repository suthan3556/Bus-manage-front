import { useEffect, useState, useCallback } from 'react';
import {
  Bus,
  MapPin,
  UserCheck,
  Bell,
  Download,
  Database,
  Save,
  KeyRound,
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import api, { extractErrorMessage, downloadAuthorizedFile } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

export default function AdminSettingsPage() {
  const { showToast } = useToast();
  const { updateLocalUser } = useAuth();

  const [tab, setTab] = useState('bus');
  const [loading, setLoading] = useState(true);

  const [busForm, setBusForm] = useState({
    busName: '',
    registrationNumber: '',
    routeName: '',
    capacity: 60,
    driverName: '',
    driverPhone: '',
    driverLicense: '',
    conductorName: '',
    conductorPhone: '',
    morningStartTime: '07:15',
    eveningStartTime: '16:45',
    status: 'Active',
    notes: '',
  });

  const [settingsForm, setSettingsForm] = useState({
    institutionName: 'VCET College',
    academicYear: '2026-2027',
    defaultGpsRadius: 150,
    maxGpsAccuracyMeters: 500,
    attendanceTimeWindowEnabled: false,
    attendanceStartTime: '06:00',
    attendanceEndTime: '20:00',
    timezone: 'Asia/Kolkata',
    notifications: {
      newRequestAlert: true,
      attendanceAlert: true,
      stopChangeAlert: true,
      lowAttendanceThreshold: 75,
    },
  });

  const [profileForm, setProfileForm] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    department: '',
    designation: '',
  });

  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [saving, setSaving] = useState(false);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/settings');
      if (data.bus) {
        setBusForm({
          busName: data.bus.busName || '',
          registrationNumber: data.bus.registrationNumber || '',
          routeName: data.bus.routeName || '',
          capacity: data.bus.capacity ?? 60,
          driverName: data.bus.driverName || '',
          driverPhone: data.bus.driverPhone || '',
          driverLicense: data.bus.driverLicense || '',
          conductorName: data.bus.conductorName || '',
          conductorPhone: data.bus.conductorPhone || '',
          morningStartTime: data.bus.morningStartTime || '07:15',
          eveningStartTime: data.bus.eveningStartTime || '16:45',
          status: data.bus.status || 'Active',
          notes: data.bus.notes || '',
        });
      }
      if (data.settings) {
        setSettingsForm({
          institutionName: data.settings.institutionName || 'VCET College',
          academicYear: data.settings.academicYear || '2026-2027',
          defaultGpsRadius: data.settings.defaultGpsRadius ?? 150,
          maxGpsAccuracyMeters: data.settings.maxGpsAccuracyMeters ?? 500,
          attendanceTimeWindowEnabled: Boolean(data.settings.attendanceTimeWindowEnabled),
          attendanceStartTime: data.settings.attendanceStartTime || '06:00',
          attendanceEndTime: data.settings.attendanceEndTime || '20:00',
          timezone: data.settings.timezone || 'Asia/Kolkata',
          notifications: {
            newRequestAlert: data.settings.notifications?.newRequestAlert ?? true,
            attendanceAlert: data.settings.notifications?.attendanceAlert ?? true,
            stopChangeAlert: data.settings.notifications?.stopChangeAlert ?? true,
            lowAttendanceThreshold: data.settings.notifications?.lowAttendanceThreshold ?? 75,
          },
        });
      }
      if (data.admin) {
        setProfileForm({
          name: data.admin.name || '',
          username: data.admin.username || '',
          email: data.admin.email || '',
          phone: data.admin.phone || '',
          department: data.admin.department || '',
          designation: data.admin.designation || '',
        });
      }
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load settings.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const saveBus = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/admin/bus', busForm);
      showToast(data.message, 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to save bus details.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const saveSystemSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/admin/settings', settingsForm);
      showToast(data.message, 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to save settings.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/admin/profile', profileForm);
      updateLocalUser(data.admin);
      showToast(data.message, 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to update profile.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      showToast('New passwords do not match.', 'warning');
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.put('/admin/change-password', {
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword,
      });
      showToast(data.message, 'success');
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to change password.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async (type) => {
    try {
      if (type === 'students') {
        await downloadAuthorizedFile('/admin/export/csv?type=students', 'vcet-e46-students.csv');
      } else if (type === 'attendance') {
        await downloadAuthorizedFile('/admin/export/csv?type=attendance', 'vcet-e46-attendance.csv');
      } else if (type === 'backup') {
        await downloadAuthorizedFile(
          '/admin/export/backup',
          `vcet-e46-backup-${new Date().toISOString().slice(0, 10)}.json`
        );
      }
      showToast('Download started.', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Download failed.'), 'error');
    }
  };

  return (
    <AdminLayout
      title="Settings & Bus Details"
      subtitle="Admin-only configuration for Bus E46, GPS policy, profile, notifications, and backups"
    >
      <div className="tabs-bar">
        <button
          type="button"
          className={`tab-btn ${tab === 'bus' ? 'active' : ''}`}
          onClick={() => setTab('bus')}
        >
          <Bus size={16} />
          Bus &amp; Driver Details
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'gps' ? 'active' : ''}`}
          onClick={() => setTab('gps')}
        >
          <MapPin size={16} />
          GPS &amp; Academic Year
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'notifications' ? 'active' : ''}`}
          onClick={() => setTab('notifications')}
        >
          <Bell size={16} />
          Notifications
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'profile' ? 'active' : ''}`}
          onClick={() => setTab('profile')}
        >
          <UserCheck size={16} />
          Admin Profile
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'export' ? 'active' : ''}`}
          onClick={() => setTab('export')}
        >
          <Database size={16} />
          CSV Export &amp; Backup
        </button>
      </div>

      {loading ? (
        <div className="card" style={{ display: 'flex', justifyContent: 'center', padding: 50 }}>
          <div className="spinner" />
        </div>
      ) : tab === 'bus' ? (
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Bus E46 · Vehicle &amp; Crew Details</div>
              <div className="card-subtitle">Shown to students under My Bus Details</div>
            </div>
          </div>
          <form onSubmit={saveBus} className="form-grid">
            <div className="form-group">
              <label className="form-label">Bus Name</label>
              <input
                type="text"
                className="form-input"
                value={busForm.busName}
                onChange={(e) => setBusForm({ ...busForm, busName: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Vehicle Registration Number</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. TN 45 XX 0000"
                value={busForm.registrationNumber}
                onChange={(e) => setBusForm({ ...busForm, registrationNumber: e.target.value })}
              />
            </div>
            <div className="form-group full">
              <label className="form-label">Bus Route</label>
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
                className="form-input"
                min={1}
                max={150}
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
            <div className="form-group">
              <label className="form-label">Driver License Number</label>
              <input
                type="text"
                className="form-input"
                value={busForm.driverLicense}
                onChange={(e) => setBusForm({ ...busForm, driverLicense: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Conductor / Attendant Name</label>
              <input
                type="text"
                className="form-input"
                value={busForm.conductorName}
                onChange={(e) => setBusForm({ ...busForm, conductorName: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Morning Start Time</label>
              <input
                type="time"
                className="form-input"
                value={busForm.morningStartTime}
                onChange={(e) => setBusForm({ ...busForm, morningStartTime: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Evening Return Time</label>
              <input
                type="time"
                className="form-input"
                value={busForm.eveningStartTime}
                onChange={(e) => setBusForm({ ...busForm, eveningStartTime: e.target.value })}
              />
            </div>
            <div className="form-group full">
              <label className="form-label">Additional Notes</label>
              <textarea
                className="form-textarea"
                value={busForm.notes}
                onChange={(e) => setBusForm({ ...busForm, notes: e.target.value })}
              />
            </div>
            <div className="form-group full" style={{ alignItems: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Save size={16} />
                {saving ? 'Saving...' : 'Save Bus Details'}
              </button>
            </div>
          </form>
        </div>
      ) : tab === 'gps' ? (
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">GPS Policy &amp; Academic Year</div>
              <div className="card-subtitle">
                Configure system-wide attendance rules and defaults
              </div>
            </div>
            <Link to="/admin/bus-stops" className="btn btn-soft-purple btn-sm">
              <MapPin size={14} />
              Edit Stop Coordinates
            </Link>
          </div>
          <form onSubmit={saveSystemSettings} className="form-grid">
            <div className="form-group">
              <label className="form-label">Institution Name</label>
              <input
                type="text"
                className="form-input"
                value={settingsForm.institutionName}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, institutionName: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label className="form-label">Academic Year</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. 2026-2027"
                value={settingsForm.academicYear}
                onChange={(e) => setSettingsForm({ ...settingsForm, academicYear: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Default GPS Radius (meters)</label>
              <input
                type="number"
                className="form-input"
                min={10}
                max={5000}
                value={settingsForm.defaultGpsRadius}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, defaultGpsRadius: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label className="form-label">Timezone</label>
              <input
                type="text"
                className="form-input"
                value={settingsForm.timezone}
                onChange={(e) => setSettingsForm({ ...settingsForm, timezone: e.target.value })}
              />
            </div>
            <div className="form-group full">
              <div className="checkbox-row">
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                    Enforce Attendance Time Window
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    When enabled, students can mark attendance only within the time range below.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settingsForm.attendanceTimeWindowEnabled}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      attendanceTimeWindowEnabled: e.target.checked,
                    })
                  }
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Window Start Time</label>
              <input
                type="time"
                className="form-input"
                value={settingsForm.attendanceStartTime}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, attendanceStartTime: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label className="form-label">Window End Time</label>
              <input
                type="time"
                className="form-input"
                value={settingsForm.attendanceEndTime}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, attendanceEndTime: e.target.value })
                }
              />
            </div>
            <div className="form-group full" style={{ alignItems: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Save size={16} />
                {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </form>
        </div>
      ) : tab === 'notifications' ? (
        <div className="card">
          <div className="card-header">
            <div className="card-title">Notification Preferences</div>
          </div>
          <form onSubmit={saveSystemSettings} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="checkbox-row">
              <div>
                <div style={{ fontWeight: 600 }}>New Student Request Alerts</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Highlight pending requests on Admin Dashboard
                </div>
              </div>
              <input
                type="checkbox"
                checked={settingsForm.notifications.newRequestAlert}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    notifications: {
                      ...settingsForm.notifications,
                      newRequestAlert: e.target.checked,
                    },
                  })
                }
              />
            </div>
            <div className="checkbox-row">
              <div>
                <div style={{ fontWeight: 600 }}>Daily Attendance Alerts</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Track daily Bus E46 attendance thresholds
                </div>
              </div>
              <input
                type="checkbox"
                checked={settingsForm.notifications.attendanceAlert}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    notifications: {
                      ...settingsForm.notifications,
                      attendanceAlert: e.target.checked,
                    },
                  })
                }
              />
            </div>
            <div className="checkbox-row">
              <div>
                <div style={{ fontWeight: 600 }}>Bus Stop Change Alerts</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Flag stop change approvals affecting GPS routes
                </div>
              </div>
              <input
                type="checkbox"
                checked={settingsForm.notifications.stopChangeAlert}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    notifications: {
                      ...settingsForm.notifications,
                      stopChangeAlert: e.target.checked,
                    },
                  })
                }
              />
            </div>
            <div className="form-group" style={{ maxWidth: 260 }}>
              <label className="form-label">Low Attendance Warning Threshold (%)</label>
              <input
                type="number"
                min={1}
                max={100}
                className="form-input"
                value={settingsForm.notifications.lowAttendanceThreshold}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    notifications: {
                      ...settingsForm.notifications,
                      lowAttendanceThreshold: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Save size={16} />
                {saving ? 'Saving...' : 'Save Preferences'}
              </button>
            </div>
          </form>
        </div>
      ) : tab === 'profile' ? (
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <div className="card-title">Admin Profile</div>
            </div>
            <form onSubmit={saveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Username</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  value={profileForm.username}
                  onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-input"
                  required
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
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
                <Save size={16} />
                Update Profile
              </button>
            </form>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <KeyRound size={18} color="#6d28d9" />
                Change Password
              </div>
            </div>
            <form onSubmit={changePassword} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input
                  type="password"
                  className="form-input"
                  required
                  value={pwdForm.currentPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <input
                  type="password"
                  className="form-input"
                  required
                  minLength={6}
                  value={pwdForm.newPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <input
                  type="password"
                  className="form-input"
                  required
                  minLength={6}
                  value={pwdForm.confirmPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <KeyRound size={16} />
                Update Password
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="grid-3">
          <div className="card">
            <div className="stat-icon icon-purple mb-4">
              <Download size={22} />
            </div>
            <h3 style={{ fontSize: '1.02rem', fontWeight: 700, marginBottom: 6 }}>
              Export Students CSV
            </h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
              Download a spreadsheet of all registered Bus E46 students with their stop assignments
              and contact details.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleExport('students')}
            >
              <Download size={16} />
              Download CSV
            </button>
          </div>

          <div className="card">
            <div className="stat-icon icon-green mb-4">
              <Download size={22} />
            </div>
            <h3 style={{ fontSize: '1.02rem', fontWeight: 700, marginBottom: 6 }}>
              Export Today&apos;s Attendance CSV
            </h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
              Download GPS-verified attendance logs including coordinates, distances, and timestamps.
            </p>
            <button
              type="button"
              className="btn btn-success"
              onClick={() => handleExport('attendance')}
            >
              <Download size={16} />
              Download CSV
            </button>
          </div>

          <div className="card">
            <div className="stat-icon icon-indigo mb-4">
              <Database size={22} />
            </div>
            <h3 style={{ fontSize: '1.02rem', fontWeight: 700, marginBottom: 6 }}>
              Full JSON Backup
            </h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
              Export bus details, stops, students (without passwords), attendance records, requests,
              and settings.
            </p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleExport('backup')}
            >
              <Database size={16} />
              Download JSON Backup
            </button>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
