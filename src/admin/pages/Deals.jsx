import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit, Trash2, Search, Tag, Star } from 'lucide-react';
import { adminDealService } from '../services/adminDealService';
import { formatCurrency } from '../../utils/formatCurrency';
import { ApiError } from '../../services/apiClient';

const Deals = () => {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingDeal, setEditingDeal] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    image: '',
    alt: '',
    badge: '',
    includedItems: [],
    originalPrice: '',
    dealPrice: '',
    available: true,
    featured: false,
    startsAt: '',
    expiresAt: '',
  });
  const [saving, setSaving] = useState(false);

  const fetchDeals = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminDealService.getDeals();
      setDeals(data || []);
      setError(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError('Session expired. Please login again.');
      } else {
        setError(err.message || 'Failed to load deals');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDeals();
  }, [fetchDeals]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        ...formData,
        originalPrice: parseInt(formData.originalPrice, 10) || 0,
        dealPrice: parseInt(formData.dealPrice, 10) || 0,
        startsAt: formData.startsAt || null,
        expiresAt: formData.expiresAt || null,
      };

      if (editingDeal) {
        await adminDealService.updateDeal(editingDeal._id, data);
      } else {
        await adminDealService.createDeal(data);
      }
      setShowModal(false);
      setEditingDeal(null);
      setFormData({
        name: '', slug: '', description: '', image: '', alt: '', badge: '',
        includedItems: [], originalPrice: '', dealPrice: '', available: true,
        featured: false, startsAt: '', expiresAt: '',
      });
      fetchDeals();
    } catch (err) {
      if (err instanceof ApiError && err.errors) {
        alert(err.errors.join('. '));
      } else {
        alert(err.message || 'Failed to save deal');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (deal) => {
    setEditingDeal(deal);
    setFormData({
      name: deal.name || '',
      slug: deal.slug || '',
      description: deal.description || '',
      image: deal.image || '',
      alt: deal.alt || '',
      badge: deal.badge || '',
      includedItems: deal.includedItems || [],
      originalPrice: deal.originalPrice || '',
      dealPrice: deal.dealPrice || '',
      available: deal.available ?? true,
      featured: deal.featured ?? false,
      startsAt: deal.startsAt ? new Date(deal.startsAt).toISOString().slice(0, 16) : '',
      expiresAt: deal.expiresAt ? new Date(deal.expiresAt).toISOString().slice(0, 16) : '',
    });
    setShowModal(true);
  };

  const handleDelete = async (deal) => {
    if (!confirm(`Are you sure you want to delete "${deal.name}"?`)) return;
    try {
      await adminDealService.deleteDeal(deal._id);
      fetchDeals();
    } catch (err) {
      alert(err.message || 'Failed to delete deal');
    }
  };

  const filteredDeals = deals.filter((deal) =>
    deal.name?.toLowerCase().includes(search.toLowerCase()) ||
    deal.slug?.toLowerCase().includes(search.toLowerCase())
  );

  const addIncludedItem = () => {
    setFormData((prev) => ({
      ...prev,
      includedItems: [...prev.includedItems, { name: '', quantity: 1 }],
    }));
  };

  const removeIncludedItem = (index) => {
    setFormData((prev) => ({
      ...prev,
      includedItems: prev.includedItems.filter((_, i) => i !== index),
    }));
  };

  const updateIncludedItem = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      includedItems: prev.includedItems.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-soft overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="h-8 bg-gray-200 rounded w-1/4 animate-pulse" />
        </div>
        <div className="p-6 space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 bg-gray-100 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-heading font-bold text-dark">Special Deals</h2>
          <p className="text-gray-600 text-sm mt-1">{deals.length} deals</p>
        </div>
        <button
          onClick={() => {
            setEditingDeal(null);
            setFormData({
              name: '', slug: '', description: '', image: '', alt: '', badge: '',
              includedItems: [], originalPrice: '', dealPrice: '', available: true,
              featured: false, startsAt: '', expiresAt: '',
            });
            setShowModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Deal
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl p-4 shadow-soft">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search deals..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600">
          {error}
        </div>
      )}

      {/* Deals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDeals.map((deal) => (
          <div key={deal._id} className="bg-white rounded-xl shadow-soft overflow-hidden">
            {deal.image && (
              <img src={deal.image} alt={deal.name} className="w-full h-40 object-cover" />
            )}
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h3 className="font-heading font-semibold text-dark">{deal.name}</h3>
                  <p className="text-xs text-gray-500">{deal.slug}</p>
                </div>
                {deal.featured && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-gold/20 text-gold-dark text-xs font-medium rounded">
                    <Star className="w-3 h-3" />
                    Featured
                  </span>
                )}
              </div>
              {deal.description && (
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{deal.description}</p>
              )}
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="text-sm text-gray-500 line-through">{formatCurrency(deal.originalPrice)}</span>
                  <span className="ml-2 text-lg font-heading font-bold text-primary">{formatCurrency(deal.dealPrice)}</span>
                </div>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                  deal.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {deal.available ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">
                  {deal.includedItems?.length || 0} items
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleEdit(deal)}
                    className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(deal)}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6 my-8">
            <h3 className="text-lg font-heading font-semibold text-dark mb-4">
              {editingDeal ? 'Edit Deal' : 'Add Deal'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-dark mb-1">Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark mb-1">Slug *</label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData((prev) => ({ ...prev, slug: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    required
                    placeholder="e.g., family-pizza-deal"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark mb-1">Original Price (PKR) *</label>
                  <input
                    type="number"
                    value={formData.originalPrice}
                    onChange={(e) => setFormData((prev) => ({ ...prev, originalPrice: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    required
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark mb-1">Deal Price (PKR) *</label>
                  <input
                    type="number"
                    value={formData.dealPrice}
                    onChange={(e) => setFormData((prev) => ({ ...prev, dealPrice: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    required
                    min="0"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-dark mb-1">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    rows={2}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark mb-1">Image URL</label>
                  <input
                    type="url"
                    value={formData.image}
                    onChange={(e) => setFormData((prev) => ({ ...prev, image: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark mb-1">Badge</label>
                  <input
                    type="text"
                    value={formData.badge}
                    onChange={(e) => setFormData((prev) => ({ ...prev, badge: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    placeholder="e.g., Limited Time"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark mb-1">Start Date</label>
                  <input
                    type="datetime-local"
                    value={formData.startsAt}
                    onChange={(e) => setFormData((prev) => ({ ...prev, startsAt: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark mb-1">Expiry Date</label>
                  <input
                    type="datetime-local"
                    value={formData.expiresAt}
                    onChange={(e) => setFormData((prev) => ({ ...prev, expiresAt: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
              </div>

              {/* Included Items */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-dark">Included Items</label>
                  <button
                    type="button"
                    onClick={addIncludedItem}
                    className="flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded text-xs font-medium hover:bg-primary/20"
                  >
                    <Plus className="w-3 h-3" />
                    Add Item
                  </button>
                </div>
                <div className="space-y-2">
                  {formData.includedItems.map((item, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => updateIncludedItem(index, 'name', e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        placeholder="Item name"
                      />
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateIncludedItem(index, 'quantity', parseInt(e.target.value) || 1)}
                        className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        placeholder="Qty"
                        min="1"
                      />
                      <button
                        type="button"
                        onClick={() => removeIncludedItem(index)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Toggles */}
              <div className="flex gap-6">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.available}
                    onChange={(e) => setFormData((prev) => ({ ...prev, available: e.target.checked }))}
                    className="w-4 h-4 accent-primary"
                  />
                  <span className="text-sm font-medium text-dark">Available</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData((prev) => ({ ...prev, featured: e.target.checked }))}
                    className="w-4 h-4 accent-primary"
                  />
                  <span className="text-sm font-medium text-dark">Featured</span>
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingDeal ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Deals;
