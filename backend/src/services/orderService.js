import { Order } from '../models/Order.js';
import { ShopSettings } from '../models/ShopSettings.js';
import { priceOrder } from './pricingService.js';
import { generateOrderId, hashOrderRequest } from '../utils/orderId.js';
import { normalizePakistaniPhone } from '../utils/phone.js';
import { badRequest, conflict } from '../utils/errors.js';

const MAX_ORDER_ID_ATTEMPTS = 5;

/**
 * Create an order with idempotency support.
 * - Validates settings (ordering enabled, order type available)
 * - Prices items server-side
 * - Generates unique order ID
 * - Handles duplicate idempotency keys
 */
export const createOrder = async (data) => {
  const settings = await ShopSettings.getSettings();

  // Check ordering is enabled
  if (!settings.orderingEnabled) {
    throw badRequest('Online ordering is currently disabled. Please contact the restaurant directly.');
  }

  // Check order type availability
  if (data.orderType === 'delivery' && !settings.deliveryEnabled) {
    throw badRequest('Delivery is currently unavailable');
  }
  if (data.orderType === 'takeaway' && !settings.takeawayEnabled) {
    throw badRequest('Takeaway/pickup is currently unavailable');
  }

  // Normalize phone
  const phone = normalizePakistaniPhone(data.customer.phone);
  const altPhone = data.customer.altPhone
    ? normalizePakistaniPhone(data.customer.altPhone)
    : null;

  if (!phone) {
    throw badRequest('Invalid customer phone number');
  }

  // Price all items server-side
  const { items: pricedItems, pricing } = await priceOrder(data.items, data.orderType);

  // If the client sent an estimated total, ask them to confirm when it changed.
  const clientPricing = data.clientPricing;
  if (clientPricing && !data.priceChangeAccepted) {
    const changed =
      clientPricing.subtotal !== pricing.subtotal ||
      clientPricing.deliveryFee !== pricing.deliveryCharges ||
      clientPricing.total !== pricing.total;
    if (changed) {
      throw conflict('Prices have changed since checkout. Please review the updated total.', 'PRICE_CHANGED', {
        serverPricing: pricing,
      });
    }
  }

  // Build request hash for idempotency comparison
  const requestHash = hashOrderRequest({
    orderType: data.orderType,
    customer: { name: data.customer.name.trim(), phone, altPhone },
    address: data.address || null,
    pickupInstructions: data.pickupInstructions || null,
    orderInstructions: data.orderInstructions || null,
    paymentMethod: data.paymentMethod,
    items: data.items,
  });

  // Check idempotency
  if (data.idempotencyKey) {
    const existing = await Order.findOne({ idempotencyKey: data.idempotencyKey });
    if (existing) {
      if (existing.requestHash === requestHash) {
        // Same request retried - return existing order
        return { order: existing, isDuplicate: true };
      }
      throw conflict(
        'This request was already processed with different data',
        'IDEMPOTENCY_CONFLICT'
      );
    }
  }

  // Generate unique order ID with collision handling
  let orderId;
  let attempts = 0;
  do {
    orderId = generateOrderId();
    const exists = await Order.findOne({ orderId });
    if (!exists) break;
    attempts++;
  } while (attempts < MAX_ORDER_ID_ATTEMPTS);

  if (attempts >= MAX_ORDER_ID_ATTEMPTS) {
    throw new Error('Failed to generate unique order ID');
  }

  // Build order document
  const order = new Order({
    orderId,
    idempotencyKey: data.idempotencyKey || null,
    requestHash,
    customer: {
      name: data.customer.name.trim(),
      phone,
      altPhone,
    },
    orderType: data.orderType,
    address: data.orderType === 'delivery' ? {
      city: data.address.city.trim(),
      area: data.address.area.trim(),
      houseNumber: data.address.houseNumber.trim(),
      street: (data.address.street || '').trim(),
      landmark: (data.address.landmark || '').trim(),
      deliveryInstructions: (data.address.deliveryInstructions || '').trim(),
    } : null,
    pickupInstructions: data.orderType === 'takeaway'
      ? (data.pickupInstructions || '').trim() || null
      : null,
    orderInstructions: (data.orderInstructions || '').trim() || null,
    paymentMethod: data.paymentMethod,
    paymentStatus: 'pending',
    items: pricedItems,
    pricing,
    status: 'Pending',
    statusHistory: [{ status: 'Pending', note: 'Order created' }],
  });

  try {
    await order.save();
  } catch (error) {
    // Handle duplicate idempotency key race condition
    if (error.code === 11000 && data.idempotencyKey) {
      const existing = await Order.findOne({ idempotencyKey: data.idempotencyKey });
      if (existing && existing.requestHash === requestHash) {
        return { order: existing, isDuplicate: true };
      }
      if (existing) {
        throw conflict('This request was already processed with different data', 'IDEMPOTENCY_CONFLICT');
      }
    }
    // Handle duplicate order ID race condition - retry once
    if (error.code === 11000 && error.keyPattern?.orderId) {
      return createOrder(data);
    }
    throw error;
  }

  return { order, isDuplicate: false };
};

/**
 * Update order status with transition validation.
 */
export const updateOrderStatus = async (orderId, newStatus, note = '', cancellationReason = null) => {
  const order = await Order.findById(orderId);
  if (!order) {
    throw badRequest('Order not found');
  }

  const { ORDER_STATUS_TRANSITIONS } = await import('../models/Order.js');
  const allowed = ORDER_STATUS_TRANSITIONS[order.status] || [];

  if (!allowed.includes(newStatus)) {
    throw badRequest(
      `Cannot transition from "${order.status}" to "${newStatus}". Allowed: ${allowed.join(', ') || 'none'}`
    );
  }

  order.status = newStatus;
  order.statusHistory.push({
    status: newStatus,
    note: note || `Status changed to ${newStatus}`,
    changedAt: new Date(),
  });

  if (newStatus === 'Cancelled') {
    order.cancellationReason = cancellationReason || note || 'Cancelled by admin';
  }

  await order.save();
  return order;
};
