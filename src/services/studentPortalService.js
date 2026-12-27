import { studentApi } from './api';

export const getStudentDashboard = async () => {
  const res = await studentApi.get('/portal/dashboard');
  return res.data.data;
};

export const getStudentProfile = async () => {
  const res = await studentApi.get('/portal/profile');
  return res.data.data;
};

export const getStudentBusDetails = async () => {
  const res = await studentApi.get('/portal/bus-details');
  return res.data.data;
};

export const getAvailableStops = async () => {
  const res = await studentApi.get('/portal/stops');
  return res.data.data;
};

export const markMyAttendance = async () => {
  const res = await studentApi.post('/attendance/mark', {});
  return res.data;
};

export const getMyAttendanceHistory = async (month) => {
  const res = await studentApi.get('/attendance/my-history', {
    params: month ? { month } : {},
  });
  return res.data.data;
};

export const submitStudentRequest = async (payload) => {
  const res = await studentApi.post('/requests', payload);
  return res.data;
};

export const getMyRequests = async () => {
  const res = await studentApi.get('/requests/my');
  return res.data.data;
};
