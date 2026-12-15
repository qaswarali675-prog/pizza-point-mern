import { ShopSettings } from '../models/ShopSettings.js';
import { sendSuccess } from '../utils/response.js';

// GET /api/v1/admin/settings - full settings (admin only)
export const getSettings = async (req, res, next) => {
  try {
    const settings = await ShopSettings.getSettings();
    sendSuccess(res, settings, 'Settings retrieved');
  } catch (error) {
    next(error);
  }
};

// PATCH /api/v1/admin/settings
export const updateSettings = async (req, res, next) => {
  try {
    const settings = await ShopSettings.getSettings();
    const allowedFields = [
      'shopName', 'contactPhone', 'email', 'address', 'openingHours',
      'deliveryEnabled', 'takeawayEnabled', 'deliveryCharges',
      'minimumOrderAmount', 'currency', 'orderingEnabled', 'deliveryAreas',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        settings[field] = req.body[field];
      }
    }

    await settings.save();
    sendSuccess(res, settings, 'Settings updated');
  } catch (error) {
    next(error);
  }
};
