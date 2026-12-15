import { useState, useEffect, useCallback } from 'react';
import { categoryService } from '../services/categoryService';
import { productService } from '../services/productService';
import { dealService } from '../services/dealService';
import { settingsService } from '../services/settingsService';

/**
 * Hook to fetch menu data (categories, products, deals, settings) from the backend API.
 * Provides loading and error states.
 */
export const useMenuData = () => {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [deals, setDeals] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, prods, dl, st] = await Promise.all([
        categoryService.getCategories(),
        productService.getAllProducts(),
        dealService.getDeals(),
        settingsService.getPublicSettings().catch(() => null),
      ]);
      setCategories(cats);
      setProducts(prods);
      setDeals(dl);
      setSettings(st);
    } catch (err) {
      setError(err.message || 'Failed to load menu data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { categories, products, deals, settings, loading, error, refetch: fetchData };
};

export default useMenuData;
