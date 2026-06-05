import axios from 'axios';

// Use environment variable for API URL, fallback to relative path for development
const API_URL = process.env.REACT_APP_API_URL || '';

const API = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
});

// Add token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const login = (email, password) => API.post('/auth/login', { email, password });
export const register = (data) => API.post('/auth/register', data);

// QR Codes
export const getQRCodes = () => API.get('/qrcodes');
export const getQRCode = (id) => API.get(`/qrcodes/${id}`);
export const createQRCode = (data) => API.post('/qrcodes', data);
export const updateQRCode = (id, data) => API.put(`/qrcodes/${id}`, data);
export const deleteQRCode = (id) => API.delete(`/qrcodes/${id}`);
export const toggleQRCode = (id) => API.patch(`/qrcodes/${id}/toggle`);
export const getQRScans = (id) => API.get(`/qrcodes/${id}/scans`);

// Users
export const getUsers = () => API.get('/users');
export const updateUser = (id, data) => API.put(`/users/${id}`, data);
export const deleteUser = (id) => API.delete(`/users/${id}`);

// Stats
export const getStats = () => API.get('/stats');

export default API;
