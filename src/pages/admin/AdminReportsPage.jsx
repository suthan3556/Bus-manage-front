import { useEffect, useState, useCallback } from 'react';
import { BarChart3, Download, Calendar, Users, CheckCircle2, FileText } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import api, { extractErrorMessage, downloadAuthorizedFile } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { getTodayISO, formatDate } from '../../utils/formatters';

export default function AdminReportsPage() {
  const { showToast } = useToast();
  const today = getTodayISO();
  const thirtyDaysAgo = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 29);
    return d.toISOString().slice(0, 10);
  })();

  const [startDate, setStartDate] = useState(thirtyDaysAgo);
  const [endDate, setEndDate] = useState(today);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('students');

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/reports', {
        params: { startDate, endDate },
      });
      setReport(data);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to generate reports.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate, showToast]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleExportRange = async () => {
    try {
      await downloadAuthorizedFile(
        `/admin/export/csv?type=attendance&startDate=${startDate}&endDate=${endDate}`,
        `vcet-e46-attendance-${startDate}-to-${endDate}.csv`
      );
      showToast('Attendance report CSV exported.', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Export failed.'), 'error');
    }
  };

  const overview = report?.overview || {};

  return (
    <AdminLayout
      title="Reports & Analytics"
      subtitle="Date-range attendance statistics, stop-wise check-ins, and student compliance reports"
    >
      <div className="card mb-5">
        <div className="toolbar" style={{ marginBottom: 0 }}>
          <div className="toolbar-filters">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <label className="form-label" style={{ whiteSpace: 'nowrap' }}>
                From
              </label>
              <input
                type="date"
                className="form-input"
                style={{ width: 'auto' }}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <label className="form-label" style={{ whiteSpace: 'nowrap' }}>
                To
              </label>
              <input
                type="date"
                className="form-input"
                style={{ width: 'auto' }}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
          <button type="button" className="btn btn-primary" onClick={handleExportRange}>
            <Download size={16} />
            Export Range CSV
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Active Students</div>
            <div className="stat-value">{overview.totalActiveStudents ?? 0}</div>
          </div>
          <div className="stat-icon icon-purple">
            <Users size={22} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Recorded Days</div>
            <div className="stat-value">{report?.range?.recordedDaysCount ?? 0}</div>
          </div>
          <div className="stat-icon icon-indigo">
            <Calendar size={22} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Check-Ins</div>
            <div className="stat-value" style={{ color: 'var(--success)' }}>
              {overview.totalAttendanceCheckIns ?? 0}
            </div>
          </div>
          <div className="stat-icon icon-green">
            <CheckCircle2 size={22} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Requests in Range</div>
            <div className="stat-value">{overview.totalRequestsInRange ?? 0}</div>
            <div className="stat-note">
              {overview.approvedRequests ?? 0} approved · {overview.pendingRequests ?? 0} pending
            </div>
          </div>
          <div className="stat-icon icon-orange">
            <FileText size={22} />
          </div>
        </div>
      </div>

      <div className="tabs-bar">
        <button
          type="button"
          className={`tab-btn ${tab === 'students' ? 'active' : ''}`}
          onClick={() => setTab('students')}
        >
          Student-wise Summary
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'daily' ? 'active' : ''}`}
          onClick={() => setTab('daily')}
        >
          Daily Breakdown
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'stops' ? 'active' : ''}`}
          onClick={() => setTab('stops')}
        >
          Stop-wise Check-Ins
        </button>
      </div>

      <div className="card">
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 50 }}>
            <div className="spinner" />
          </div>
        ) : tab === 'students' ? (
          report?.studentReport?.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Reg No</th>
                    <th>Name</th>
                    <th>Dept / Year</th>
                    <th>Assigned Stop</th>
                    <th>Present Days</th>
                    <th>Attendance %</th>
                  </tr>
                </thead>
                <tbody>
                  {report.studentReport.map((s) => (
                    <tr key={s.studentId}>
                      <td style={{ fontWeight: 700, color: 'var(--primary)' }}>
                        {s.registerNumber}
                      </td>
                      <td style={{ fontWeight: 600 }}>{s.name}</td>
                      <td>
                        {s.department} · {s.year}
                      </td>
                      <td>{s.stopName}</td>
                      <td>
                        {s.presentDays} / {s.totalRecordedDays}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div className="progress-track" style={{ width: 90 }}>
                            <div
                              className="progress-fill green"
                              style={{ width: `${Math.min(100, s.percentage)}%` }}
                            />
                          </div>
                          <span style={{ fontWeight: 700, fontSize: '0.84rem' }}>
                            {s.percentage}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <BarChart3 size={34} />
              <h4>No student data yet</h4>
              <p>Add students and collect attendance to view student-wise reports.</p>
            </div>
          )
        ) : tab === 'daily' ? (
          report?.dailySummary?.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Present</th>
                    <th>Not Marked</th>
                    <th>Total Students</th>
                    <th>Percentage</th>
                  </tr>
                </thead>
                <tbody>
                  {report.dailySummary.map((d) => (
                    <tr key={d.date}>
                      <td style={{ fontWeight: 600 }}>{formatDate(d.date)}</td>
                      <td>
                        <span className="badge badge-success">{d.present}</span>
                      </td>
                      <td>
                        <span className="badge badge-muted">{d.notMarked}</span>
                      </td>
                      <td>{d.totalStudents}</td>
                      <td style={{ fontWeight: 700 }}>{d.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <Calendar size={34} />
              <h4>No attendance days recorded in this range</h4>
              <p>Select a wider date range or wait for student check-ins.</p>
            </div>
          )
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Seq</th>
                  <th>Stop Name</th>
                  <th>Assigned Students</th>
                  <th>Total Check-Ins in Range</th>
                </tr>
              </thead>
              <tbody>
                {(report?.stopReport || []).map((st) => (
                  <tr key={st._id}>
                    <td>
                      <span className="stop-seq">{st.stopSequence}</span>
                    </td>
                    <td style={{ fontWeight: 700 }}>{st.stopName}</td>
                    <td>{st.assignedStudents}</td>
                    <td>
                      <span className="badge badge-purple">{st.totalCheckIns}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
