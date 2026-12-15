import { apiClient } from './apiClient';

// Order service - real backend integration (Phase 06).
// Sends only identifiers and selections - NEVER prices (backend calculates authoritatively).

/**
 * Generate a unique idempotency key for order submission.
 * Reused across retries of the same order attempt.
 */
export const generateIdempotencyKey = () => {
  return `order-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

/**
 * Build the order request payload from cart items and checkout form data.
 * @param {Object} params
 * @param {Array} params.items - cart items
 * @param {string} params.orderType - 'delivery' | 'takeaway'
 * @param {Object} params.formData - checkout form data
 * @param {string} params.paymentMethod - 'cash_on_delivery' | 'cash_at_pickup'
 * @param {string} params.idempotencyKey - unique key for this order attempt
 * @param {boolean} params.priceChangeAccepted - true if user accepted updated prices
 */
export const buildOrderRequest = ({ items, orderType, formData, paymentMethod, idempotencyKey, priceChangeAccepted = false, clientPricing = null }) => {
  const orderItems = items.map((item) => {
    if (item.type === 'deal') {
      return {
        type: 'deal',
        dealId: item.dealId,
        quantity: item.quantity,
      };
    }
    return {
      type: 'product',
      productId: item.productId,
      quantity: item.quantity,
      size: item.size?.id || null,
      crust: item.crust?.id || null,
      addOns: (item.addOns || []).map((a) => a.id),
      specialInstructions: item.specialInstructions || '',
    };
  });

  const request = {
    orderType,
    customer: {
      name: formData.name.trim(),
      phone: formData.phone,
      altPhone: formData.altPhone || null,
    },
    paymentMethod,
    items: orderItems,
    idempotencyKey,
  };

  if (orderType === 'delivery') {
    request.address = {
      city: formData.city.trim(),
      area: formData.area.trim(),
      houseNumber: formData.houseNumber.trim(),
      street: (formData.street || '').trim(),
      landmark: (formData.landmark || '').trim(),
      deliveryInstructions: (formData.deliveryInstructions || '').trim(),
    };
  } else {
    request.pickupInstructions = (formData.pickupInstructions || '').trim() || null;
  }

  if (formData.orderInstructions) {
    request.orderInstructions = formData.orderInstructions.trim();
  }

  if (priceChangeAccepted) {
    request.priceChangeAccepted = true;
  }

  if (clientPricing) {
    request.clientPricing = clientPricing;
  }

  return request;
};

/**
 * Submit order to backend.
 * Returns order data on success.
 * Throws ApiError on failure (including PRICE_CHANGED 409).
 */
export const submitOrder = async (orderRequest) => {
  const res = await apiClient.post('/orders', orderRequest);
  return res.data;
};

/**
 * Validate cart items against backend.
 * Returns { items: [...], allAvailable, unavailableCount }
 */
export const validateCart = async (items) => {
  const cartItems = items.map((item) => {
    const cartItem = {
      type: item.type,
      quantity: item.quantity,
      size: item.size?.id || null,
      crust: item.crust?.id || null,
      addOns: (item.addOns || []).map((a) => a.id),
      cartItemId: item.cartItemId,
    };
    // Only include the relevant ID field to avoid null validation issues
    if (item.type === 'deal') {
      cartItem.dealId = item.dealId;
    } else {
      cartItem.productId = item.productId;
    }
    return cartItem;
  });

  const res = await apiClient.post('/cart/validate', { items: cartItems });
  return res.data;
};

/**
 * Check if the order service is in demo mode (always false now).
 */
export const isDemoMode = () => false;
