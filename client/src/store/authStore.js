import { create } from 'zustand';
import api from '../lib/api';

const useAuthStore = create((set, get) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: true,

  setAuth: (user, accessToken) => set({
    user,
    accessToken,
    isAuthenticated: true,
    isLoading: false
  }),

  clearAuth: () => set({
    user: null,
    accessToken: null,
    isAuthenticated: false,
    isLoading: false
  }),

  login: async (email, password) => {
    const res = await api.post('/api/auth/login', { email, password });
    set({
      user: res.data.user,
      accessToken: res.data.accessToken,
      isAuthenticated: true,
      isLoading: false
    });
    return res.data;
  },

  register: async (name, email, password) => {
    const res = await api.post('/api/auth/register', { name, email, password });
    set({
      user: res.data.user,
      accessToken: res.data.accessToken,
      isAuthenticated: true,
      isLoading: false
    });
    return res.data;
  },

  logout: async () => {
    try {
      await api.post('/api/auth/logout');
    } catch (err) {
      // ignore logout errors
    }
    set({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false
    });
  },

  refreshToken: async () => {
    try {
      const res = await api.post('/api/auth/refresh');
      set({
        user: res.data.user,
        accessToken: res.data.accessToken,
        isAuthenticated: true,
        isLoading: false
      });
      return res.data.accessToken;
    } catch (err) {
      set({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isLoading: false
      });
      return null;
    }
  },

  // Try to restore session on app load
  initAuth: async () => {
    try {
      const res = await api.post('/api/auth/refresh');
      set({
        user: res.data.user,
        accessToken: res.data.accessToken,
        isAuthenticated: true,
        isLoading: false
      });
    } catch (err) {
      set({ isLoading: false });
    }
  }
}));

export default useAuthStore;
