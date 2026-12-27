import React, { useState, useEffect, useCallback } from 'react';
import {
  MapPinCheckInside,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  BusFront,
  MapPin,
  RefreshCw,
} from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getStudentDashboard, markMyAttendance } from '../../services/studentPortalService';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatTime } from '../../utils/formatters';
import { getApiErrorMessage } from '../../utils/validators';

const MarkAttendancePage = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const toast = useToast();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getStudentDashboard();
      setDashboard(data);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Unable to load your bus stop details.'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleMarkAttendance = async () => {
    setResult(null);
    setSubmitting(true);
    try {
      const res = await markMyAttendance();
      setResult({
        type: 'success',
        title: 'Attendance Marked!',
        message: res.message,
        details: res.data,
      });
      toast.success('Attendance marked successfully!');
      await loadData();
    } catch (err) {
      const errData = err?.response?.data || {};
      const msg = getApiErrorMessage(err, 'Could not mark attendance.');
      if (errData.code === 'ALREADY_MARKED') {
        setResult({
          type: 'warning',
          title: 'Already Marked Today',
          message: msg,
          details: errData.attendance,
        });
      } else {
        setResult({
          type: 'error',
          title: 'Attendance Could Not Be Marked',
          message: msg,
        });
      }
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !dashboard) {
    return <LoadingSpinner label="Fetching your assigned Bus E46 stop..." />;
  }

  const student = dashboard?.student || {};
  const stop = student.assignedBusStop || {};
  const todayAttendance = dashboard?.todayAttendance;
  const alreadyMarked = dashboard?.todayStatus === 'Present' && Boolean(todayAttendance);

  return (
    <div className="stack-lg" style={{ maxWidth: 880, margin: '0 auto' }}>
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title" style={{ fontSize: 18 }}>
              <MapPinCheckInside size={20} color="#6d28d9" /> Mark My Attendance — Bus {student.busNumber || 'E46'}
            </h2>
            <p className="card-subtitle">Today: {formatDate(dashboard?.today)}</p>
          </div>
          <StatusBadge status={alreadyMarked ? 'Present' : 'Not Marked'} />
        </div>

        <div className="card-body stack-lg">
          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-label">Student</div>
              <div className="detail-value">
                {student.name} ({student.registerNumber})
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Bus Number</div>
              <div className="detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <BusFront size={15} color="#6d28d9" /> {student.busNumber || 'E46'}
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Assigned Bus Stop</div>
              <div className="detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#6d28d9' }}>
                <MapPin size={15} /> {stop.name || 'Not Assigned'}
              </div>
            </div>
          </div>

          {alreadyMarked ? (
            <div
              style={{
                background: '#dcfce7',
                border: '1px solid #bbf7d0',
                borderRadius: 16,
                padding: '26px 24px',
                textAlign: 'center',
              }}
            >
              <CheckCircle2 size={46} color="#16a34a" style={{ marginBottom: 10 }} />
              <h3 style={{ margin: '0 0 6px', color: '#14532d', fontSize: 20 }}>
                Attendance Already Marked for Today
              </h3>
              <p style={{ margin: '0 0 14px', color: '#166534', fontSize: 14 }}>
                Your attendance for {formatDate(todayAttendance.attendanceDate)} was saved. Attendance
                records cannot be edited after submission.
              </p>
              <div
                style={{
                  display: 'inline-flex',
                  gap: 18,
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  background: '#fff',
                  padding: '10px 18px',
                  borderRadius: 12,
                  fontSize: 13.5,
                  color: '#1f1235',
                  border: '1px solid #bbf7d0',
                }}
              >
                <span>
                  <strong>Time:</strong> {formatTime(todayAttendance.markedAt)}
                </span>
                <span>
                  <strong>Stop:</strong> {todayAttendance.busStopId?.name || stop.name}
                </span>
              </div>
            </div>
          ) : (
            <div
              style={{
                background: '#faf8ff',
                border: '1px dashed #c4b5fd',
                borderRadius: 18,
                padding: '32px 24px',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #7c3aed, #5b21b6)',
                  color: '#fff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 14,
                  boxShadow: '0 10px 24px rgba(109, 40, 217, 0.3)',
                }}
              >
                <MapPinCheckInside size={30} />
              </div>
              <h3 style={{ margin: '0 0 8px', fontSize: 19, color: '#1f1235' }}>
                Ready to Mark Attendance
              </h3>
              <p style={{ margin: '0 auto 22px', maxWidth: 460, color: '#5a4b75', fontSize: 14 }}>
                Your attendance will be recorded for your assigned stop, {stop.name || 'Bus E46'}.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={handleMarkAttendance}
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <RefreshCw size={18} className="spin" /> Saving Attendance...
                  </>
                ) : (
                  <>
                    <MapPinCheckInside size={20} /> Mark My Attendance
                  </>
                )}
              </button>
            </div>
          )}

          {result ? (
            <div
              className={`alert alert-${
                result.type === 'success' ? 'success' : result.type === 'warning' ? 'warning' : 'danger'
              }`}
              style={{ flexDirection: 'column', gap: 8 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                {result.type === 'success' ? (
                  <CheckCircle2 size={19} />
                ) : result.type === 'warning' ? (
                  <AlertTriangle size={19} />
                ) : (
                  <XCircle size={19} />
                )}
                <span>{result.title}</span>
              </div>
              <div>{result.message}</div>
            </div>
          ) : null}

          <div className="alert alert-info">
            <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: 13 }}>
              Only one attendance record is allowed per student per day. Submitted records cannot be
              modified or deleted by students.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarkAttendancePage;
