import { createOrder } from '../services/orderService.js';
import { validateCartItems } from '../services/pricingService.js';
import { sendSuccess } from '../utils/response.js';
import { badRequest } from '../utils/errors.js';

// POST /api/v1/orders - create order (guest checkout, no auth)
export const placeOrder = async (req, res, next) => {
  try {
    const { order, isDuplicate } = await createOrder(req.body);

    sendSuccess(
      res,
      {
        orderId: order.orderId,
        status: order.status,
        orderType: order.orderType,
        paymentMethod: order.paymentMethod,
        customerName: order.customer.name,
        items: order.items,
        pricing: order.pricing,
        createdAt: order.createdAt,
        isDuplicate,
      },
      isDuplicate ? 'Order already exists (duplicate request)' : 'Order placed successfully',
      isDuplicate ? 200 : 201
    );
  } catch (error) {
    next(error);
  }
};

// POST /api/v1/cart/validate - validate cart items against current DB state
export const validateCart = async (req, res, next) => {
  try {
    const { items } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      throw badRequest('Cart items are required');
    }

    const results = await validateCartItems(items);
    const allAvailable = results.every((r) => r.status === 'available');

    sendSuccess(res, {
      items: results,
      allAvailable,
      unavailableCount: results.filter((r) => r.status === 'unavailable').length,
    }, 'Cart validated');
  } catch (error) {
    next(error);
  }
};
