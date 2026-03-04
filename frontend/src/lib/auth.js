import apiClient from './apiClient';
import { useAuthStore } from '../store/authStore';

export const authApi = {
  async register(email, password, name) {
    const response = await apiClient.post('/api/auth/register', {
      email,
      password,
      name
    });
    return response.data;
  },

  async login(email, password) {
    const response = await apiClient.post('/api/auth/login', {
      email,
      password
    });
    return response.data;
  },

  async logout() {
    await apiClient.post('/api/auth/logout');
    useAuthStore.getState().logout();
  },

  async refresh() {
    const response = await apiClient.post('/api/auth/refresh');
    return response.data;
  }
};

export const loginUser = async (email, password) => {
  const data = await authApi.login(email, password);
  useAuthStore.getState().login(data.user, data.accessToken);
  return data;
};

export const registerUser = async (email, password, name) => {
  const data = await authApi.register(email, password, name);
  useAuthStore.getState().login(data.user, data.accessToken);
  return data;
};

export const logoutUser = async () => {
  try {
    await authApi.logout();
  } catch (error) {
    console.error('Logout error:', error);
  } finally {
    useAuthStore.getState().logout();
  }
};
