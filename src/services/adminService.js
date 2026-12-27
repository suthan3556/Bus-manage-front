import { adminApi } from './api';

// Dashboard & Profile
export const getAdminDashboard = async (date) => {
  const res = await adminApi.get('/admin/dashboard', { params: date ? { date } : {} });
  return res.data.data;
};

export const updateAdminProfile = async (payload) => {
  const res = await adminApi.put('/admin/profile', payload);
  return res.data;
};

// Students
export const getStudents = async (params = {}) => {
  const res = await adminApi.get('/students', { params });
  return res.data;
};

export const getStudentById = async (id) => {
  const res = await adminApi.get(`/students/${id}`);
  return res.data.data;
};

export const createStudent = async (payload) => {
  const res = await adminApi.post('/students', payload);
  return res.data;
};

export const updateStudent = async (id, payload) => {
  const res = await adminApi.put(`/students/${id}`, payload);
  return res.data;
};

export const resetStudentPassword = async (id, newPassword) => {
  const res = await adminApi.put(`/students/${id}/reset-password`, { newPassword });
  return res.data;
};

export const toggleStudentStatus = async (id, isActive) => {
  const res = await adminApi.patch(`/students/${id}/status`, { isActive });
  return res.data;
};

export const deleteStudent = async (id) => {
  const res = await adminApi.delete(`/students/${id}`);
  return res.data;
};

// Bus Stops
export const getBusStops = async () => {
  const res = await adminApi.get('/bus-stops');
  return res.data;
};

export const createBusStop = async (payload) => {
  const res = await adminApi.post('/bus-stops', payload);
  return res.data;
};

export const updateBusStop = async (id, payload) => {
  const res = await adminApi.put(`/bus-stops/${id}`, payload);
  return res.data;
};

export const deleteBusStop = async (id) => {
  const res = await adminApi.delete(`/bus-stops/${id}`);
  return res.data;
};

// Attendance Monitoring
export const monitorAttendance = async (params = {}) => {
  const res = await adminApi.get('/attendance/admin/monitor', { params });
  return res.data.data;
};

export const getDateWiseSummary = async () => {
  const res = await adminApi.get('/attendance/admin/date-summary');
  return res.data.data;
};

// Requests
export const getAllRequests = async (params = {}) => {
  const res = await adminApi.get('/requests/admin/all', { params });
  return res.data;
};

export const reviewRequest = async (id, payload) => {
  const res = await adminApi.patch(`/requests/admin/${id}/review`, payload);
  return res.data;
};

// Settings & Bus Details
export const getSettings = async () => {
  const res = await adminApi.get('/settings');
  return res.data.data;
};

export const updateBusDetails = async (payload) => {
  const res = await adminApi.put('/settings/bus', payload);
  return res.data;
};

export const updateSystemSettings = async (payload) => {
  const res = await adminApi.put('/settings/system', payload);
  return res.data;
};

// Reports & Exports
export const getReports = async (params = {}) => {
  const res = await adminApi.get('/admin/reports', { params });
  return res.data.data;
};

export const downloadAttendanceCsv = async (params = {}) => {
  const res = await adminApi.get('/admin/export/attendance-csv', {
    params,
    responseType: 'blob',
  });
  return res;
};

export const downloadStudentsCsv = async () => {
  const res = await adminApi.get('/admin/export/students-csv', { responseType: 'blob' });
  return res;
};

export const downloadJsonBackup = async () => {
  const res = await adminApi.get('/admin/export/json-backup', { responseType: 'blob' });
  return res;
};
