import { useState, useEffect } from 'react';
import { Save, Store, ShoppingBag } from 'lucide-react';
import { adminSettingsService } from '../services/adminSettingsService';
import { ApiError } from '../../services/apiClient';

const Settings = () => {
  const [settings, setSettings] = useState({
    shopName: '',
    contactPhone: '',
    email: '',
    address: '',
    openingHours: '',
    deliveryEnabled: true,
    takeawayEnabled: true,
    deliveryCharges: 150,
    minimumOrderAmount: 0,
    currency: 'PKR',
    orderingEnabled: true,
    deliveryAreas: [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await adminSettingsService.getSettings();
        setSettings(data || settings);
        setError(null);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          setError('Session expired. Please login again.');
        } else {
          setError(err.message || 'Failed to load settings');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (field, value) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      await adminSettingsService.updateSettings(settings);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      if (err instanceof ApiError && err.errors) {
        setError(err.errors.join('. '));
      } else {
        setError(err.message || 'Failed to save settings');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl p-8 shadow-soft text-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-600">Loading settings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-heading font-bold text-dark">Shop Settings</h2>
        <p className="text-gray-600 text-sm mt-1">Manage your shop information and ordering settings</p>
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-green-600">
          Settings saved successfully!
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* General Settings */}
        <div className="bg-white rounded-xl shadow-soft p-6">
          <h3 className="font-heading font-semibold text-lg text-dark mb-4 flex items-center gap-2">
            <Store className="w-5 h-5 text-primary" />
            General Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark mb-1">Shop Name</label>
              <input
                type="text"
                value={settings.shopName}
                onChange={(e) => handleChange('shopName', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark mb-1">Contact Phone</label>
              <input
                type="tel"
                value={settings.contactPhone}
                onChange={(e) => handleChange('contactPhone', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                placeholder="03XXXXXXXXX"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark mb-1">Email</label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) => handleChange('email', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark mb-1">Opening Hours</label>
              <input
                type="text"
                value={settings.openingHours}
                onChange={(e) => handleChange('openingHours', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                placeholder="Mon-Sun: 10:00 AM - 11:00 PM"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-dark mb-1">Address</label>
              <textarea
                value={settings.address}
                onChange={(e) => handleChange('address', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                rows={2}
              />
            </div>
          </div>
        </div>

        {/* Ordering Settings */}
        <div className="bg-white rounded-xl shadow-soft p-6">
          <h3 className="font-heading font-semibold text-lg text-dark mb-4 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-primary" />
            Ordering Settings
          </h3>
          <div className="space-y-4">
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={settings.orderingEnabled}
                onChange={(e) => handleChange('orderingEnabled', e.target.checked)}
                className="w-4 h-4 accent-primary"
              />
              <span className="text-sm font-medium text-dark">Accept Online Orders</span>
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={settings.deliveryEnabled}
                  onChange={(e) => handleChange('deliveryEnabled', e.target.checked)}
                  className="w-4 h-4 accent-primary"
                />
                <span className="text-sm font-medium text-dark">Enable Home Delivery</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={settings.takeawayEnabled}
                  onChange={(e) => handleChange('takeawayEnabled', e.target.checked)}
                  className="w-4 h-4 accent-primary"
                />
                <span className="text-sm font-medium text-dark">Enable Takeaway</span>
              </label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-dark mb-1">Delivery Charges (PKR)</label>
                <input
                  type="number"
                  value={settings.deliveryCharges}
                  onChange={(e) => handleChange('deliveryCharges', parseInt(e.target.value) || 0)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark mb-1">Minimum Order Amount (PKR)</label>
                <input
                  type="number"
                  value={settings.minimumOrderAmount}
                  onChange={(e) => handleChange('minimumOrderAmount', parseInt(e.target.value) || 0)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  min="0"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-dark mb-1">Delivery Areas (comma-separated)</label>
              <input
                type="text"
                value={settings.deliveryAreas?.join(', ') || ''}
                onChange={(e) => handleChange('deliveryAreas', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                placeholder="Gulberg, DHA, Model Town..."
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
