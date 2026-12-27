import React, { useState, useEffect, useCallback } from 'react';
import { MapPin, Plus, Pencil, Trash2, Users } from 'lucide-react';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import {
  getBusStops,
  createBusStop,
  updateBusStop,
  deleteBusStop,
} from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage } from '../../utils/validators';

const EMPTY_STOP = {
  name: '',
  sequence: 1,
  pickupTime: '',
  landmark: '',
};

const BusStopsPage = () => {
  const [stops, setStops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStop, setEditingStop] = useState(null);
  const [form, setForm] = useState(EMPTY_STOP);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();

  const loadStops = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getBusStops();
      setStops(res.data || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load bus stops.'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadStops();
  }, [loadStops]);

  const openAddModal = () => {
    setEditingStop(null);
    setForm({ ...EMPTY_STOP, sequence: stops.length + 1 });
    setModalOpen(true);
  };

  const openEditModal = (stop) => {
    setEditingStop(stop);
    setForm({
      name: stop.name || '',
      sequence: stop.sequence ?? 1,
      pickupTime: stop.pickupTime || '',
      landmark: stop.landmark || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      sequence: Number(form.sequence),
      pickupTime: form.pickupTime.trim(),
      landmark: form.landmark.trim(),
    };

    setSaving(true);
    try {
      const res = editingStop
        ? await updateBusStop(editingStop._id, payload)
        : await createBusStop(payload);
      toast.success(res.message);
      setModalOpen(false);
      loadStops();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to save bus stop.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteBusStop(deleteTarget._id);
      toast.success(res.message);
      setDeleteTarget(null);
      loadStops();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Cannot delete bus stop.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h2>Bus Stop Management — E46</h2>
          <p>Manage boarding stops, pickup times, and landmarks</p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-primary" onClick={openAddModal}>
            <Plus size={16} /> Add Bus Stop
          </button>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <LoadingSpinner label="Loading Bus E46 stops..." />
        ) : stops.length === 0 ? (
          <EmptyState
            icon={MapPin}
            title="No bus stops configured"
            description="Add the boarding stops used by Bus E46."
          />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Seq</th>
                  <th>Stop Name</th>
                  <th>Students</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {stops.map((stop) => (
                  <tr key={stop._id}>
                    <td>{stop.sequence}</td>
                    <td>
                      <div className="cell-primary">{stop.name}</div>
                      <div className="cell-secondary">
                        {[stop.pickupTime && `Pickup: ${stop.pickupTime}`, stop.landmark]
                          .filter(Boolean)
                          .join(' • ') || 'Bus E46 stop'}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontWeight: 600 }}>
                        <Users size={14} color="#6d28d9" /> {stop.assignedStudentCount}
                      </div>
                      <div className="cell-secondary">{stop.todayPresentCount} present today</div>
                    </td>
                    <td>
                      <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={() => openEditModal(stop)}
                        >
                          <Pencil size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title="Delete stop"
                          onClick={() => setDeleteTarget(stop)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingStop ? `Edit Stop — ${editingStop.name}` : 'Add Bus Stop'}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="stop-form" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Bus Stop'}
            </button>
          </>
        }
      >
        <form id="stop-form" onSubmit={handleSave} className="form-grid">
          <div className="form-group">
            <label className="form-label">
              Stop Name <span className="form-required">*</span>
            </label>
            <input
              type="text"
              className="form-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">
              Stop Sequence <span className="form-required">*</span>
            </label>
            <input
              type="number"
              min="1"
              step="1"
              className="form-input"
              value={form.sequence}
              onChange={(e) => setForm({ ...form, sequence: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Pickup Time</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. 07:45 AM"
              value={form.pickupTime}
              onChange={(e) => setForm({ ...form, pickupTime: e.target.value })}
            />
          </div>
          <div className="form-group full">
            <label className="form-label">Landmark / Notes</label>
            <input
              type="text"
              className="form-input"
              placeholder="Optional landmark description"
              value={form.landmark}
              onChange={(e) => setForm({ ...form, landmark: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Bus Stop"
        message={`Delete "${deleteTarget?.name}"? Stops that have assigned students cannot be deleted until students are reassigned.`}
        confirmText="Delete Stop"
        confirmVariant="danger"
        loading={deleting}
      />
    </div>
  );
};

export default BusStopsPage;
