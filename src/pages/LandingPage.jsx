import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  GraduationCap,
  MapPin,
  ArrowRight,
  BusFront,
  CheckCircle2,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

const DEFAULT_STOPS = [
  'PARAPALAYAM',
  'ELLAKADAI',
  'MANKARADU',
  'MODAKURICHI',
  '46-PUDUR',
  'AANAKALPALAYAM',
  'ERODE COLONY',
];

const LandingPage = () => {
  return (
    <div className="landing-page">
      <header className="landing-nav">
        <BrandLogo light />
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '7px 14px',
            borderRadius: 999,
            background: 'rgba(124, 58, 237, 0.3)',
            border: '1px solid rgba(196, 181, 253, 0.35)',
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          <BusFront size={16} /> Bus Number: E46
        </div>
      </header>

      <main className="landing-main">
        <div style={{ maxWidth: 740 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 12px',
              borderRadius: 999,
              background: 'rgba(255, 255, 255, 0.1)',
              color: '#ddd6fe',
              fontSize: 12.5,
              fontWeight: 600,
              marginBottom: 18,
            }}
          >
            <BusFront size={14} /> College Transport Attendance
          </div>
          <h1
            style={{
              margin: '0 0 14px',
              fontSize: 'clamp(30px, 5vw, 48px)',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1.12,
            }}
          >
            VCET College Bus Attendance System
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: 16.5,
              color: '#d8ccef',
              maxWidth: 640,
              lineHeight: 1.65,
            }}
          >
            Secure, role-based attendance management for VCET Bus <strong style={{ color: '#fff' }}>E46</strong>.
            Students mark daily attendance at their assigned stop, while administrators monitor
            attendance, bus stops, and requests in one place.
          </p>

          <div className="route-pills">
            {DEFAULT_STOPS.map((stop, idx) => (
              <React.Fragment key={stop}>
                <span className="route-pill">
                  <MapPin size={13} color="#c4b5fd" />
                  {stop}
                </span>
                {idx < DEFAULT_STOPS.length - 1 ? (
                  <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: 13 }}>→</span>
                ) : null}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="landing-grid">
          <div className="portal-card">
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: 15,
                background: 'linear-gradient(135deg, #2e1654, #6d28d9)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 18,
              }}
            >
              <ShieldCheck size={28} />
            </div>
            <h2 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 800 }}>Admin Portal</h2>
            <p style={{ margin: '0 0 18px', color: '#5a4b75', fontSize: 14.5, lineHeight: 1.6 }}>
              Manage E46 students and bus stops, monitor daily attendance, approve requests, and export
              reports.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24, fontSize: 13.5, color: '#3b2c59' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={15} color="#16a34a" /> Students & Bus Stop Management
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={15} color="#16a34a" /> Live Dashboard, Monitoring & CSV Reports
              </span>
            </div>
            <Link to="/admin/login" className="btn btn-primary btn-lg" style={{ marginTop: 'auto' }}>
              Admin Login <ArrowRight size={17} />
            </Link>
          </div>

          <div className="portal-card">
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: 15,
                background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 18,
              }}
            >
              <GraduationCap size={28} />
            </div>
            <h2 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 800 }}>Student Portal</h2>
            <p style={{ margin: '0 0 18px', color: '#5a4b75', fontSize: 14.5, lineHeight: 1.6 }}>
              Log in with your register number to view your assigned E46 bus stop, mark attendance every
              day, track history, and submit requests.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24, fontSize: 13.5, color: '#3b2c59' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={15} color="#16a34a" /> Daily Self Attendance
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={15} color="#16a34a" /> Personal History & Bus Stop Requests
              </span>
            </div>
            <Link to="/student/login" className="btn btn-primary btn-lg" style={{ marginTop: 'auto' }}>
              Student Login <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LandingPage;
