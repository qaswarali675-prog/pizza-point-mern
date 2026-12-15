import { apiClient } from './apiClient';

// Normalize category from API to frontend shape
const normalizeCategory = (cat) => ({
  ...cat,
  id: cat.id ?? cat._id ?? cat.slug,
  slug: cat.slug,
  name: cat.name,
  image: cat.image,
  alt: cat.alt || `${cat.name} category`,
  link: `/menu?category=${cat.slug}`,
  description: cat.description || '',
  displayOrder: cat.displayOrder ?? 0,
  isActive: cat.isActive !== false,
});

// Category service
export const categoryService = {
  /**
   * Get all active categories.
   */
  getCategories: async () => {
    const res = await apiClient.get('/categories');
    return (res.data || []).map(normalizeCategory);
  },

  /**
   * Get single category by slug.
   */
  getCategoryBySlug: async (slug) => {
    const res = await apiClient.get(`/categories/${slug}`);
    return normalizeCategory(res.data);
  },
};
