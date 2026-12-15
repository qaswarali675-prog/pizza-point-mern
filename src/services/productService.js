import { apiClient } from './apiClient';

// Normalize product from API to frontend shape
const normalizeProduct = (product) => ({
  ...product,
  id: product.id ?? product._id ?? product.slug,
  slug: product.slug,
  name: product.name,
  description: product.description || '',
  image: product.image,
  alt: product.alt || product.name,
  badge: product.badge || null,
  // Use categorySlug for frontend filtering (category field is ObjectId from MongoDB)
  category: product.categorySlug || product.category || 'other',
  categorySlug: product.categorySlug || product.category || 'other',
  basePrice: product.basePrice ?? product.price ?? 0,
  sizes: Array.isArray(product.sizes) ? product.sizes : [],
  crusts: Array.isArray(product.crusts) ? product.crusts : [],
  addOns: Array.isArray(product.addOns) ? product.addOns : [],
  available: product.available !== false,
  popular: product.popular === true,
  featured: product.featured === true,
  hasCustomization: product.hasCustomization !== false,
});

// Product service - fetches from backend API
export const productService = {
  /**
   * Get all products with optional filters.
   * Returns array of products (unwraps pagination for simplicity when limit is high).
   */
  getProducts: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.category) query.set('category', params.category);
    if (params.search) query.set('search', params.search);
    if (params.sort) query.set('sort', params.sort);
    if (params.featured) query.set('featured', 'true');
    if (params.popular) query.set('popular', 'true');
    if (params.available) query.set('available', params.available);
    if (params.page) query.set('page', params.page);
    if (params.limit) query.set('limit', params.limit);

    const qs = query.toString();
    const res = await apiClient.get(`/products${qs ? `?${qs}` : ''}`);
    const data = res.data;
    if (data && Array.isArray(data.products)) {
      return {
        ...data,
        products: data.products.map(normalizeProduct),
      };
    }
    return data;
  },

  /**
   * Get all products as a flat array (for menu page client-side filtering).
   */
  getAllProducts: async () => {
    const res = await apiClient.get('/products?limit=100&available=true');
    return (res.data.products || []).map(normalizeProduct);
  },

  /**
   * Get popular products for homepage.
   */
  getPopularProducts: async (limit = 8) => {
    const res = await apiClient.get(`/products?popular=true&available=true&limit=${limit}`);
    return (res.data.products || []).map(normalizeProduct);
  },

  /**
   * Get product by slug.
   */
  getProductBySlug: async (slug) => {
    const res = await apiClient.get(`/products/${slug}`);
    return normalizeProduct(res.data);
  },

  /**
   * Get product by legacy numeric ID.
   */
  getProductById: async (id) => {
    const res = await apiClient.get(`/products/id/${id}`);
    return normalizeProduct(res.data);
  },
};
