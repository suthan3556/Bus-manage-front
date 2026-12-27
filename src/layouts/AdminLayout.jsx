import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ClipboardCheck,
  MapPin,
  MessageSquareQuote,
  FileBarChart2,
  BusFront,
  Settings,
  UserCircle,
  LogOut,
  Menu,
  X,
  CalendarDays,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { formatDate, getInitials, getTodayInputDate } from '../utils/formatters';

const ROUTE_TITLES = {
  '/admin/dashboard': { title: 'Admin Dashboard', subtitle: 'Real-time overview for VCET Bus E46' },
  '/admin/students': { title: 'Students Management', subtitle: 'Manage E46 student accounts and assigned stops' },
  '/admin/attendance': { title: 'Attendance Monitoring', subtitle: 'Daily, date-wise and stop-wise student attendance' },
  '/admin/bus-stops': { title: 'Bus Stop Management', subtitle: 'Manage boarding stops and pickup details' },
  '/admin/requests': { title: 'Request Management', subtitle: 'Review student stop-change, join, and leave requests' },
  '/admin/reports': { title: 'Reports & Exports', subtitle: 'Attendance analytics, printable reports, and CSV exports' },
  '/admin/bus-details': { title: 'Bus Details', subtitle: 'VCET Bus E46 route, driver and capacity overview' },
  '/admin/settings': { title: 'System Settings', subtitle: 'Configure bus, notifications and backups' },
  '/admin/profile': { title: 'Admin Profile', subtitle: 'Manage your administrator details and password' },
};

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { admin, signOutAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const meta = ROUTE_TITLES[location.pathname] || {
    title: 'Admin Portal',
    subtitle: 'VCET College Bus Attendance System',
  };

  const handleLogout = () => {
    signOutAdmin();
    navigate('/admin/login', { replace: true });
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
          <span className="sidebar-bus-pill-label">Active Route</span>
          <span className="sidebar-bus-pill-num">BUS E46</span>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Overview</div>
          <NavLink to="/admin/dashboard" className="nav-link" onClick={closeSidebar}>
            <LayoutDashboard size={18} /> Dashboard
          </NavLink>
          <NavLink to="/admin/attendance" className="nav-link" onClick={closeSidebar}>
            <ClipboardCheck size={18} /> Attendance Monitoring
          </NavLink>

          <div className="sidebar-section-label">Management</div>
          <NavLink to="/admin/students" className="nav-link" onClick={closeSidebar}>
            <Users size={18} /> Students Management
          </NavLink>
          <NavLink to="/admin/bus-stops" className="nav-link" onClick={closeSidebar}>
            <MapPin size={18} /> Bus Stop Management
          </NavLink>
          <NavLink to="/admin/requests" className="nav-link" onClick={closeSidebar}>
            <MessageSquareQuote size={18} /> Request Management
          </NavLink>

          <div className="sidebar-section-label">Operations</div>
          <NavLink to="/admin/bus-details" className="nav-link" onClick={closeSidebar}>
            <BusFront size={18} /> Bus Details
          </NavLink>
          <NavLink to="/admin/reports" className="nav-link" onClick={closeSidebar}>
            <FileBarChart2 size={18} /> Reports
          </NavLink>
          <NavLink to="/admin/settings" className="nav-link" onClick={closeSidebar}>
            <Settings size={18} /> Settings
          </NavLink>
          <NavLink to="/admin/profile" className="nav-link" onClick={closeSidebar}>
            <UserCircle size={18} /> Admin Profile
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">{getInitials(admin?.name || 'AD')}</div>
            <div className="sidebar-user-meta">
              <div className="sidebar-user-name">{admin?.name || 'Administrator'}</div>
              <div className="sidebar-user-role">{admin?.email || 'Admin'}</div>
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
              <BusFront size={14} /> E46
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

export default AdminLayout;
