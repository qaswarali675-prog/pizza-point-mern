import { apiClient } from './apiClient';

// Settings service
export const settingsService = {
  /**
   * Get public shop settings.
   */
  getPublicSettings: async () => {
    const res = await apiClient.get('/settings/public');
    return res.data;
  },
};
