import React, { useState, useEffect, useCallback } from 'react';
import {
  FileBarChart2,
  Download,
  Printer,
  CalendarDays,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import StatCard from '../../components/StatCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { getReports, getBusStops, downloadAttendanceCsv } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import {
  formatDate,
  formatTime,
  getTodayInputDate,
  triggerBlobDownload,
} from '../../utils/formatters';
import { getApiErrorMessage } from '../../utils/validators';

const ReportsPage = () => {
  const today = getTodayInputDate();
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [busStopId, setBusStopId] = useState('');
  const [stops, setStops] = useState([]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    getBusStops()
      .then((res) => setStops(res.data || []))
      .catch(() => {});
  }, []);

  const loadReport = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getReports({
        startDate,
        endDate,
        busStopId: busStopId || undefined,
      });
      setReport(data);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to generate report.'));
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate, busStopId, toast]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const handleExport = async () => {
    try {
      const res = await downloadAttendanceCsv({
        startDate,
        endDate,
        busStopId: busStopId || undefined,
      });
      triggerBlobDownload(
        new Blob([res.data], { type: 'text/csv' }),
        `vcet-E46-report-${startDate}-to-${endDate}.csv`
      );
      toast.success('Report exported as CSV.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Export failed.'));
    }
  };

  return (
    <div className="stack-lg">
      <div className="page-header no-print" style={{ marginBottom: 0 }}>
        <div>
          <h2>Attendance Reports</h2>
          <p>Generate date-range and stop-wise Bus E46 attendance reports</p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
            <Printer size={15} /> Print Report
          </button>
          <button type="button" className="btn btn-primary" onClick={handleExport}>
            <Download size={15} /> Export CSV
          </button>
        </div>
      </div>

      <div className="card card-padded no-print">
        <div className="form-grid-3">
          <div className="form-group">
            <label className="form-label">Start Date</label>
            <input
              type="date"
              className="form-input"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">End Date</label>
            <input
              type="date"
              className="form-input"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Filter by Stop</label>
            <select
              className="form-select"
              value={busStopId}
              onChange={(e) => setBusStopId(e.target.value)}
            >
              <option value="">All Bus Stops</option>
              {stops.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.sequence}. {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Generating attendance report..." />
      ) : report ? (
        <>
          <div className="stats-grid-3">
            <StatCard
              label="Total Present Submissions"
              value={report.totalRecords}
              helper={`${formatDate(report.startDate)} – ${formatDate(report.endDate)}`}
              icon={CheckCircle2}
              tone="green"
            />
            <StatCard
              label="Days with Records"
              value={report.uniqueDays}
              icon={CalendarDays}
              tone="purple"
            />
            <StatCard
              label="Active Bus E46 Students"
              value={report.activeStudents}
              icon={MapPin}
              tone="orange"
            />
          </div>

          <div className="grid-2">
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Stop-wise Submissions</h3>
              </div>
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Stop</th>
                      <th>Submissions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.stopSummary.map((s) => (
                      <tr key={s._id}>
                        <td className="cell-primary">
                          {s.sequence}. {s.name}
                        </td>
                        <td>
                          <strong>{s.presentCount}</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Daily Summary</h3>
              </div>
              {report.dailySummary.length === 0 ? (
                <EmptyState
                  icon={FileBarChart2}
                  title="No records in selected range"
                  description="Try expanding your start and end dates."
                />
              ) : (
                <div className="table-responsive">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Present</th>
                        <th>Not Marked</th>
                        <th>Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.dailySummary.map((d) => (
                        <tr key={d.date}>
                          <td className="cell-primary">{formatDate(d.date)}</td>
                          <td style={{ color: '#15803d', fontWeight: 700 }}>{d.presentCount}</td>
                          <td>{d.notMarkedCount}</td>
                          <td>
                            <span className="badge badge-purple">{d.percentage}%</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Detailed Attendance Log ({report.records.length})</h3>
            </div>
            {report.records.length === 0 ? (
              <EmptyState icon={FileBarChart2} title="No detailed records" />
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Student</th>
                      <th>Dept</th>
                      <th>Stop</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.records.map((r) => (
                      <tr key={r._id}>
                        <td>{formatDate(r.attendanceDate)}</td>
                        <td>
                          <div className="cell-primary">{r.studentId?.name || r.registerNumber}</div>
                          <div className="cell-secondary">{r.registerNumber}</div>
                        </td>
                        <td>{r.studentId?.department || '—'}</td>
                        <td>{r.busStopId?.name || '—'}</td>
                        <td>{formatTime(r.markedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
};

export default ReportsPage;
