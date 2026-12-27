import { useEffect, useState, useCallback } from 'react';
import {
  Search,
  Download,
  RefreshCw,
  ClipboardCheck,
  Users,
  UserCheck,
  UserMinus,
  Percent,
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import StatusBadge from '../../components/StatusBadge';
import api, { extractErrorMessage, downloadAuthorizedFile } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { getTodayISO, formatTime, formatDistance, formatDate } from '../../utils/formatters';

export default function AdminAttendancePage() {
  const { showToast } = useToast();
  const [date, setDate] = useState(getTodayISO());
  const [stopId, setStopId] = useState('all');
  const [status, setStatus] = useState('all');
  const [department, setDepartment] = useState('all');
  const [search, setSearch] = useState('');

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAttendance = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        date,
        stopId: stopId !== 'all' ? stopId : undefined,
        status: status !== 'all' ? status : undefined,
        department: department !== 'all' ? department : undefined,
        search: search.trim() || undefined,
      };
      const { data: res } = await api.get('/admin/attendance', { params });
      setData(res);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load attendance records.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [date, stopId, status, department, search, showToast]);

  useEffect(() => {
    const t = setTimeout(loadAttendance, 180);
    return () => clearTimeout(t);
  }, [loadAttendance]);

  const handleExport = async () => {
    try {
      await downloadAuthorizedFile(
        `/admin/export/csv?type=attendance&date=${date}`,
        `vcet-e46-attendance-${date}.csv`
      );
      showToast('Attendance CSV exported.', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Export failed.'), 'error');
    }
  };

  const summary = data?.summary || { totalStudents: 0, present: 0, notMarked: 0, percentage: 0 };
  const records = data?.records || [];
  const stops = data?.stops || [];
  const departments = data?.departments || [];
  const stopSummary = data?.stopSummary || [];

  return (
    <AdminLayout
      title="Attendance Monitoring"
      subtitle="Monitor student self-marked, GPS-verified Bus E46 attendance by date and stop"
    >
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Active Students</div>
            <div className="stat-value">{summary.totalStudents}</div>
            <div className="stat-note">{formatDate(date)}</div>
          </div>
          <div className="stat-icon icon-purple">
            <Users size={22} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Present</div>
            <div className="stat-value" style={{ color: 'var(--success)' }}>
              {summary.present}
            </div>
            <div className="stat-note">GPS verified check-ins</div>
          </div>
          <div className="stat-icon icon-green">
            <UserCheck size={22} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Not Marked</div>
            <div className="stat-value" style={{ color: 'var(--warning)' }}>
              {summary.notMarked}
            </div>
            <div className="stat-note">Pending self check-in</div>
          </div>
          <div className="stat-icon icon-orange">
            <UserMinus size={22} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Percentage</div>
            <div className="stat-value">{summary.percentage}%</div>
            <div className="stat-note">Bus E46 attendance rate</div>
          </div>
          <div className="stat-icon icon-indigo">
            <Percent size={22} />
          </div>
        </div>
      </div>

      {/* Stop-wise quick summary */}
      {stopSummary.length > 0 && (
        <div className="card mb-5">
          <div className="card-header" style={{ marginBottom: 14 }}>
            <div className="card-title">Stop-wise Summary · {formatDate(date)}</div>
          </div>
          <div className="grid-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))' }}>
            {stopSummary.map((s) => (
              <div
                key={s._id}
                style={{
                  padding: 14,
                  borderRadius: 12,
                  background: 'var(--surface-muted)',
                  border: '1px solid var(--border)',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 6 }}>
                  {s.stopSequence}. {s.stopName}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 8 }}>
                  <span style={{ color: 'var(--success)', fontWeight: 600 }}>{s.present} Present</span>
                  <span style={{ color: 'var(--text-muted)' }}>{s.total} Total</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill green" style={{ width: `${s.percentage}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-filters">
            <input
              type="date"
              className="form-input"
              style={{ width: 'auto' }}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <div className="search-box">
              <Search size={16} />
              <input
                type="text"
                className="form-input"
                placeholder="Search student or reg no..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="form-select"
              style={{ width: 'auto' }}
              value={stopId}
              onChange={(e) => setStopId(e.target.value)}
            >
              <option value="all">All Stops</option>
              {stops.map((st) => (
                <option key={st._id} value={st._id}>
                  {st.stopSequence}. {st.stopName}
                </option>
              ))}
            </select>
            <select
              className="form-select"
              style={{ width: 'auto' }}
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            >
              <option value="all">All Depts</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <select
              className="form-select"
              style={{ width: 'auto' }}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="Present">Present</option>
              <option value="Not Marked">Not Marked</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={loadAttendance}>
              <RefreshCw size={15} />
              Refresh
            </button>
            <button type="button" className="btn btn-primary" onClick={handleExport}>
              <Download size={15} />
              Export CSV
            </button>
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 50 }}>
            <div className="spinner" />
          </div>
        ) : records.length === 0 ? (
          <div className="empty-state">
            <ClipboardCheck size={38} />
            <h4>No matching records</h4>
            <p>Adjust your filters or add students under Students Management.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Reg No</th>
                  <th>Student</th>
                  <th>Dept / Year</th>
                  <th>Bus Stop</th>
                  <th>Status</th>
                  <th>Marked Time</th>
                  <th>GPS Distance</th>
                  <th>Coordinates</th>
                </tr>
              </thead>
              <tbody>
                {records.map((rec) => (
                  <tr key={rec.studentId}>
                    <td style={{ fontWeight: 700, color: 'var(--primary)' }}>
                      {rec.registerNumber}
                    </td>
                    <td style={{ fontWeight: 600 }}>{rec.name}</td>
                    <td>
                      {rec.department} · {rec.year}
                    </td>
                    <td>{rec.recordedStopName || rec.assignedStop?.stopName || '-'}</td>
                    <td>
                      <StatusBadge status={rec.attendanceStatus} />
                    </td>
                    <td>{rec.markedAt ? formatTime(rec.markedAt) : '-'}</td>
                    <td>
                      {rec.distanceFromStop !== null ? (
                        <span className="badge badge-success">
                          {formatDistance(rec.distanceFromStop)} / {rec.allowedRadiusAtMarking}m
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      {rec.latitude !== null
                        ? `${Number(rec.latitude).toFixed(5)}, ${Number(rec.longitude).toFixed(5)}`
                        : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="alert alert-info mt-4" style={{ fontSize: '0.8rem' }}>
          GPS verification is stored as location-based evidence and is not guaranteed proof of
          physical presence. Attendance records are submitted directly by authenticated students and
          are immutable to students once saved.
        </div>
      </div>
    </AdminLayout>
  );
}
