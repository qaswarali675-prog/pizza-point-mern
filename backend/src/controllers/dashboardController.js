import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { Deal } from '../models/Deal.js';
import { sendSuccess } from '../utils/response.js';

// GET /api/v1/admin/dashboard/summary
export const getDashboardSummary = async (req, res, next) => {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(todayStart);
    weekStart.setDate(weekStart.getDate() - 7);

    const [
      totalOrders,
      pendingOrders,
      todayOrders,
      weekOrders,
      totalRevenue,
      todayRevenue,
      totalProducts,
      availableProducts,
      totalDeals,
      activeDeals,
      ordersByStatus,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: 'Pending' }),
      Order.countDocuments({ createdAt: { $gte: todayStart } }),
      Order.countDocuments({ createdAt: { $gte: weekStart } }),
      Order.aggregate([{ $group: { _id: null, total: { $sum: '$pricing.total' } } }]),
      Order.aggregate([
        { $match: { createdAt: { $gte: todayStart } } },
        { $group: { _id: null, total: { $sum: '$pricing.total' } } },
      ]),
      Product.countDocuments(),
      Product.countDocuments({ available: true }),
      Deal.countDocuments(),
      Deal.countDocuments({ available: true }),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

    const statusMap = {};
    ordersByStatus.forEach((s) => { statusMap[s._id] = s.count; });

    sendSuccess(res, {
      orders: {
        total: totalOrders,
        pending: pendingOrders,
        today: todayOrders,
        thisWeek: weekOrders,
        byStatus: statusMap,
      },
      revenue: {
        total: totalRevenue[0]?.total || 0,
        today: todayRevenue[0]?.total || 0,
        currency: 'PKR',
      },
      products: {
        total: totalProducts,
        available: availableProducts,
      },
      deals: {
        total: totalDeals,
        active: activeDeals,
      },
    }, 'Dashboard summary retrieved');
  } catch (error) {
    next(error);
  }
};
