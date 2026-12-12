import axios from 'axios';

// The API lives on the same domain under /api (Netlify Functions in production,
// Vite proxy to localhost:3000 during local development).
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  timeout: 20000,
});

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) config.headers['Authorization'] = `Bearer ${token}`;
  return config;
}, (error) => Promise.reject(error));

// If the admin session expired, send them back to the login page
api.interceptors.response.use((res) => res, (error) => {
  const status = error.response?.status;
  const url = error.config?.url || '';
  if (status === 401 && localStorage.getItem('adminToken') && !url.includes('/api/auth/login')) {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    if (window.location.pathname.startsWith('/admin')) window.location.href = '/admin/login?expired=1';
  }
  return Promise.reject(error);
});

export default api;
