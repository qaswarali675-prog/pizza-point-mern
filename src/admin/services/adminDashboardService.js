import apiClient from '../../services/apiClient';

// Admin dashboard service
export const adminDashboardService = {
  getSummary: async () => {
    const res = await apiClient.get('/admin/dashboard/summary');
    return res.data;
  },
};
