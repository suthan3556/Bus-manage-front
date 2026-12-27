import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BusFront, MapPin, Users, Phone, Clock, Settings } from 'lucide-react';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getSettings } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage } from '../../utils/validators';

const BusDetailsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    getSettings()
      .then(setData)
      .catch((err) => toast.error(getApiErrorMessage(err, 'Failed to load bus details.')))
      .finally(() => setLoading(false));
  }, [toast]);

  if (loading) return <LoadingSpinner label="Loading Bus E46 details..." />;

  const bus = data?.bus || {};
  const stops = data?.busStops || [];
  const assignedCount = data?.assignedCount || 0;
  const capacity = bus.capacity || 60;
  const occupancyPct = capacity > 0 ? Math.min(Math.round((assignedCount / capacity) * 100), 100) : 0;

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h2>Bus Details — {bus.busNumber || 'E46'}</h2>
          <p>{bus.routeName || 'PARAPALAYAM - ELLAKADAI - MANKARADU - MODAKURICHI - 46-PUDUR - AANAKALPALAYAM - ERODE COLONY'}</p>
        </div>
        <div className="header-actions">
          <Link to="/admin/settings" className="btn btn-primary">
            <Settings size={15} /> Edit Bus &amp; Driver
          </Link>
        </div>
      </div>

      <div className="stats-grid-3">
        <StatCard
          label="Bus Number"
          value={bus.busNumber || 'E46'}
          helper={bus.registrationNumber || 'Registration not set'}
          icon={BusFront}
          tone="purple"
        />
        <StatCard
          label="Capacity Utilization"
          value={`${assignedCount} / ${capacity}`}
          helper={`${occupancyPct}% seats assigned`}
          icon={Users}
          tone={occupancyPct >= 95 ? 'red' : 'green'}
        />
        <StatCard
          label="Total Stops"
          value={stops.length}
          helper="Stops on this route"
          icon={MapPin}
          tone="orange"
        />
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Vehicle &amp; Driver Information</h3>
            <StatusBadge status={bus.status || 'Active'} />
          </div>
          <div className="card-body detail-grid">
            <div className="detail-item">
              <div className="detail-label">College</div>
              <div className="detail-value">{bus.collegeName || 'VCET College'}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Registration No.</div>
              <div className="detail-value">{bus.registrationNumber || 'Not configured'}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Departure Time</div>
              <div className="detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Clock size={14} color="#6d28d9" /> {bus.departureTime || '07:30 AM'}
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Return Time</div>
              <div className="detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Clock size={14} color="#6d28d9" /> {bus.returnTime || '04:45 PM'}
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Driver Name</div>
              <div className="detail-value">{bus.driverName || 'Not configured'}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Driver Phone</div>
              <div className="detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Phone size={14} color="#6d28d9" /> {bus.driverPhone || 'Not configured'}
              </div>
            </div>
            <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
              <div className="detail-label">Driver License</div>
              <div className="detail-value">{bus.driverLicense || 'Not configured'}</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Route Timeline</h3>
            <Link to="/admin/bus-stops" className="btn btn-sm btn-secondary">
              Manage Stops
            </Link>
          </div>
          <div className="card-body">
            <div className="route-timeline">
              {stops.map((stop) => {
                return (
                  <div className="route-stop-node" key={stop._id}>
                    <div className="route-stop-line-wrap">
                      <div className="route-stop-dot active">
                        {stop.sequence}
                      </div>
                      <div className="route-stop-stem" />
                    </div>
                    <div style={{ flex: 1, paddingTop: 2 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: 14.5 }}>{stop.name}</strong>
                      </div>
                      {stop.pickupTime ? (
                        <div className="cell-secondary" style={{ marginTop: 3 }}>Pickup: {stop.pickupTime}</div>
                      ) : null}
                      {stop.landmark ? <div className="cell-secondary">{stop.landmark}</div> : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusDetailsPage;
