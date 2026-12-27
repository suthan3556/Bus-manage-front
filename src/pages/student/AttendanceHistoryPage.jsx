import React, { useState, useEffect, useCallback } from 'react';
import { History, CheckCircle2, CalendarDays, Percent } from 'lucide-react';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { getMyAttendanceHistory } from '../../services/studentPortalService';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatTime } from '../../utils/formatters';
import { getApiErrorMessage } from '../../utils/validators';

const AttendanceHistoryPage = () => {
  const [month, setMonth] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getMyAttendanceHistory(month || undefined);
      setData(result);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load attendance history.'));
    } finally {
      setLoading(false);
    }
  }, [month, toast]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const summary = data?.summary || {};
  const records = data?.records || [];

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h2>My Attendance History</h2>
          <p>Read-only log of your personal Bus E46 attendance records</p>
        </div>
        <div className="header-actions">
          <input
            type="month"
            className="form-input"
            style={{ width: 'auto' }}
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            aria-label="Filter by month"
          />
          {month ? (
            <button type="button" className="btn btn-secondary" onClick={() => setMonth('')}>
              All Months
            </button>
          ) : null}
        </div>
      </div>

      <div className="stats-grid-3">
        <StatCard
          label="Total Present Days"
          value={summary.totalPresentDays ?? 0}
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Recorded Bus Days"
          value={summary.totalOperationalDays ?? 0}
          icon={CalendarDays}
          tone="purple"
        />
        <StatCard
          label="Attendance Percentage"
          value={`${summary.attendancePercentage ?? 0}%`}
          icon={Percent}
          tone="purple"
        />
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            <History size={17} color="#6d28d9" /> Attendance Records ({records.length})
          </h3>
        </div>
        {loading ? (
          <LoadingSpinner label="Loading your attendance history..." />
        ) : records.length === 0 ? (
          <EmptyState
            icon={History}
            title="No attendance records found"
            description={
              month
                ? 'No attendance records were submitted in the selected month.'
                : 'Your attendance records will appear here once submitted.'
            }
          />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Bus</th>
                  <th>Bus Stop</th>
                  <th>Marked Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {records.map((rec) => (
                  <tr key={rec._id}>
                    <td className="cell-primary">{formatDate(rec.attendanceDate)}</td>
                    <td>{rec.busNumber}</td>
                    <td>{rec.busStopId?.name || '—'}</td>
                    <td>{formatTime(rec.markedAt)}</td>
                    <td>
                      <StatusBadge status={rec.attendanceStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceHistoryPage;
