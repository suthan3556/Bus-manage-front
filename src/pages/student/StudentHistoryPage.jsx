import { useEffect, useState, useCallback } from 'react';
import { History, CalendarCheck2, Percent, CheckCircle2 } from 'lucide-react';
import StudentLayout from '../../layouts/StudentLayout';
import StatusBadge from '../../components/StatusBadge';
import api, { extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatTime, formatDistance } from '../../utils/formatters';

export default function StudentHistoryPage() {
  const { showToast } = useToast();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      };
      const { data: res } = await api.get('/student/attendance/history', { params });
      setData(res);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load attendance history.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate, showToast]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const summary = data?.summary || {};
  const history = data?.history || [];

  return (
    <StudentLayout
      title="Attendance History"
      subtitle="View your personal GPS-verified Bus E46 attendance records"
    >
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Present Days</div>
            <div className="stat-value" style={{ color: 'var(--success)' }}>
              {summary.totalPresentDays ?? 0}
            </div>
          </div>
          <div className="stat-icon icon-green">
            <CheckCircle2 size={22} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Recorded Bus Days</div>
            <div className="stat-value">{summary.totalOperatingDays ?? 0}</div>
          </div>
          <div className="stat-icon icon-purple">
            <CalendarCheck2 size={22} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Attendance Rate</div>
            <div className="stat-value">{summary.attendancePercentage ?? 0}%</div>
          </div>
          <div className="stat-icon icon-indigo">
            <Percent size={22} />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-filters">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <label className="form-label">From</label>
              <input
                type="date"
                className="form-input"
                style={{ width: 'auto' }}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <label className="form-label">To</label>
              <input
                type="date"
                className="form-input"
                style={{ width: 'auto' }}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            {(startDate || endDate) && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setStartDate('');
                  setEndDate('');
                }}
              >
                Clear Filter
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 50 }}>
            <div className="spinner" />
          </div>
        ) : history.length === 0 ? (
          <div className="empty-state">
            <History size={38} />
            <h4>No attendance records found</h4>
            <p>Your verified daily check-ins will be listed here and cannot be modified.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Bus</th>
                  <th>Bus Stop</th>
                  <th>Marked At</th>
                  <th>Distance</th>
                  <th>GPS Verified</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => (
                  <tr key={item._id}>
                    <td style={{ fontWeight: 600 }}>{formatDate(item.attendanceDate)}</td>
                    <td>{item.busNumber}</td>
                    <td>{item.busStopId?.stopName || '-'}</td>
                    <td>{formatTime(item.markedAt)}</td>
                    <td>
                      {formatDistance(item.distanceFromStop)} / {item.allowedRadiusAtMarking}m
                    </td>
                    <td>
                      <StatusBadge status={item.locationVerified ? 'Verified' : 'Not Configured'} />
                    </td>
                    <td>
                      <StatusBadge status={item.attendanceStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
