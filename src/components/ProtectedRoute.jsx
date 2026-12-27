import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

export const AdminProtectedRoute = () => {
  const { admin, adminLoading } = useAuth();
  if (adminLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <LoadingSpinner label="Verifying administrator session..." />
      </div>
    );
  }
  return admin ? <Outlet /> : <Navigate to="/admin/login" replace />;
};

export const StudentProtectedRoute = () => {
  const { student, studentLoading } = useAuth();
  if (studentLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <LoadingSpinner label="Verifying student session..." />
      </div>
    );
  }
  return student ? <Outlet /> : <Navigate to="/student/login" replace />;
};
