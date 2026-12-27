import { useEffect, useState, useCallback } from 'react';
import {
  MapPin,
  Edit2,
  Plus,
  LocateFixed,
  Users,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import api, { extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../utils/formatters';

const EMPTY_STOP = {
  stopName: '',
  stopSequence: '',
  latitude: '',
  longitude: '',
  allowedRadius: 150,
  landmark: '',
  estimatedTime: '',
};

export default function AdminBusStopsPage() {
  const { showToast } = useToast();
  const [stops, setStops] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingStop, setEditingStop] = useState(null);
  const [form, setForm] = useState(EMPTY_STOP);
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);

  const loadStops = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/bus-stops');
      setStops(data.stops || []);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load bus stops.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadStops();
  }, [loadStops]);

  const openEdit = (stop) => {
    setEditingStop(stop);
    setForm({
      stopName: stop.stopName || '',
      stopSequence: stop.stopSequence ?? '',
      latitude: stop.latitude !== null && stop.latitude !== undefined ? String(stop.latitude) : '',
      longitude:
        stop.longitude !== null && stop.longitude !== undefined ? String(stop.longitude) : '',
      allowedRadius: stop.allowedRadius ?? 150,
      landmark: stop.landmark || '',
      estimatedTime: stop.estimatedTime || '',
    });
    setModalOpen(true);
  };

  const openCreate = () => {
    setEditingStop(null);
    setForm({
      ...EMPTY_STOP,
      stopSequence: stops.length + 1,
    });
    setModalOpen(true);
  };

  const captureCurrentDeviceLocation = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported in this browser.', 'error');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({
          ...prev,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        }));
        showToast(
          `Captured current GPS location (±${Math.round(pos.coords.accuracy)}m). Verify before saving.`,
          'info'
        );
        setLocating(false);
      },
      (err) => {
        showToast(err.message || 'Unable to access GPS location.', 'error');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        stopName: form.stopName.trim(),
        stopSequence: Number(form.stopSequence),
        latitude: form.latitude.trim() === '' ? null : Number(form.latitude),
        longitude: form.longitude.trim() === '' ? null : Number(form.longitude),
        allowedRadius: Number(form.allowedRadius),
        landmark: form.landmark.trim(),
        estimatedTime: form.estimatedTime.trim(),
      };

      if (editingStop) {
        const { data } = await api.put(`/admin/bus-stops/${editingStop._id}`, payload);
        showToast(data.message, 'success');
      } else {
        const { data } = await api.post('/admin/bus-stops', payload);
        showToast(data.message, 'success');
      }
      setModalOpen(false);
      loadStops();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to save bus stop.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const configuredCount = stops.filter((s) => s.isCoordinatesConfigured).length;

  return (
    <AdminLayout
      title="Bus Stop Management"
      subtitle="Configure verified GPS coordinates and geofence radius for VCET Bus E46 stops"
    >
      <div className="alert alert-info mb-5">
        <MapPin size={19} style={{ flexShrink: 0, marginTop: 1 }} />
        <div>
          <strong>Important GPS Policy:</strong> No GPS coordinates are pre-invented. Enter the
          verified latitude, longitude, and allowed radius (in meters) for each of the five E46
          stops so students can mark location-verified attendance.
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">
              Bus E46 Route Stops ({configuredCount} / {stops.length} Configured)
            </div>
            <div className="card-subtitle">
              Ordered from starting stop to VCET College campus
            </div>
          </div>
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} />
            Add Stop
          </button>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 50 }}>
            <div className="spinner" />
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Seq</th>
                  <th>Stop Name</th>
                  <th>Latitude</th>
                  <th>Longitude</th>
                  <th>Allowed Radius</th>
                  <th>GPS Status</th>
                  <th>Students</th>
                  <th>Today Present</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {stops.map((stop) => (
                  <tr key={stop._id}>
                    <td>
                      <span className="stop-seq">{stop.stopSequence}</span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{stop.stopName}</div>
                      {stop.landmark && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {stop.landmark}
                        </div>
                      )}
                      {stop.estimatedTime && (
                        <div style={{ fontSize: '0.73rem', color: 'var(--primary)' }}>
                          Est: {stop.estimatedTime}
                        </div>
                      )}
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.84rem' }}>
                      {stop.latitude !== null ? Number(stop.latitude).toFixed(6) : '—'}
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.84rem' }}>
                      {stop.longitude !== null ? Number(stop.longitude).toFixed(6) : '—'}
                    </td>
                    <td>
                      <span className="badge badge-purple">{stop.allowedRadius} m</span>
                    </td>
                    <td>
                      <StatusBadge
                        status={stop.isCoordinatesConfigured ? 'Configured' : 'Not Configured'}
                      />
                      {stop.verifiedAt && (
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 3 }}>
                          {formatDateTime(stop.verifiedAt)}
                        </div>
                      )}
                    </td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 600 }}>
                        <Users size={14} color="#6d28d9" />
                        {stop.assignedStudentCount ?? 0}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-success">{stop.presentTodayCount ?? 0}</span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-soft-purple btn-sm"
                        onClick={() => openEdit(stop)}
                      >
                        <Edit2 size={14} />
                        Configure
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Summary cards for visual clarity */}
      <div className="grid-2 mt-5">
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div className="stat-icon icon-green">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div style={{ fontWeight: 700 }}>{configuredCount} Stops Ready for Geofencing</div>
            <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>
              Verified coordinates are used by the backend Haversine check.
            </div>
          </div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div className="stat-icon icon-orange">
            <AlertTriangle size={22} />
          </div>
          <div>
            <div style={{ fontWeight: 700 }}>
              {Math.max(0, stops.length - configuredCount)} Stops Pending GPS Setup
            </div>
            <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>
              Click &ldquo;Configure&rdquo; on any stop to set verified latitude &amp; longitude.
            </div>
          </div>
        </div>
      </div>

      {/* Configure / Create Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingStop ? `Configure Stop · ${editingStop.stopName}` : 'Add New Bus Stop'}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="stop-form" className="btn btn-primary" disabled={saving}>
              {saving ? <span className="spinner sm white" /> : 'Save Bus Stop'}
            </button>
          </>
        }
      >
        <form id="stop-form" onSubmit={handleSave} className="form-grid">
          <div className="form-group">
            <label className="form-label">Stop Name *</label>
            <input
              type="text"
              className="form-input"
              required
              value={form.stopName}
              onChange={(e) => setForm({ ...form, stopName: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Stop Sequence *</label>
            <input
              type="number"
              className="form-input"
              required
              min={1}
              max={100}
              value={form.stopSequence}
              onChange={(e) => setForm({ ...form, stopSequence: e.target.value })}
            />
          </div>

          <div className="form-group full">
            <button
              type="button"
              className="btn btn-soft-purple"
              onClick={captureCurrentDeviceLocation}
              disabled={locating}
              style={{ width: '100%' }}
            >
              <LocateFixed size={16} />
              {locating
                ? 'Reading Device GPS...'
                : 'Use My Current Device Location (Only if at the Bus Stop)'}
            </button>
          </div>

          <div className="form-group">
            <label className="form-label">Latitude (-90 to 90)</label>
            <input
              type="number"
              step="any"
              className="form-input"
              placeholder="e.g. enter verified latitude"
              value={form.latitude}
              onChange={(e) => setForm({ ...form, latitude: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Longitude (-180 to 180)</label>
            <input
              type="number"
              step="any"
              className="form-input"
              placeholder="e.g. enter verified longitude"
              value={form.longitude}
              onChange={(e) => setForm({ ...form, longitude: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Allowed GPS Radius (meters) *</label>
            <input
              type="number"
              className="form-input"
              required
              min={10}
              max={5000}
              value={form.allowedRadius}
              onChange={(e) => setForm({ ...form, allowedRadius: e.target.value })}
            />
            <span className="form-help">Recommended: 50m – 300m depending on stop size.</span>
          </div>
          <div className="form-group">
            <label className="form-label">Estimated Pickup Time</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. 07:35 AM"
              value={form.estimatedTime}
              onChange={(e) => setForm({ ...form, estimatedTime: e.target.value })}
            />
          </div>

          <div className="form-group full">
            <label className="form-label">Landmark / Notes</label>
            <input
              type="text"
              className="form-input"
              placeholder="Optional stop landmark description"
              value={form.landmark}
              onChange={(e) => setForm({ ...form, landmark: e.target.value })}
            />
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}
