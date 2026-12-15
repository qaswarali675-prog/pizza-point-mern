import apiClient from '../../services/apiClient';

// Admin orders service
export const adminOrderService = {
  getOrders: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.status) query.set('status', params.status);
    if (params.orderType) query.set('orderType', params.orderType);
    if (params.search) query.set('search', params.search);
    if (params.page) query.set('page', params.page);
    if (params.limit) query.set('limit', params.limit);
    const qs = query.toString();
    const res = await apiClient.get(`/admin/orders${qs ? `?${qs}` : ''}`);
    return res.data;
  },

  getOrderById: async (id) => {
    const res = await apiClient.get(`/admin/orders/${id}`);
    return res.data;
  },

  updateOrderStatus: async (id, status, note = '', cancellationReason = null) => {
    const res = await apiClient.patch(`/admin/orders/${id}/status`, {
      status,
      note,
      cancellationReason,
    });
    return res.data;
  },
};
