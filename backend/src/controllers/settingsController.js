import { ShopSettings } from '../models/ShopSettings.js';
import { sendSuccess } from '../utils/response.js';

// GET /api/v1/settings/public - public shop info only
export const getPublicSettings = async (req, res, next) => {
  try {
    const settings = await ShopSettings.getSettings();

    // Only expose safe public fields
    sendSuccess(res, {
      shopName: settings.shopName,
      contactPhone: settings.contactPhone,
      email: settings.email,
      address: settings.address,
      openingHours: settings.openingHours,
      deliveryEnabled: settings.deliveryEnabled,
      takeawayEnabled: settings.takeawayEnabled,
      deliveryCharges: settings.deliveryCharges,
      minimumOrderAmount: settings.minimumOrderAmount,
      currency: settings.currency,
      orderingEnabled: settings.orderingEnabled,
      deliveryAreas: settings.deliveryAreas,
    }, 'Settings retrieved');
  } catch (error) {
    next(error);
  }
};
