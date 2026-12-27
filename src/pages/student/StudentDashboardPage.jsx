import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPinCheckInside,
  CheckCircle2,
  Clock,
  Percent,
  BusFront,
  MapPin,
  ArrowRight,
  History,
  MessageSquarePlus,
} from 'lucide-react';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { getStudentDashboard } from '../../services/studentPortalService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatTime } from '../../utils/formatters';
import { getApiErrorMessage } from '../../utils/validators';

const StudentDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { setStudent } = useAuth();
  const toast = useToast();

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getStudentDashboard();
      setData(result);
      if (result.student) {
        setStudent((prev) => ({ ...prev, ...result.student }));
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load your dashboard.'));
    } finally {
      setLoading(false);
    }
  }, [setStudent, toast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading && !data) {
    return <LoadingSpinner label="Loading your Bus E46 dashboard..." />;
  }

  const student = data?.student || {};
  const stop = student.assignedBusStop || {};
  const stats = data?.stats || {};
  const todayStatus = data?.todayStatus || 'Not Marked';
  const todayAttendance = data?.todayAttendance;
  const recentHistory = data?.recentHistory || [];

  return (
    <div className="stack-lg">
      <div className="student-hero">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
            <span
              style={{
                background: 'rgba(255,255,255,0.18)',
                padding: '4px 12px',
                borderRadius: 999,
                fontSize: 12.5,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <BusFront size={14} /> Bus {student.busNumber || 'E46'}
            </span>
            <span
              style={{
                background: 'rgba(255,255,255,0.18)',
                padding: '4px 12px',
                borderRadius: 999,
                fontSize: 12.5,
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <MapPin size={14} /> {stop.name || 'No stop assigned'}
            </span>
          </div>
          <h2 style={{ margin: '0 0 6px', fontSize: 26, fontWeight: 800 }}>
            Welcome, {student.name}
          </h2>
          <p style={{ margin: 0, color: '#e9d5ff', fontSize: 14 }}>
            {student.registerNumber} • {student.department} • {student.year} • {formatDate(data?.today)}
          </p>
        </div>

        <Link to="/student/attendance" className="student-hero-btn">
          {todayStatus === 'Present' ? (
            <>
              <CheckCircle2 size={20} color="#16a34a" /> Attendance Marked
            </>
          ) : (
            <>
              <MapPinCheckInside size={20} /> Mark My Attendance
            </>
          )}
        </Link>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Today's Status"
          value={todayStatus}
          helper={
            todayAttendance
              ? `Marked at ${formatTime(todayAttendance.markedAt)}`
              : formatDate(data?.today)
          }
          icon={todayStatus === 'Present' ? CheckCircle2 : Clock}
          tone={todayStatus === 'Present' ? 'green' : 'orange'}
        />
        <StatCard
          label="Total Present Days"
          value={stats.totalPresentDays ?? 0}
          helper="Attendance submitted"
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Attendance Percentage"
          value={`${stats.attendancePercentage ?? 0}%`}
          helper={`Across ${stats.totalOperationalDays ?? 0} recorded bus day(s)`}
          icon={Percent}
          tone="purple"
        />
        <StatCard
          label="Pending Requests"
          value={stats.pendingRequests ?? 0}
          helper="Stop change / bus requests"
          icon={MessageSquarePlus}
          tone="orange"
        />
      </div>

      <div className="grid-2-uneven">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                <History size={17} color="#6d28d9" /> Recent Attendance History
              </h3>
              <p className="card-subtitle">Your latest Bus E46 attendance records</p>
            </div>
            <Link to="/student/history" className="btn btn-sm btn-ghost">
              Full History <ArrowRight size={14} />
            </Link>
          </div>
          {recentHistory.length === 0 ? (
            <EmptyState
              icon={MapPinCheckInside}
              title="No attendance records yet"
              description="Click 'Mark My Attendance' to submit your first Bus E46 attendance record."
              action={
                <Link to="/student/attendance" className="btn btn-primary">
                  <MapPinCheckInside size={16} /> Mark My Attendance
                </Link>
              }
            />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Stop</th>
                    <th>Time</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentHistory.map((rec) => (
                    <tr key={rec._id}>
                      <td className="cell-primary">{formatDate(rec.attendanceDate)}</td>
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

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <BusFront size={17} color="#6d28d9" /> My Assigned Stop Details
            </h3>
            <Link to="/student/profile" className="btn btn-sm btn-ghost">
              View Profile <ArrowRight size={14} />
            </Link>
          </div>
          <div className="card-body stack-lg">
            <div className="detail-grid" style={{ gridTemplateColumns: '1fr' }}>
              <div className="detail-item">
                <div className="detail-label">Assigned Bus Stop</div>
                <div className="detail-value" style={{ fontSize: 16, color: '#6d28d9' }}>
                  {stop.sequence ? `Stop ${stop.sequence}: ` : ''}
                  {stop.name || 'Not Assigned'}
                </div>
              </div>
              {stop.pickupTime ? (
                <div className="detail-item">
                  <div className="detail-label">Pickup Time</div>
                  <div className="detail-value">{stop.pickupTime}</div>
                </div>
              ) : null}
            </div>
            <Link to="/student/requests" className="btn btn-secondary" style={{ width: '100%' }}>
              <MessageSquarePlus size={16} /> Request Bus Stop Change
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboardPage;
