import { Deal } from '../models/Deal.js';
import { notFound } from '../utils/errors.js';
import { sendSuccess } from '../utils/response.js';

// GET /api/v1/deals - list active, available, non-expired deals
export const getDeals = async (req, res, next) => {
  try {
    const { featured, available = 'true' } = req.query;
    const now = new Date();

    const filter = {
      available: available === 'all' ? { $in: [true, false] } : available === 'true',
      $and: [
        { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
        { $or: [{ expiresAt: null }, { expiresAt: { $gte: now } }] },
      ],
    };

    if (featured === 'true') filter.featured = true;

    const deals = await Deal.find(filter)
      .sort({ featured: -1, createdAt: -1 })
      .lean();

    sendSuccess(res, deals, 'Deals retrieved');
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/deals/:slug - single deal
export const getDealBySlug = async (req, res, next) => {
  try {
    const deal = await Deal.findOne({ slug: req.params.slug }).lean();
    if (!deal) {
      throw notFound('Deal not found');
    }
    // Check availability
    const now = new Date();
    const isActive = deal.available &&
      (!deal.startsAt || new Date(deal.startsAt) <= now) &&
      (!deal.expiresAt || new Date(deal.expiresAt) >= now);
    if (!isActive) {
      throw notFound('Deal is not currently available');
    }
    sendSuccess(res, deal, 'Deal retrieved');
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/deals/id/:id - by legacy numeric ID
export const getDealById = async (req, res, next) => {
  try {
    const deal = await Deal.findOne({ id: parseInt(req.params.id, 10) }).lean();
    if (!deal) {
      throw notFound('Deal not found');
    }
    sendSuccess(res, deal, 'Deal retrieved');
  } catch (error) {
    next(error);
  }
};
