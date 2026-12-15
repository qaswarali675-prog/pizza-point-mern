import { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router';
import MenuHeader from '../components/menu/MenuHeader';
import CategoryFilter from '../components/menu/CategoryFilter';
import ProductSearch from '../components/menu/ProductSearch';
import ProductSort from '../components/menu/ProductSort';
import ProductGrid from '../components/menu/ProductGrid';
import EmptyMenuState from '../components/menu/EmptyMenuState';
import ProductDetailsModal from '../components/products/ProductDetailsModal';
import { getStartingPrice } from '../utils/priceCalculator';
import { useCart } from '../hooks/useCart';
import { useMenuData } from '../hooks/useMenuData';

const STATIC_CATEGORIES = [
  { id: 'all', name: 'All Items' },
  { id: 'deals', name: 'Special Deals' },
];

const Menu = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const { items: cartItems } = useCart();
  const { categories, products, loading, error } = useMenuData();

  // Build the category filter list from live API categories.
  const menuCategories = useMemo(() => {
    const dynamic = categories
      .filter((c) => c.isActive !== false)
      .map((c) => ({ id: c.slug, name: c.name }));
    return [STATIC_CATEGORIES[0], ...dynamic, STATIC_CATEGORIES[1]];
  }, [categories]);

  const validCategories = useMemo(
    () => ['all', 'deals', ...categories.map((c) => c.slug)],
    [categories]
  );

  // Handle category query parameter from URL
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (!categoryParam || categories.length === 0) return;
    // Unknown slugs reset to 'all' once categories have loaded.
    setActiveCategory(validCategories.includes(categoryParam) ? categoryParam : 'all');
  }, [searchParams, categories, validCategories]);

  // Handle product query parameter (open modal directly, optionally in edit mode)
  useEffect(() => {
    const productParam = searchParams.get('product');
    const editParam = searchParams.get('edit');
    if (productParam && products.length > 0) {
      const product = products.find((p) => p.id.toString() === productParam);
      if (product) {
        setSelectedProduct(product);
        if (editParam) {
          const cartItem = cartItems.find((i) => i.cartItemId === editParam);
          setEditingItem(cartItem || null);
        } else {
          setEditingItem(null);
        }
      }
    }
  }, [searchParams, cartItems, products]);

  // Update URL when category changes
  const handleCategoryChange = useCallback((category) => {
    setActiveCategory(category);
    setSearchParams({ category }, { replace: true });
  }, [setSearchParams]);

  // Calculate product counts per category
  const productCounts = useMemo(() => {
    const counts = { all: products.length, deals: 0 };
    products.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [products]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let result = [];

    // If category is deals, show no products (deals are on separate page)
    if (activeCategory === 'deals') {
      result = [];
    } else if (activeCategory === 'all') {
      result = [...products];
    } else {
      result = products.filter((p) => p.category === activeCategory);
    }

    // Apply search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q))
      );
    }

    // Apply sorting
    switch (sortBy) {
      case 'popular':
        result = [...result].sort((a, b) => {
          if (a.popular && !b.popular) return -1;
          if (!a.popular && b.popular) return 1;
          return 0;
        });
        break;
      case 'price-low':
        result = [...result].sort((a, b) => getStartingPrice(a) - getStartingPrice(b));
        break;
      case 'price-high':
        result = [...result].sort((a, b) => getStartingPrice(b) - getStartingPrice(a));
        break;
      case 'name-asc':
        result = [...result].sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        // Keep original order
        break;
    }

    return result;
  }, [activeCategory, searchQuery, sortBy, products]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setActiveCategory('all');
    setSortBy('default');
    setSearchParams({}, { replace: true });
  };

  const handleSelectProduct = (product) => {
    setSelectedProduct(product);
    setEditingItem(null);
    setSearchParams({ category: activeCategory, product: product.id.toString() }, { replace: true });
  };

  const handleCloseModal = () => {
    setSelectedProduct(null);
    setEditingItem(null);
    setSearchParams({ category: activeCategory }, { replace: true });
  };

  return (
    <div>
      <MenuHeader />

      <div className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="text-center py-16">
              <p className="text-gray-500 text-lg">Loading menu...</p>
            </div>
          ) : error ? (
            <div className="text-center py-16">
              <p className="text-red-500 text-lg mb-2">Failed to load menu</p>
              <p className="text-gray-500 text-sm">{error}</p>
            </div>
          ) : (
            <>
              {/* Search */}
              <ProductSearch
                value={searchQuery}
                onChange={setSearchQuery}
                onClear={() => setSearchQuery('')}
              />

              {/* Category Filter */}
              <CategoryFilter
                activeCategory={activeCategory}
                onCategoryChange={handleCategoryChange}
                productCounts={productCounts}
                categories={menuCategories}
              />

              {/* Sort & Results Count */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                <p className="text-gray-600 text-sm">
                  Showing <span className="font-semibold text-dark">{filteredProducts.length}</span> items
                </p>
                <ProductSort value={sortBy} onChange={setSortBy} />
              </div>

              {/* Product Grid or Empty State */}
              {filteredProducts.length === 0 ? (
                <EmptyMenuState onClearFilters={handleClearFilters} />
              ) : (
                <ProductGrid
                  products={filteredProducts}
                  onSelectProduct={handleSelectProduct}
                />
              )}
            </>
          )}
        </div>
      </div>

      {/* Product Details Modal */}
      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          editingItem={editingItem}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default Menu;
