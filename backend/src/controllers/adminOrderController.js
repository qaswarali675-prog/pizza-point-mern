import { Order, ORDER_STATUSES } from '../models/Order.js';
import { updateOrderStatus } from '../services/orderService.js';
import { notFound } from '../utils/errors.js';
import { sendSuccess } from '../utils/response.js';
import { escapeRegExp } from '../utils/string.js';

// GET /api/v1/admin/orders - list with filters
export const getAllOrders = async (req, res, next) => {
  try {
    const { status, orderType, page = 1, limit = 20, search } = req.query;
    const filter = {};

    if (status && ORDER_STATUSES.includes(status)) filter.status = status;
    if (orderType && ['delivery', 'takeaway'].includes(orderType)) filter.orderType = orderType;
    if (search) {
      const term = escapeRegExp(search);
      filter.$or = [
        { orderId: { $regex: term, $options: 'i' } },
        { 'customer.name': { $regex: term, $options: 'i' } },
        { 'customer.phone': { $regex: term, $options: 'i' } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Order.countDocuments(filter),
    ]);

    sendSuccess(res, {
      orders,
      pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
    }, 'Orders retrieved');
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/admin/orders/:id
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).lean();
    if (!order) throw notFound('Order not found');
    sendSuccess(res, order, 'Order retrieved');
  } catch (error) {
    next(error);
  }
};

// PATCH /api/v1/admin/orders/:id/status
export const updateOrderStatusController = async (req, res, next) => {
  try {
    const { status, note, cancellationReason } = req.body;
    const order = await updateOrderStatus(req.params.id, status, note, cancellationReason);
    sendSuccess(res, order, `Order status updated to ${status}`);
  } catch (error) {
    next(error);
  }
};
