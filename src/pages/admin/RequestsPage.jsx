import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  MessageSquareQuote,
  ArrowRight,
} from 'lucide-react';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Modal from '../../components/Modal';
import { getAllRequests, reviewRequest } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import { REQUEST_TYPES, formatDateTime } from '../../utils/formatters';
import { getApiErrorMessage } from '../../utils/validators';

const RequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [counts, setCounts] = useState({ pendingCount: 0, approvedCount: 0, rejectedCount: 0 });
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [search, setSearch] = useState('');

  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewAction, setReviewAction] = useState('Approved');
  const [adminRemarks, setAdminRemarks] = useState('');
  const [deactivateOnLeave, setDeactivateOnLeave] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const toast = useToast();

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllRequests({
        status: statusFilter !== 'All' ? statusFilter : undefined,
        requestType: typeFilter !== 'All' ? typeFilter : undefined,
        search: search.trim() || undefined,
      });
      setRequests(res.data || []);
      setCounts(res.counts || { pendingCount: 0, approvedCount: 0, rejectedCount: 0 });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load requests.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, typeFilter, search, toast]);

  useEffect(() => {
    const t = setTimeout(() => loadRequests(), 200);
    return () => clearTimeout(t);
  }, [loadRequests]);

  const openReviewModal = (req, action) => {
    setReviewTarget(req);
    setReviewAction(action);
    setAdminRemarks('');
    setDeactivateOnLeave(false);
  };

  const handleConfirmReview = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setSubmitting(true);
    try {
      const res = await reviewRequest(reviewTarget._id, {
        action: reviewAction,
        adminRemarks,
        deactivateOnLeave,
      });
      toast.success(res.message);
      setReviewTarget(null);
      loadRequests();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to review request.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h2>Request Management</h2>
          <p>Approve or reject student requests. Approved stop changes automatically update the student&apos;s assigned stop.</p>
        </div>
      </div>

      <div className="stats-grid-3">
        <StatCard label="Pending Requests" value={counts.pendingCount} icon={Clock} tone="orange" />
        <StatCard label="Approved" value={counts.approvedCount} icon={CheckCircle2} tone="green" />
        <StatCard label="Rejected" value={counts.rejectedCount} icon={XCircle} tone="red" />
      </div>

      <div className="card">
        <div className="filter-bar">
          <div className="search-input-wrap">
            <Search size={16} />
            <input
              type="text"
              className="form-input"
              placeholder="Search student, register number, or reason..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="form-select filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
          <select
            className="form-select filter-select"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="All">All Types</option>
            {REQUEST_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading student requests..." />
        ) : requests.length === 0 ? (
          <EmptyState
            icon={MessageSquareQuote}
            title="No requests found"
            description="Student-submitted bus stop change, join, leave, and general requests will appear here."
          />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Request Type</th>
                  <th>Stop Details</th>
                  <th>Reason &amp; Remarks</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
                  <tr key={req._id}>
                    <td>
                      <div className="cell-primary">{req.studentId?.name || req.registerNumber}</div>
                      <div className="cell-secondary">
                        {req.registerNumber} • {req.studentId?.department}
                      </div>
                      <div className="cell-secondary">{formatDateTime(req.createdAt)}</div>
                    </td>
                    <td>
                      <span className="badge badge-purple">{req.requestType}</span>
                    </td>
                    <td>
                      {req.requestType === 'Bus Stop Change' ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13 }}>
                          <span>{req.currentBusStopId?.name || '—'}</span>
                          <ArrowRight size={13} color="#7c3aed" />
                          <strong>{req.requestedBusStopId?.name || '—'}</strong>
                        </div>
                      ) : req.requestedBusStopId?.name ? (
                        <span>Stop: {req.requestedBusStopId.name}</span>
                      ) : (
                        <span className="cell-secondary">{req.currentBusStopId?.name || '—'}</span>
                      )}
                    </td>
                    <td style={{ maxWidth: 280 }}>
                      <div style={{ fontSize: 13.25 }}>{req.reason}</div>
                      {req.adminRemarks ? (
                        <div className="cell-secondary" style={{ marginTop: 4, color: '#6d28d9' }}>
                          Admin: {req.adminRemarks}
                        </div>
                      ) : null}
                    </td>
                    <td>
                      <StatusBadge status={req.status} />
                      {req.reviewedAt ? (
                        <div className="cell-secondary" style={{ marginTop: 3 }}>
                          {formatDateTime(req.reviewedAt)}
                        </div>
                      ) : null}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {req.status === 'Pending' ? (
                        <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="btn btn-sm btn-success"
                            onClick={() => openReviewModal(req, 'Approved')}
                          >
                            <CheckCircle2 size={14} /> Approve
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-danger-outline"
                            onClick={() => openReviewModal(req, 'Rejected')}
                          >
                            <XCircle size={14} /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="cell-secondary">Reviewed</span>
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
        title={`${reviewAction === 'Approved' ? 'Approve' : 'Reject'} Request`}
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setReviewTarget(null)}>
              Cancel
            </button>
            <button
              type="submit"
              form="review-req-form"
              className={`btn btn-${reviewAction === 'Approved' ? 'success' : 'danger'}`}
              disabled={submitting}
            >
              {submitting ? 'Saving...' : `Confirm ${reviewAction === 'Approved' ? 'Approval' : 'Rejection'}`}
            </button>
          </>
        }
      >
        {reviewTarget ? (
          <form id="review-req-form" onSubmit={handleConfirmReview} className="stack-lg">
            <div className="alert alert-info" style={{ flexDirection: 'column', gap: 4 }}>
              <strong>
                {reviewTarget.studentId?.name} ({reviewTarget.registerNumber})
              </strong>
              <span>Type: {reviewTarget.requestType}</span>
              {reviewAction === 'Approved' &&
              reviewTarget.requestType === 'Bus Stop Change' &&
              reviewTarget.requestedBusStopId ? (
                <span style={{ fontWeight: 600 }}>
                  Approving will immediately update assigned stop to {reviewTarget.requestedBusStopId.name}.
                </span>
              ) : null}
            </div>

            {reviewAction === 'Approved' && reviewTarget.requestType === 'Bus Leave' ? (
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={deactivateOnLeave}
                  onChange={(e) => setDeactivateOnLeave(e.target.checked)}
                />
                <span>Also deactivate this student&apos;s Bus E46 account now</span>
              </label>
            ) : null}

            <div className="form-group">
              <label className="form-label">Admin Remarks (Optional)</label>
              <textarea
                className="form-textarea"
                placeholder="Add a note for the student..."
                value={adminRemarks}
                onChange={(e) => setAdminRemarks(e.target.value)}
              />
            </div>
          </form>
        ) : null}
      </Modal>
    </div>
  );
};

export default RequestsPage;
