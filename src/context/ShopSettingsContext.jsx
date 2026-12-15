import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { settingsService } from '../services/settingsService';

const ShopSettingsContext = createContext(null);

export const DEFAULT_SHOP_SETTINGS = {
  shopName: 'Pizza Point',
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
};

export const ShopSettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(DEFAULT_SHOP_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refetch = useCallback(async () => {
    try {
      const data = await settingsService.getPublicSettings();
      setSettings({ ...DEFAULT_SHOP_SETTINGS, ...(data || {}) });
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load shop settings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return (
    <ShopSettingsContext.Provider value={{ settings, loading, error, refetch }}>
      {children}
    </ShopSettingsContext.Provider>
  );
};

export const useShopSettings = () => {
  const context = useContext(ShopSettingsContext);
  if (!context) {
    throw new Error('useShopSettings must be used within a ShopSettingsProvider');
  }
  return context;
};
