import axios from 'axios';

export const ADMIN_TOKEN_KEY = 'vcet_admin_token';
export const STUDENT_TOKEN_KEY = 'vcet_student_token';

const createClient = (tokenKey) => {
  const instance = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
    timeout: 20000,
    headers: { 'Content-Type': 'application/json' },
  });

  instance.interceptors.request.use((config) => {
    const token = localStorage.getItem(tokenKey);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  return instance;
};

export const publicApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

export const adminApi = createClient(ADMIN_TOKEN_KEY);
export const studentApi = createClient(STUDENT_TOKEN_KEY);
