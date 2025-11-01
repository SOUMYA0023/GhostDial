/**
 * API Client - Axios Configuration
 * Created by: Soumya Suman Kar
 */

import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Create axios instance
export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('token');
      if (typeof window !== 'undefined') {
        window.location.href = '/auth/login';
      }
    }
    return Promise.reject(error);
  }
);

// API methods
export const api = {
  // Auth
  auth: {
    register: (data: any) => apiClient.post('/auth/register', data),
    login: (data: any) => apiClient.post('/auth/login', data),
    logout: () => apiClient.post('/auth/logout'),
    getProfile: () => apiClient.get('/auth/profile'),
    updateProfile: (data: any) => apiClient.patch('/auth/profile', data),
    changePassword: (data: any) => apiClient.post('/auth/change-password', data),
  },

  // Vehicles
  vehicles: {
    getAll: () => apiClient.get('/vehicles'),
    getById: (id: string) => apiClient.get(`/vehicles/${id}`),
    register: (data: any) => apiClient.post('/vehicles', data),
    update: (id: string, data: any) => apiClient.patch(`/vehicles/${id}`, data),
    delete: (id: string) => apiClient.delete(`/vehicles/${id}`),
    toggleQR: (id: string) => apiClient.patch(`/vehicles/${id}/toggle-qr`),
  },

  // Calls
  calls: {
    scanQR: (qrId: string) => apiClient.get(`/calls/scan/${qrId}`),
    initiate: (qrId: string, data: any) => apiClient.post(`/calls/initiate/${qrId}`, data),
    getHistory: (vehicleId: string) => apiClient.get(`/calls/history/${vehicleId}`),
  },

  // Payments
  payments: {
    createSession: (data: any) => apiClient.post('/payments/create-session', data),
    getHistory: () => apiClient.get('/payments/history'),
    verify: (sessionId: string) => apiClient.get(`/payments/verify/${sessionId}`),
  },

  // Analytics
  analytics: {
    getDashboard: () => apiClient.get('/analytics/dashboard'),
    getVehicle: (vehicleId: string, days?: number) => 
      apiClient.get(`/analytics/vehicle/${vehicleId}`, { params: { days } }),
  },

  // Admin
  admin: {
    getUsers: (page: number, limit: number) => 
      apiClient.get('/admin/users', { params: { page, limit } }),
    getStats: () => apiClient.get('/admin/stats'),
    toggleUserStatus: (userId: string) => apiClient.patch(`/admin/users/${userId}/toggle`),
    revokeQR: (qrId: string) => apiClient.patch(`/admin/qr/${qrId}/revoke`),
    getAuditLogs: (page: number, limit: number) => 
      apiClient.get('/admin/audit-logs', { params: { page, limit } }),
  },
};
