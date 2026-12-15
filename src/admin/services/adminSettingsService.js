import apiClient from '../../services/apiClient';

// Admin settings service
export const adminSettingsService = {
  getSettings: async () => {
    const res = await apiClient.get('/admin/settings');
    return res.data;
  },

  updateSettings: async (data) => {
    const res = await apiClient.patch('/admin/settings', data);
    return res.data;
  },
};
