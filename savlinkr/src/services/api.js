// src/services/api.js
import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      // Redirect to login if needed
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API functions
export const authAPI = {
  // Login
  login: async (email, password) => {
    try {
      const response = await api.post('/api/login', {
        email,
        password,
      });

      // Store token
      if (response.data.token) {
        localStorage.setItem('auth_token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }

      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed',
        needs_verification: error.response?.data?.needs_verification || false,
      };
    }
  },

  // Register
  register: async (name, email, password) => {
    try {
      const response = await api.post('/api/register', {
        name,
        email,
        password,
      });

      // Store token if registration returns one
      if (response.data.token) {
        localStorage.setItem('auth_token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }

      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed',
        errors: error.response?.data?.errors,
      };
    }
  },

  // Logout
  logout: async () => {
    try {
      await api.post('/api/logout');
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      return { success: true };
    } catch (error) {
      // Even if logout fails, clear local storage
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      return {
        success: false,
        message: error.response?.data?.message || 'Logout failed',
      };
    }
  },

  // Get current user
  getUser: async () => {
    try {
      const response = await api.get('/api/user');
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to get user',
      };
    }
  },

  // Update Profile
  updateProfile: async (data) => {
    try {
      const response = await api.put('/api/user/profile', data);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update profile',
        errors: error.response?.data?.errors,
      };
    }
  },

  // Update Password
  updatePassword: async (data) => {
    try {
      const response = await api.put('/api/user/password', data);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update password',
        errors: error.response?.data?.errors,
      };
    }
  },
};

// Videos API
export const videosAPI = {
  getAll: () => api.get('/api/videos'),
  create: (data) => api.post('/api/videos', data),
  update: (id, data) => api.put(`/api/videos/${id}`, data),
  delete: (id) => api.delete(`/api/videos/${id}`),
  toggleFavorite: (id) => api.patch(`/api/videos/${id}/favorite`),
  fetchMetadata: (url) => api.post('/api/videos/fetch-metadata', { url }),
};

// Collections API
export const collectionsAPI = {
  getAll: () => api.get('/api/collections'),
  create: (data) => api.post('/api/collections', data),
  update: (id, data) => api.put(`/api/collections/${id}`, data),
  delete: (id) => api.delete(`/api/collections/${id}`),
  getVideos: (id) => api.get(`/api/collections/${id}/videos`),
};

// Stats API
export const statsAPI = {
  getStats: () => api.get('/api/stats'),
};

// Devices API
export const devicesAPI = {
  getAll: () => api.get('/api/devices'),
  revoke: (id) => api.delete(`/api/devices/${id}`),
  revokeAllOthers: () => api.delete('/api/devices/all-others'),
};

// Linked Accounts API (Mock for presentation)
export const linkedAccountsAPI = {
  getAll: () => {
    return Promise.resolve({
      data: {
        success: true,
        data: [
          { provider: 'google', connected: true, email: 'user@gmail.com', icon: 'google' },
          { provider: 'github', connected: false, email: null, icon: 'github' },
          { provider: 'twitter', connected: false, email: null, icon: 'twitter' },
          { provider: 'facebook', connected: false, email: null, icon: 'facebook' },
          { provider: 'linkedin', connected: false, email: null, icon: 'linkedin' },
          { provider: 'instagram', connected: false, email: null, icon: 'instagram' },
          { provider: 'discord', connected: false, email: null, icon: 'discord' },
          { provider: 'slack', connected: false, email: null, icon: 'slack' },
          { provider: 'dropbox', connected: false, email: null, icon: 'dropbox' },
          { provider: 'notion', connected: false, email: null, icon: 'notion' },
        ]
      }
    });
  },
  toggle: (provider) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ data: { success: true } });
      }, 1000);
    });
  }
};

export default api;