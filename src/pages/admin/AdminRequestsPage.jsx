import { useEffect, useState, useCallback } from 'react';
import { FileText, CheckCircle2, XCircle, Clock, ArrowRight } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import api, { extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { REQUEST_TYPES, formatDateTime } from '../../utils/formatters';

export default function AdminRequestsPage() {
  const { showToast } = useToast();
  const [requests, setRequests] = useState([]);
  const [counts, setCounts] = useState({ Pending: 0, Approved: 0, Rejected: 0 });
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const [reviewTarget, setReviewTarget] = useState(null);
  const [decision, setDecision] = useState('Approved');
  const [adminRemark, setAdminRemark] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        status: statusFilter !== 'all' ? statusFilter : undefined,
        type: typeFilter !== 'all' ? typeFilter : undefined,
      };
      const { data } = await api.get('/admin/requests', { params });
      setRequests(data.requests || []);
      setCounts(data.counts || { Pending: 0, Approved: 0, Rejected: 0 });
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to fetch requests.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, typeFilter, showToast]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const openReview = (reqItem, initialDecision) => {
    setReviewTarget(reqItem);
    setDecision(initialDecision);
    setAdminRemark('');
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setSubmitting(true);
    try {
      const { data } = await api.patch(`/admin/requests/${reviewTarget._id}/review`, {
        status: decision,
        adminRemark: adminRemark.trim(),
      });
      showToast(data.message, 'success');
      setReviewTarget(null);
      loadRequests();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to review request.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout
      title="Request Management"
      subtitle="Review bus stop changes, join/leave requests, and update student stop assignments"
    >
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        <div className="stat-card">
          <div>
            <div className="stat-label">Pending Requests</div>
            <div className="stat-value" style={{ color: 'var(--warning)' }}>
              {counts.Pending}
            </div>
            <div className="stat-note">Awaiting admin action</div>
          </div>
          <div className="stat-icon icon-orange">
            <Clock size={22} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Approved</div>
            <div className="stat-value" style={{ color: 'var(--success)' }}>
              {counts.Approved}
            </div>
            <div className="stat-note">Processed &amp; applied</div>
          </div>
          <div className="stat-icon icon-green">
            <CheckCircle2 size={22} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Rejected</div>
            <div className="stat-value" style={{ color: 'var(--error)' }}>
              {counts.Rejected}
            </div>
            <div className="stat-note">Archived with remarks</div>
          </div>
          <div className="stat-icon icon-red">
            <XCircle size={22} />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-filters">
            <select
              className="form-select"
              style={{ width: 'auto' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
            <select
              className="form-select"
              style={{ width: 'auto' }}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">All Request Types</option>
              {REQUEST_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 50 }}>
            <div className="spinner" />
          </div>
        ) : requests.length === 0 ? (
          <div className="empty-state">
            <FileText size={38} />
            <h4>No requests found</h4>
            <p>Requests submitted by students will appear here for approval or rejection.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Type</th>
                  <th>Stop Details</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{item.studentName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>
                        {item.registerNumber}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-purple">{item.requestType}</span>
                    </td>
                    <td>
                      {item.requestType === 'Bus Stop Change' ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.84rem' }}>
                          {item.currentStopId?.stopName || '-'}
                          <ArrowRight size={13} color="#6d28d9" />
                          <strong>{item.requestedStopId?.stopName || '-'}</strong>
                        </span>
                      ) : item.requestedStopId?.stopName ? (
                        <span>Requested: {item.requestedStopId.stopName}</span>
                      ) : (
                        <span>{item.currentStopId?.stopName || '-'}</span>
                      )}
                    </td>
                    <td style={{ maxWidth: 260 }}>
                      <div style={{ fontSize: '0.84rem' }}>{item.reason}</div>
                      {item.adminRemark && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
                          <strong>Admin:</strong> {item.adminRemark}
                        </div>
                      )}
                    </td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td style={{ fontSize: '0.79rem', color: 'var(--text-secondary)' }}>
                      <div>{formatDateTime(item.createdAt)}</div>
                      {item.reviewedAt && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          Reviewed {formatDateTime(item.reviewedAt)}
                        </div>
                      )}
                    </td>
                    <td>
                      {item.status === 'Pending' ? (
                        <div className="actions-cell">
                          <button
                            type="button"
                            className="btn btn-soft-success btn-sm"
                            onClick={() => openReview(item, 'Approved')}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className="btn btn-soft-danger btn-sm"
                            onClick={() => openReview(item, 'Rejected')}
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {item.reviewedBy?.name || 'Reviewed'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title={`${decision === 'Approved' ? 'Approve' : 'Reject'} Request`}
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setReviewTarget(null)}>
              Cancel
            </button>
            <button
              type="submit"
              form="review-form"
              className={`btn ${decision === 'Approved' ? 'btn-success' : 'btn-danger'}`}
              disabled={submitting}
            >
              {submitting ? (
                <span className="spinner sm white" />
              ) : decision === 'Approved' ? (
                'Confirm Approval'
              ) : (
                'Confirm Rejection'
              )}
            </button>
          </>
        }
      >
        {reviewTarget && (
          <form id="review-form" onSubmit={submitReview} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              <strong>{reviewTarget.studentName}</strong> ({reviewTarget.registerNumber}) —{' '}
              <strong>{reviewTarget.requestType}</strong>
            </div>

            {decision === 'Approved' && reviewTarget.requestType === 'Bus Stop Change' && (
              <div className="alert alert-info" style={{ fontSize: '0.82rem' }}>
                Approving this request will automatically update the student&apos;s assigned bus stop
                from <strong>{reviewTarget.currentStopId?.stopName}</strong> to{' '}
                <strong>{reviewTarget.requestedStopId?.stopName}</strong>. Future GPS attendance
                checks will use the new stop&apos;s coordinates.
              </div>
            )}

            {decision === 'Approved' && reviewTarget.requestType === 'Bus Leave' && (
              <div className="alert alert-warning" style={{ fontSize: '0.82rem' }}>
                Approving this Bus Leave request will mark the student&apos;s bus pass as inactive.
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Admin Remark (Optional)</label>
              <textarea
                className="form-textarea"
                placeholder="Add a note for the student..."
                value={adminRemark}
                onChange={(e) => setAdminRemark(e.target.value)}
              />
            </div>
          </form>
        )}
      </Modal>
    </AdminLayout>
  );
}
