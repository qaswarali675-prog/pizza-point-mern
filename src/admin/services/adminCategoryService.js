import apiClient from '../../services/apiClient';

// Admin categories service
export const adminCategoryService = {
  getCategories: async () => {
    const res = await apiClient.get('/admin/categories');
    return res.data;
  },

  createCategory: async (data) => {
    const res = await apiClient.post('/admin/categories', data);
    return res.data;
  },

  updateCategory: async (id, data) => {
    const res = await apiClient.patch(`/admin/categories/${id}`, data);
    return res.data;
  },

  deleteCategory: async (id) => {
    const res = await apiClient.delete(`/admin/categories/${id}`);
    return res.data;
  },
};
