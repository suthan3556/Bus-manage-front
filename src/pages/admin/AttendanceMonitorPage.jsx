import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Download,
  RefreshCw,
  CheckCircle2,
  Clock,
  Users,
  Percent,
  CalendarDays,
  MapPin,
} from 'lucide-react';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import StopProgressChart from '../../components/StopProgressChart';
import {
  monitorAttendance,
  getDateWiseSummary,
  getBusStops,
  downloadAttendanceCsv,
} from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import {
  formatDate,
  formatTime,
  getTodayInputDate,
  triggerBlobDownload,
} from '../../utils/formatters';
import { getApiErrorMessage } from '../../utils/validators';

const AttendanceMonitorPage = () => {
  const [activeTab, setActiveTab] = useState('daily');
  const [date, setDate] = useState(getTodayInputDate());
  const [busStopId, setBusStopId] = useState('All');
  const [status, setStatus] = useState('All');
  const [search, setSearch] = useState('');

  const [stops, setStops] = useState([]);
  const [monitorData, setMonitorData] = useState(null);
  const [dateSummary, setDateSummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    getBusStops()
      .then((res) => setStops(res.data || []))
      .catch(() => {});
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [daily, dates] = await Promise.all([
        monitorAttendance({
          date,
          busStopId: busStopId !== 'All' ? busStopId : undefined,
          status: status !== 'All' ? status : undefined,
          search: search.trim() || undefined,
        }),
        getDateWiseSummary(),
      ]);
      setMonitorData(daily);
      setDateSummary(dates || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load attendance data.'));
    } finally {
      setLoading(false);
    }
  }, [date, busStopId, status, search, toast]);

  useEffect(() => {
    const t = setTimeout(() => loadData(), 200);
    return () => clearTimeout(t);
  }, [loadData]);

  const handleExportCsv = async () => {
    try {
      const res = await downloadAttendanceCsv({
        date,
        busStopId: busStopId !== 'All' ? busStopId : undefined,
      });
      triggerBlobDownload(
        new Blob([res.data], { type: 'text/csv' }),
        `vcet-E46-attendance-${date}.csv`
      );
      toast.success('Attendance report exported as CSV.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to export attendance CSV.'));
    }
  };

  const summary = monitorData?.summary || {};
  const records = monitorData?.records || [];
  const stopBreakdown = monitorData?.stopBreakdown || [];

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h2>Attendance Monitoring</h2>
          <p>
            Read-only live view of student-submitted attendance for Bus E46 ({formatDate(date)})
          </p>
        </div>
        <div className="header-actions">
          <input
            type="date"
            className="form-input"
            style={{ width: 'auto' }}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-label="Select date"
          />
          <button type="button" className="btn btn-secondary" onClick={loadData}>
            <RefreshCw size={15} /> Refresh
          </button>
          <button type="button" className="btn btn-primary" onClick={handleExportCsv}>
            <Download size={15} /> Export CSV
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard label="Students in Scope" value={summary.totalStudents ?? 0} icon={Users} tone="purple" />
        <StatCard label="Present" value={summary.presentCount ?? 0} icon={CheckCircle2} tone="green" />
        <StatCard label="Not Marked" value={summary.notMarkedCount ?? 0} icon={Clock} tone="orange" />
        <StatCard
          label="Attendance Rate"
          value={`${summary.attendancePercentage ?? 0}%`}
          icon={Percent}
          tone="purple"
        />
      </div>

      <div className="tabs" style={{ marginBottom: 0 }}>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'daily' ? 'active' : ''}`}
          onClick={() => setActiveTab('daily')}
        >
          <Users size={15} /> Daily Register
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'stops' ? 'active' : ''}`}
          onClick={() => setActiveTab('stops')}
        >
          <MapPin size={15} /> Stop-wise View
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'dates' ? 'active' : ''}`}
          onClick={() => setActiveTab('dates')}
        >
          <CalendarDays size={15} /> Date-wise Summary
        </button>
      </div>

      {activeTab === 'daily' ? (
        <div className="card">
          <div className="filter-bar">
            <div className="search-input-wrap">
              <Search size={16} />
              <input
                type="text"
                className="form-input"
                placeholder="Search student name, register number or department..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="form-select filter-select"
              value={busStopId}
              onChange={(e) => setBusStopId(e.target.value)}
            >
              <option value="All">All Stops</option>
              {stops.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.sequence}. {s.name}
                </option>
              ))}
            </select>
            <select
              className="form-select filter-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Present">Present</option>
              <option value="Not Marked">Not Marked</option>
            </select>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading attendance records..." />
          ) : records.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No matching attendance entries"
              description="Add active students to Bus E46 or adjust your filters to view attendance status."
            />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Dept / Year</th>
                    <th>Assigned Stop</th>
                    <th>Status</th>
                    <th>Marked At</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((rec) => (
                    <tr key={rec.studentId}>
                      <td>
                        <div className="cell-primary">{rec.name}</div>
                        <div className="cell-secondary">{rec.registerNumber}</div>
                      </td>
                      <td>
                        <div>{rec.department}</div>
                        <div className="cell-secondary">{rec.year}</div>
                      </td>
                      <td>{rec.stopAtMarking?.name || rec.assignedBusStop?.name || '—'}</td>
                      <td>
                        <StatusBadge status={rec.attendanceStatus} />
                      </td>
                      <td>{rec.markedAt ? formatTime(rec.markedAt) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}

      {activeTab === 'stops' ? (
        <div className="grid-2-uneven">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Stop-wise Progress ({formatDate(date)})</h3>
            </div>
            <div className="card-body">
              <StopProgressChart stops={stopBreakdown} />
            </div>
          </div>
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Stop Counts Breakdown</h3>
            </div>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Stop</th>
                    <th>Assigned</th>
                    <th>Present</th>
                    <th>Not Marked</th>
                    <th>%</th>
                  </tr>
                </thead>
                <tbody>
                  {stopBreakdown.map((s) => (
                    <tr key={s._id}>
                      <td className="cell-primary">
                        {s.sequence}. {s.name}
                      </td>
                      <td>{s.totalStudents}</td>
                      <td style={{ color: '#15803d', fontWeight: 700 }}>{s.presentCount}</td>
                      <td style={{ color: '#c2410c', fontWeight: 600 }}>{s.notMarkedCount}</td>
                      <td>{s.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}

      {activeTab === 'dates' ? (
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Date-wise Attendance Log</h3>
              <p className="card-subtitle">Click any date to inspect its full student register</p>
            </div>
          </div>
          {dateSummary.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="No attendance history yet"
              description="Once students start submitting attendance, daily summaries will appear here."
            />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Present</th>
                    <th>Not Marked</th>
                    <th>Attendance %</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {dateSummary.map((item) => (
                    <tr key={item.date}>
                      <td className="cell-primary">{formatDate(item.date)}</td>
                      <td style={{ color: '#15803d', fontWeight: 700 }}>{item.presentCount}</td>
                      <td style={{ color: '#c2410c', fontWeight: 600 }}>{item.notMarkedCount}</td>
                      <td>
                        <span className="badge badge-purple">{item.percentage}%</span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={() => {
                            setDate(item.date);
                            setActiveTab('daily');
                          }}
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};

export default AttendanceMonitorPage;
