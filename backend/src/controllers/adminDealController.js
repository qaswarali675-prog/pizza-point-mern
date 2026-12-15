import { Deal } from '../models/Deal.js';
import { Order } from '../models/Order.js';
import { notFound } from '../utils/errors.js';
import { sendSuccess } from '../utils/response.js';

// GET /api/v1/admin/deals
export const getAllDeals = async (req, res, next) => {
  try {
    const { available, featured } = req.query;
    const filter = {};
    if (available === 'true') filter.available = true;
    if (available === 'false') filter.available = false;
    if (featured === 'true') filter.featured = true;

    const deals = await Deal.find(filter).sort({ createdAt: -1 }).lean();
    sendSuccess(res, deals, 'Deals retrieved');
  } catch (error) {
    next(error);
  }
};

// POST /api/v1/admin/deals
export const createDeal = async (req, res, next) => {
  try {
    const deal = await Deal.create(req.body);
    sendSuccess(res, deal, 'Deal created', 201);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/v1/admin/deals/:id
export const updateDeal = async (req, res, next) => {
  try {
    const deal = await Deal.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!deal) throw notFound('Deal not found');
    sendSuccess(res, deal, 'Deal updated');
  } catch (error) {
    next(error);
  }
};

// DELETE /api/v1/admin/deals/:id - soft delete if referenced by orders
export const deleteDeal = async (req, res, next) => {
  try {
    const deal = await Deal.findById(req.params.id);
    if (!deal) throw notFound('Deal not found');

    const orderCount = await Order.countDocuments({ 'items.dealId': deal._id });
    if (orderCount > 0) {
      deal.available = false;
      await deal.save();
      sendSuccess(res, deal, 'Deal deactivated (referenced by orders)');
    } else {
      await Deal.findByIdAndDelete(req.params.id);
      sendSuccess(res, null, 'Deal deleted');
    }
  } catch (error) {
    next(error);
  }
};
