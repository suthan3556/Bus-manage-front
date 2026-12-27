import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import { AdminProtectedRoute, StudentProtectedRoute } from './components/ProtectedRoute';

// Admin
import AdminLayout from './layouts/AdminLayout';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import StudentsPage from './pages/admin/StudentsPage';
import AttendanceMonitorPage from './pages/admin/AttendanceMonitorPage';
import BusStopsPage from './pages/admin/BusStopsPage';
import RequestsPage from './pages/admin/RequestsPage';
import ReportsPage from './pages/admin/ReportsPage';
import BusDetailsPage from './pages/admin/BusDetailsPage';
import SettingsPage from './pages/admin/SettingsPage';
import AdminProfilePage from './pages/admin/AdminProfilePage';

// Student
import StudentLayout from './layouts/StudentLayout';
import StudentLoginPage from './pages/student/StudentLoginPage';
import StudentDashboardPage from './pages/student/StudentDashboardPage';
import MarkAttendancePage from './pages/student/MarkAttendancePage';
import AttendanceHistoryPage from './pages/student/AttendanceHistoryPage';
import StudentRequestsPage from './pages/student/StudentRequestsPage';
import StudentProfilePage from './pages/student/StudentProfilePage';

const App = () => {
  return (
    <Routes>
      {/* Public Role Selection */}
      <Route path="/" element={<LandingPage />} />

      {/* Admin Portal Routes */}
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route element={<AdminProtectedRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="students" element={<StudentsPage />} />
          <Route path="attendance" element={<AttendanceMonitorPage />} />
          <Route path="bus-stops" element={<BusStopsPage />} />
          <Route path="requests" element={<RequestsPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="bus-details" element={<BusDetailsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="profile" element={<AdminProfilePage />} />
        </Route>
      </Route>

      {/* Student Portal Routes */}
      <Route path="/student/login" element={<StudentLoginPage />} />
      <Route element={<StudentProtectedRoute />}>
        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<Navigate to="/student/dashboard" replace />} />
          <Route path="dashboard" element={<StudentDashboardPage />} />
          <Route path="attendance" element={<MarkAttendancePage />} />
          <Route path="history" element={<AttendanceHistoryPage />} />
          <Route path="requests" element={<StudentRequestsPage />} />
          <Route path="profile" element={<StudentProfilePage />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
