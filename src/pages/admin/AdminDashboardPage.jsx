import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  CheckCircle2,
  Clock,
  Percent,
  RefreshCw,
  MapPin,
  ArrowRight,
  BusFront,
  MessageSquareQuote,
} from 'lucide-react';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import StopProgressChart from '../../components/StopProgressChart';
import EmptyState from '../../components/EmptyState';
import { getAdminDashboard } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatTime, getTodayInputDate } from '../../utils/formatters';
import { getApiErrorMessage } from '../../utils/validators';

const AdminDashboardPage = () => {
  const [date, setDate] = useState(getTodayInputDate());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const loadDashboard = useCallback(async (selectedDate) => {
    setLoading(true);
    try {
      const result = await getAdminDashboard(selectedDate);
      setData(result);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load dashboard statistics.'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadDashboard(date);
  }, [date, loadDashboard]);

  if (loading && !data) {
    return <LoadingSpinner label="Loading E46 dashboard statistics..." />;
  }

  const stats = data?.stats || {};
  const stopWise = data?.stopWise || [];
  const recentAttendance = data?.recentAttendance || [];
  const recentRequests = data?.recentRequests || [];
  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h2>Bus {data?.busNumber || 'E46'} Overview</h2>
          <p>Live statistics calculated directly from MongoDB for {formatDate(date)}</p>
        </div>
        <div className="header-actions">
          <input
            type="date"
            className="form-input"
            style={{ width: 'auto' }}
            value={date}
            max={getTodayInputDate()}
            onChange={(e) => setDate(e.target.value)}
            aria-label="Filter dashboard date"
          />
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => loadDashboard(date)}
            disabled={loading}
          >
            <RefreshCw size={15} /> Refresh
          </button>
          <Link to="/admin/students" className="btn btn-primary">
            Manage Students
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Total Students"
          value={stats.totalStudents ?? 0}
          helper={`${stats.activeStudents ?? 0} active on Bus E46`}
          icon={Users}
          tone="purple"
        />
        <StatCard
          label="Today's Present"
          value={stats.todayPresent ?? 0}
          helper={`Marked on ${formatDate(date)}`}
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Not Marked"
          value={stats.notMarked ?? 0}
          helper="Active students awaiting submission"
          icon={Clock}
          tone="orange"
        />
        <StatCard
          label="Attendance Percentage"
          value={`${stats.attendancePercentage ?? 0}%`}
          helper={`${stats.pendingRequestsCount ?? 0} pending request(s)`}
          icon={Percent}
          tone="purple"
        />
      </div>

      <div className="grid-2-uneven">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                <MapPin size={17} color="#6d28d9" /> Stop-wise Attendance Count
              </h3>
              <p className="card-subtitle">Assigned students vs. present count per Bus E46 stop</p>
            </div>
            <Link to="/admin/bus-stops" className="btn btn-sm btn-ghost">
              Manage Stops <ArrowRight size={14} />
            </Link>
          </div>
          <div className="card-body">
            <StopProgressChart stops={stopWise} />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                <BusFront size={17} color="#6d28d9" /> Stop-wise Student Attendance
              </h3>
              <p className="card-subtitle">Bus {data?.busNumber || 'E46'} route sequence</p>
            </div>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Stop</th>
                  <th>Students</th>
                  <th>Present</th>
                </tr>
              </thead>
              <tbody>
                {stopWise.map((stop) => (
                  <tr key={stop._id}>
                    <td>
                      <div className="cell-primary">
                        {stop.sequence}. {stop.name}
                      </div>
                    </td>
                    <td>{stop.studentCount}</td>
                    <td>
                      <strong style={{ color: '#15803d' }}>{stop.presentCount}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                <CheckCircle2 size={17} color="#16a34a" /> Recent Attendance
              </h3>
              <p className="card-subtitle">Latest attendance submissions</p>
            </div>
            <Link to="/admin/attendance" className="btn btn-sm btn-ghost">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          {recentAttendance.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="No attendance records yet"
              description="Student attendance submissions will appear here automatically."
            />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Stop</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAttendance.map((rec) => (
                    <tr key={rec._id}>
                      <td>
                        <div className="cell-primary">{rec.studentId?.name || rec.registerNumber}</div>
                        <div className="cell-secondary">{rec.registerNumber}</div>
                      </td>
                      <td>{rec.busStopId?.name || '—'}</td>
                      <td>
                        <div>{formatTime(rec.markedAt)}</div>
                        <div className="cell-secondary">{formatDate(rec.attendanceDate)}</div>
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
            <div>
              <h3 className="card-title">
                <MessageSquareQuote size={17} color="#ea580c" /> Recent Requests
              </h3>
              <p className="card-subtitle">Stop change, join, leave and general requests</p>
            </div>
            <Link to="/admin/requests" className="btn btn-sm btn-ghost">
              Manage <ArrowRight size={14} />
            </Link>
          </div>
          {recentRequests.length === 0 ? (
            <EmptyState
              icon={MessageSquareQuote}
              title="No student requests yet"
              description="Requests submitted by students from their portal will show up here for review."
            />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Type</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentRequests.map((req) => (
                    <tr key={req._id}>
                      <td>
                        <div className="cell-primary">{req.studentId?.name || req.registerNumber}</div>
                        <div className="cell-secondary">{req.registerNumber}</div>
                      </td>
                      <td>
                        <div className="cell-primary">{req.requestType}</div>
                        {req.requestedBusStopId?.name ? (
                          <div className="cell-secondary">To: {req.requestedBusStopId.name}</div>
                        ) : null}
                      </td>
                      <td>
                        <StatusBadge status={req.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
