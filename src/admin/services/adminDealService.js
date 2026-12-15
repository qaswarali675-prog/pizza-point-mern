import apiClient from '../../services/apiClient';

// Admin deals service
export const adminDealService = {
  getDeals: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.available) query.set('available', params.available);
    if (params.featured) query.set('featured', params.featured);
    const qs = query.toString();
    const res = await apiClient.get(`/admin/deals${qs ? `?${qs}` : ''}`);
    return res.data;
  },

  createDeal: async (data) => {
    const res = await apiClient.post('/admin/deals', data);
    return res.data;
  },

  updateDeal: async (id, data) => {
    const res = await apiClient.patch(`/admin/deals/${id}`, data);
    return res.data;
  },

  deleteDeal: async (id) => {
    const res = await apiClient.delete(`/admin/deals/${id}`);
    return res.data;
  },
};
