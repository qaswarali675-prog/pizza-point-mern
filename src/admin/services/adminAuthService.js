import apiClient from '../../services/apiClient';

// Admin authentication service
export const adminAuthService = {
  login: async (email, password) => {
    const res = await apiClient.post('/admin/auth/login', { email, password });
    return res.data;
  },

  getMe: async () => {
    const res = await apiClient.get('/admin/auth/me');
    return res.data;
  },

  logout: async () => {
    const res = await apiClient.post('/admin/auth/logout');
    return res.data;
  },

  changePassword: async (currentPassword, newPassword) => {
    const res = await apiClient.post('/admin/auth/change-password', {
      currentPassword,
      newPassword,
    });
    return res.data;
  },
};
