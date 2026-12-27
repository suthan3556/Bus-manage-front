import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPinCheckInside,
  History,
  MessageSquarePlus,
  UserCircle,
  LogOut,
  Menu,
  X,
  BusFront,
  CalendarDays,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { formatDate, getInitials, getTodayInputDate } from '../utils/formatters';

const ROUTE_TITLES = {
  '/student/dashboard': { title: 'Student Dashboard', subtitle: 'Your daily E46 bus status and quick actions' },
  '/student/attendance': { title: 'Mark My Attendance', subtitle: 'Submit attendance for your assigned stop' },
  '/student/history': { title: 'Attendance History', subtitle: 'Your personal recorded bus attendance log' },
  '/student/requests': { title: 'My Requests', subtitle: 'Submit and track bus stop or membership requests' },
  '/student/profile': { title: 'My Profile & Bus Details', subtitle: 'Personal info, assigned E46 stop and password' },
};

const StudentLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { student, signOutStudent } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const meta = ROUTE_TITLES[location.pathname] || {
    title: 'Student Portal',
    subtitle: 'VCET College Bus Attendance System',
  };

  const handleLogout = () => {
    signOutStudent();
    navigate('/student/login', { replace: true });
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="app-shell">
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={closeSidebar}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <BrandLogo light compact />
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={closeSidebar}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-bus-pill">
          <span className="sidebar-bus-pill-label">Assigned Bus</span>
          <span className="sidebar-bus-pill-num">{student?.busNumber || 'E46'}</span>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Student Portal</div>
          <NavLink to="/student/dashboard" className="nav-link" onClick={closeSidebar}>
            <LayoutDashboard size={18} /> Dashboard
          </NavLink>
          <NavLink to="/student/attendance" className="nav-link" onClick={closeSidebar}>
            <MapPinCheckInside size={18} /> Mark My Attendance
          </NavLink>
          <NavLink to="/student/history" className="nav-link" onClick={closeSidebar}>
            <History size={18} /> Attendance History
          </NavLink>
          <NavLink to="/student/requests" className="nav-link" onClick={closeSidebar}>
            <MessageSquarePlus size={18} /> Submit Request
          </NavLink>
          <NavLink to="/student/profile" className="nav-link" onClick={closeSidebar}>
            <UserCircle size={18} /> My Profile & Bus
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">{getInitials(student?.name || 'ST')}</div>
            <div className="sidebar-user-meta">
              <div className="sidebar-user-name">{student?.name || 'Student'}</div>
              <div className="sidebar-user-role">{student?.registerNumber || ''}</div>
            </div>
          </div>
          <button type="button" className="logout-btn" onClick={handleLogout}>
            <LogOut size={16} /> Log Out
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 className="topbar-title">{meta.title}</h1>
              <p className="topbar-subtitle">{meta.subtitle}</p>
            </div>
          </div>
          <div className="topbar-right">
            <span className="topbar-chip hide-mobile">
              <CalendarDays size={14} /> {formatDate(getTodayInputDate())}
            </span>
            <span className="topbar-chip">
              <BusFront size={14} /> {student?.busNumber || 'E46'}
            </span>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default StudentLayout;
