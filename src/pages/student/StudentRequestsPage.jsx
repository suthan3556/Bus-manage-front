import React, { useState, useEffect, useCallback } from 'react';
import { MessageSquarePlus, Send, ArrowRight } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import {
  getAvailableStops,
  getMyRequests,
  submitStudentRequest,
} from '../../services/studentPortalService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { REQUEST_TYPES, formatDateTime } from '../../utils/formatters';
import { getApiErrorMessage } from '../../utils/validators';

const StudentRequestsPage = () => {
  const { student } = useAuth();
  const [stops, setStops] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    requestType: 'Bus Stop Change',
    requestedBusStopId: '',
    subject: '',
    reason: '',
  });

  const toast = useToast();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [stopsData, reqData] = await Promise.all([getAvailableStops(), getMyRequests()]);
      setStops(stopsData || []);
      setRequests(reqData || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load requests.'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.requestType === 'Bus Stop Change' && !form.requestedBusStopId) {
      toast.error('Please select the new bus stop you want to request.');
      return;
    }
    if (!form.reason.trim()) {
      toast.error('Please provide a reason for your request.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitStudentRequest({
        requestType: form.requestType,
        requestedBusStopId: form.requestedBusStopId || undefined,
        subject: form.subject.trim() || undefined,
        reason: form.reason.trim(),
      });
      toast.success(res.message);
      setForm({
        requestType: 'Bus Stop Change',
        requestedBusStopId: '',
        subject: '',
        reason: '',
      });
      loadData();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Unable to submit request.'));
    } finally {
      setSubmitting(false);
    }
  };

  const currentStopId = student?.assignedBusStop?._id || student?.assignedBusStop;

  return (
    <div className="stack-lg">
      <div className="grid-2-uneven">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                <MessageSquarePlus size={18} color="#6d28d9" /> Submit New Request
              </h3>
              <p className="card-subtitle">
                Current assigned stop: <strong>{student?.assignedBusStop?.name || '—'}</strong>
              </p>
            </div>
          </div>
          <form className="card-body stack-lg" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">
                Request Type <span className="form-required">*</span>
              </label>
              <select
                className="form-select"
                value={form.requestType}
                onChange={(e) =>
                  setForm({ ...form, requestType: e.target.value, requestedBusStopId: '' })
                }
              >
                {REQUEST_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            {form.requestType === 'Bus Stop Change' || form.requestType === 'Bus Join' ? (
              <div className="form-group">
                <label className="form-label">
                  {form.requestType === 'Bus Stop Change' ? 'Requested New Bus Stop' : 'Preferred Bus Stop'}{' '}
                  {form.requestType === 'Bus Stop Change' ? <span className="form-required">*</span> : null}
                </label>
                <select
                  className="form-select"
                  value={form.requestedBusStopId}
                  onChange={(e) => setForm({ ...form, requestedBusStopId: e.target.value })}
                  required={form.requestType === 'Bus Stop Change'}
                >
                  <option value="">Select a Bus E46 stop</option>
                  {stops
                    .filter((s) => form.requestType !== 'Bus Stop Change' || String(s._id) !== String(currentStopId))
                    .map((stop) => (
                      <option key={stop._id} value={stop._id}>
                        {stop.sequence}. {stop.name}
                      </option>
                    ))}
                </select>
              </div>
            ) : null}

            <div className="form-group">
              <label className="form-label">Subject (Optional)</label>
              <input
                type="text"
                className="form-input"
                placeholder="Brief summary of your request"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Reason / Details <span className="form-required">*</span>
              </label>
              <textarea
                className="form-textarea"
                placeholder="Explain your request clearly for the Transport Admin..."
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Send size={15} /> {submitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">My Request History</h3>
              <p className="card-subtitle">Track approval status and admin remarks</p>
            </div>
          </div>
          {loading ? (
            <LoadingSpinner label="Loading your requests..." />
          ) : requests.length === 0 ? (
            <EmptyState
              icon={MessageSquarePlus}
              title="No requests submitted yet"
              description="Submit a bus stop change, join, leave, or general request using the form."
            />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Request</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req) => (
                    <tr key={req._id}>
                      <td>
                        <div className="cell-primary">{req.requestType}</div>
                        {req.requestType === 'Bus Stop Change' ? (
                          <div className="cell-secondary" style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                            {req.currentBusStopId?.name || '—'} <ArrowRight size={11} />{' '}
                            <strong>{req.requestedBusStopId?.name || '—'}</strong>
                          </div>
                        ) : null}
                        <div style={{ fontSize: 12.75, color: '#3b2c59', marginTop: 4 }}>{req.reason}</div>
                        {req.adminRemarks ? (
                          <div style={{ fontSize: 12, color: '#6d28d9', marginTop: 4 }}>
                            <strong>Admin remark:</strong> {req.adminRemarks}
                          </div>
                        ) : null}
                        <div className="cell-secondary" style={{ marginTop: 4 }}>
                          {formatDateTime(req.createdAt)}
                        </div>
                      </td>
                      <td style={{ verticalAlign: 'top' }}>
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

export default StudentRequestsPage;
