import apiClient from '../../services/apiClient';

// Admin products service
export const adminProductService = {
  getProducts: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.category) query.set('category', params.category);
    if (params.available) query.set('available', params.available);
    if (params.search) query.set('search', params.search);
    if (params.page) query.set('page', params.page);
    if (params.limit) query.set('limit', params.limit);
    const qs = query.toString();
    const res = await apiClient.get(`/admin/products${qs ? `?${qs}` : ''}`);
    return res.data;
  },

  getProduct: async (id) => {
    const res = await apiClient.get(`/admin/products/${id}`);
    return res.data;
  },

  createProduct: async (data) => {
    const res = await apiClient.post('/admin/products', data);
    return res.data;
  },

  updateProduct: async (id, data) => {
    const res = await apiClient.patch(`/admin/products/${id}`, data);
    return res.data;
  },

  deleteProduct: async (id) => {
    const res = await apiClient.delete(`/admin/products/${id}`);
    return res.data;
  },
};
