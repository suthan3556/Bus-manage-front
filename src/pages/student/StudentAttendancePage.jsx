import { useEffect, useState, useCallback } from 'react';
import {
  MapPinCheck,
  MapPin,
  LocateFixed,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ShieldAlert,
  Clock,
  Bus,
} from 'lucide-react';
import StudentLayout from '../../layouts/StudentLayout';
import StatusBadge from '../../components/StatusBadge';
import api, { extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatTime, formatDistance } from '../../utils/formatters';

export default function StudentAttendancePage() {
  const { showToast } = useToast();

  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  const [marking, setMarking] = useState(false);
  const [stepState, setStepState] = useState({
    gps: 'idle', // idle | active | done | error
    verify: 'idle',
    save: 'idle',
  });
  const [currentCoords, setCurrentCoords] = useState(null);
  const [feedback, setFeedback] = useState(null); // { type, title, message, details }

  const loadInfo = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/student/dashboard');
      setInfo(data);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load attendance info.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadInfo();
  }, [loadInfo]);

  const requestPosition = () =>
    new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by your browser.'));
        return;
      }
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      });
    });

  const handleMarkAttendance = async () => {
    setFeedback(null);
    setMarking(true);
    setStepState({ gps: 'active', verify: 'idle', save: 'idle' });

    let coords;
    try {
      const position = await requestPosition();
      coords = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
      };
      setCurrentCoords(coords);
      setStepState({ gps: 'done', verify: 'active', save: 'idle' });
    } catch (geoErr) {
      setStepState({ gps: 'error', verify: 'idle', save: 'idle' });
      let msg = 'Unable to get your GPS location.';
      if (geoErr?.code === 1) {
        msg = 'Location permission was denied. Please allow browser location access and try again.';
      } else if (geoErr?.code === 2) {
        msg = 'GPS location is currently unavailable. Move to an open area and try again.';
      } else if (geoErr?.code === 3) {
        msg = 'Location request timed out. Please retry.';
      } else if (geoErr?.message) {
        msg = geoErr.message;
      }
      setFeedback({
        type: 'error',
        title: 'Location Permission Error',
        message: msg,
      });
      showToast(msg, 'error');
      setMarking(false);
      return;
    }

    try {
      // Backend independently verifies authenticated student, assigned stop, Haversine distance, and duplicates
      const { data } = await api.post('/student/attendance/mark', {
        latitude: coords.latitude,
        longitude: coords.longitude,
        accuracy: coords.accuracy,
      });

      setStepState({ gps: 'done', verify: 'done', save: 'done' });
      setFeedback({
        type: 'success',
        title: 'Attendance Confirmed!',
        message: data.message,
        details: data.verification,
      });
      showToast('Attendance marked successfully!', 'success');
      await loadInfo();
    } catch (err) {
      const errData = err?.response?.data;
      const code = errData?.code;
      const msg = extractErrorMessage(err, 'Attendance verification failed.');

      if (code === 'ALREADY_MARKED') {
        setStepState({ gps: 'done', verify: 'done', save: 'error' });
        setFeedback({
          type: 'info',
          title: 'Already Marked Today',
          message: msg,
        });
      } else if (code === 'OUT_OF_RANGE') {
        setStepState({ gps: 'done', verify: 'error', save: 'idle' });
        setFeedback({
          type: 'error',
          title: 'Attendance Not Allowed (Outside Allowed Radius)',
          message: msg,
          details: {
            distanceFromStop: errData.distanceFromStop,
            allowedRadius: errData.allowedRadius,
            stopName: errData.stopName,
          },
        });
      } else if (code === 'STOP_NOT_CONFIGURED') {
        setStepState({ gps: 'done', verify: 'error', save: 'idle' });
        setFeedback({
          type: 'warning',
          title: 'Bus Stop GPS Not Configured',
          message: msg,
        });
      } else {
        setStepState({ gps: 'done', verify: 'error', save: 'idle' });
        setFeedback({
          type: 'error',
          title: 'Verification Failed',
          message: msg,
        });
      }
      showToast(msg, code === 'ALREADY_MARKED' ? 'info' : 'error');
    } finally {
      setMarking(false);
    }
  };

  const student = info?.student;
  const assignedStop = info?.assignedStop;
  const todayStatus = info?.todayStatus || 'Not Marked';
  const todayAttendance = info?.todayAttendance;

  return (
    <StudentLayout
      title="Mark My Attendance"
      subtitle="GPS-verified self attendance for your assigned VCET Bus E46 stop"
    >
      {loading ? (
        <div className="card" style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
          <div className="spinner" />
        </div>
      ) : (
        <div className="grid-main-side">
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">
                  <MapPinCheck size={20} color="#6d28d9" />
                  Daily GPS Attendance Check-In
                </div>
                <div className="card-subtitle">Date: {formatDate(info?.today)}</div>
              </div>
              <StatusBadge status={todayStatus} />
            </div>

            <div className="kv-list mb-5">
              <div className="kv-item">
                <div className="k">Student</div>
                <div className="v">{student?.name}</div>
              </div>
              <div className="kv-item">
                <div className="k">Register Number</div>
                <div className="v">{student?.registerNumber}</div>
              </div>
              <div className="kv-item">
                <div className="k">Bus Number</div>
                <div className="v" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Bus size={15} color="#6d28d9" />
                  {student?.busNumber || 'E46'}
                </div>
              </div>
              <div className="kv-item">
                <div className="k">Assigned Bus Stop</div>
                <div className="v" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <MapPin size={15} color="#6d28d9" />
                  {assignedStop?.stopName || 'Unassigned'}
                </div>
              </div>
              <div className="kv-item">
                <div className="k">Allowed Geofence Radius</div>
                <div className="v">{assignedStop?.allowedRadius ?? 150} meters</div>
              </div>
              <div className="kv-item">
                <div className="k">Stop GPS Status</div>
                <div className="v">
                  <StatusBadge
                    status={assignedStop?.isCoordinatesConfigured ? 'Configured' : 'Not Configured'}
                  />
                </div>
              </div>
            </div>

            {todayStatus === 'Present' && todayAttendance ? (
              <div className="alert alert-success mb-4">
                <CheckCircle2 size={22} style={{ flexShrink: 0 }} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                    Your attendance is already marked for today!
                  </div>
                  <div style={{ marginTop: 4, fontSize: '0.85rem' }}>
                    Stop: <strong>{todayAttendance.busStopId?.stopName || assignedStop?.stopName}</strong>{' '}
                    · Time: <strong>{formatTime(todayAttendance.markedAt)}</strong> · Distance:{' '}
                    <strong>{formatDistance(todayAttendance.distanceFromStop)}</strong>
                  </div>
                  <div style={{ marginTop: 4, fontSize: '0.78rem' }}>
                    Attendance records cannot be edited or deleted after submission.
                  </div>
                </div>
              </div>
            ) : (
              <>
                {!student?.isActive && (
                  <div className="alert alert-error mb-4">
                    <AlertTriangle size={18} style={{ flexShrink: 0 }} />
                    <span>
                      Your bus pass is inactive. Contact the Admin to reactivate your account before
                      marking attendance.
                    </span>
                  </div>
                )}

                {assignedStop && !assignedStop.isCoordinatesConfigured && (
                  <div className="alert alert-warning mb-4">
                    <AlertTriangle size={18} style={{ flexShrink: 0 }} />
                    <span>
                      Admin has not yet configured verified GPS coordinates for{' '}
                      <strong>{assignedStop.stopName}</strong>.
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%', padding: '16px 24px', fontSize: '1.02rem' }}
                  onClick={handleMarkAttendance}
                  disabled={marking || !student?.isActive}
                >
                  {marking ? (
                    <>
                      <span className="spinner sm white" />
                      Verifying GPS Location...
                    </>
                  ) : (
                    <>
                      <LocateFixed size={20} />
                      Mark My Attendance
                    </>
                  )}
                </button>
              </>
            )}

            {feedback && (
              <div
                className={`alert mt-4 ${
                  feedback.type === 'success'
                    ? 'alert-success'
                    : feedback.type === 'warning'
                      ? 'alert-warning'
                      : feedback.type === 'info'
                        ? 'alert-info'
                        : 'alert-error'
                }`}
              >
                {feedback.type === 'success' ? (
                  <CheckCircle2 size={20} style={{ flexShrink: 0 }} />
                ) : feedback.type === 'warning' ? (
                  <AlertTriangle size={20} style={{ flexShrink: 0 }} />
                ) : (
                  <XCircle size={20} style={{ flexShrink: 0 }} />
                )}
                <div>
                  <div style={{ fontWeight: 700 }}>{feedback.title}</div>
                  <div style={{ marginTop: 3 }}>{feedback.message}</div>
                  {feedback.details && (
                    <div style={{ marginTop: 6, fontSize: '0.8rem' }}>
                      Calculated distance:{' '}
                      <strong>{formatDistance(feedback.details.distanceFromStop)}</strong> · Allowed
                      radius: <strong>{feedback.details.allowedRadius} m</strong>
                    </div>
                  )}
                </div>
              </div>
            )}

            {currentCoords && (
              <div
                style={{
                  marginTop: 16,
                  padding: 12,
                  borderRadius: 10,
                  background: 'var(--surface-muted)',
                  border: '1px solid var(--border)',
                  fontSize: '0.8rem',
                  color: 'var(--text-secondary)',
                }}
              >
                <strong>Captured GPS Reading:</strong> {currentCoords.latitude.toFixed(6)},{' '}
                {currentCoords.longitude.toFixed(6)}
                {currentCoords.accuracy ? ` (±${Math.round(currentCoords.accuracy)}m accuracy)` : ''}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="card">
              <div className="card-title mb-4">Verification Flow</div>
              <div className="gps-steps">
                <div className="gps-step done">
                  <CheckCircle2 size={18} />
                  <span>1. Student profile &amp; assigned stop loaded</span>
                </div>
                <div className={`gps-step ${stepState.gps !== 'idle' ? stepState.gps : ''}`}>
                  <LocateFixed size={18} />
                  <span>2. Request browser GPS location</span>
                </div>
                <div className={`gps-step ${stepState.verify !== 'idle' ? stepState.verify : ''}`}>
                  <MapPin size={18} />
                  <span>3. Backend Haversine radius verification</span>
                </div>
                <div className={`gps-step ${stepState.save !== 'idle' ? stepState.save : ''}`}>
                  <Clock size={18} />
                  <span>4. Save attendance &amp; update Admin Dashboard</span>
                </div>
              </div>
            </div>

            <div className="card">
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <ShieldAlert size={20} color="#6d28d9" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: 4 }}>
                    Attendance Security &amp; GPS Notice
                  </div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                    You can mark only your own attendance once per day. The backend independently
                    validates your coordinates against your latest approved bus stop using the
                    Haversine formula. GPS verification is treated as location-based evidence and is
                    not guaranteed proof of physical presence.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </StudentLayout>
  );
}
