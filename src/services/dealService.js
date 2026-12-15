import { apiClient } from './apiClient';

// Normalize deal from API to frontend shape
const normalizeDeal = (deal) => {
  // Convert includedItems (array of objects) to items (array of strings)
  const items = Array.isArray(deal.includedItems)
    ? deal.includedItems.map((item) => {
      if (typeof item === 'string') return item;
      if (item && typeof item === 'object') {
        const qty = item.quantity ? `${item.quantity}x ` : '';
        return `${qty}${item.name || ''}`.trim();
      }
      return String(item);
    }).filter(Boolean)
    : Array.isArray(deal.items)
      ? deal.items
      : [];

  return {
    ...deal,
    id: deal.id ?? deal._id ?? deal.slug,
    slug: deal.slug,
    name: deal.name,
    description: deal.description || '',
    image: deal.image,
    alt: deal.alt || deal.name,
    badge: deal.badge || null,
    items,
    includedItems: deal.includedItems || [],
    dealPrice: deal.dealPrice ?? deal.price ?? 0,
    originalPrice: deal.originalPrice ?? deal.dealPrice ?? 0,
    available: deal.available !== false,
    featured: deal.featured === true,
  };
};

// Deal service
export const dealService = {
  /**
   * Get all active deals.
   */
  getDeals: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.featured) query.set('featured', 'true');
    if (params.available) query.set('available', params.available);
    const qs = query.toString();
    const res = await apiClient.get(`/deals${qs ? `?${qs}` : ''}`);
    return (res.data || []).map(normalizeDeal);
  },

  /**
   * Get featured deals for homepage.
   */
  getFeaturedDeals: async (limit = 4) => {
    const res = await apiClient.get(`/deals?featured=true`);
    return (res.data || []).map(normalizeDeal).slice(0, limit);
  },

  /**
   * Get deal by slug.
   */
  getDealBySlug: async (slug) => {
    const res = await apiClient.get(`/deals/${slug}`);
    return normalizeDeal(res.data);
  },

  /**
   * Get deal by legacy numeric ID.
   */
  getDealById: async (id) => {
    const res = await apiClient.get(`/deals/id/${id}`);
    return normalizeDeal(res.data);
  },
};
