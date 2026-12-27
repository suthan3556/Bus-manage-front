import { publicApi, adminApi, studentApi } from './api';

export const loginAdmin = async (email, password) => {
  const res = await publicApi.post('/auth/admin/login', { email, password });
  return res.data;
};

export const loginStudent = async (registerNumber, password) => {
  const res = await publicApi.post('/auth/student/login', { registerNumber, password });
  return res.data;
};

export const fetchAdminMe = async () => {
  const res = await adminApi.get('/auth/me');
  return res.data;
};

export const fetchStudentMe = async () => {
  const res = await studentApi.get('/auth/me');
  return res.data;
};

export const changeAdminPassword = async (currentPassword, newPassword) => {
  const res = await adminApi.put('/auth/change-password', { currentPassword, newPassword });
  return res.data;
};

export const changeStudentPassword = async (currentPassword, newPassword) => {
  const res = await studentApi.put('/auth/change-password', { currentPassword, newPassword });
  return res.data;
};
