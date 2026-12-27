import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ADMIN_TOKEN_KEY, STUDENT_TOKEN_KEY } from '../services/api';
import {
  loginAdmin,
  loginStudent,
  fetchAdminMe,
  fetchStudentMe,
} from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [student, setStudent] = useState(null);
  const [adminLoading, setAdminLoading] = useState(true);
  const [studentLoading, setStudentLoading] = useState(true);

  const hydrateAdmin = useCallback(async () => {
    const token = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (!token) {
      setAdmin(null);
      setAdminLoading(false);
      return;
    }
    try {
      const res = await fetchAdminMe();
      if (res.role === 'admin') {
        setAdmin(res.user);
      } else {
        localStorage.removeItem(ADMIN_TOKEN_KEY);
        setAdmin(null);
      }
    } catch {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      setAdmin(null);
    } finally {
      setAdminLoading(false);
    }
  }, []);

  const hydrateStudent = useCallback(async () => {
    const token = localStorage.getItem(STUDENT_TOKEN_KEY);
    if (!token) {
      setStudent(null);
      setStudentLoading(false);
      return;
    }
    try {
      const res = await fetchStudentMe();
      if (res.role === 'student') {
        setStudent(res.user);
      } else {
        localStorage.removeItem(STUDENT_TOKEN_KEY);
        setStudent(null);
      }
    } catch {
      localStorage.removeItem(STUDENT_TOKEN_KEY);
      setStudent(null);
    } finally {
      setStudentLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrateAdmin();
    hydrateStudent();
  }, [hydrateAdmin, hydrateStudent]);

  const signInAdmin = async (email, password) => {
    const data = await loginAdmin(email, password);
    localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
    setAdmin(data.user);
    return data.user;
  };

  const signOutAdmin = () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setAdmin(null);
  };

  const signInStudent = async (registerNumber, password) => {
    const data = await loginStudent(registerNumber, password);
    localStorage.setItem(STUDENT_TOKEN_KEY, data.token);
    setStudent(data.user);
    return data.user;
  };

  const signOutStudent = () => {
    localStorage.removeItem(STUDENT_TOKEN_KEY);
    setStudent(null);
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        student,
        adminLoading,
        studentLoading,
        setAdmin,
        setStudent,
        signInAdmin,
        signOutAdmin,
        signInStudent,
        signOutStudent,
        refreshAdmin: hydrateAdmin,
        refreshStudent: hydrateStudent,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
