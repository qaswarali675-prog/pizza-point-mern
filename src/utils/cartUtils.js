// Cart utility functions and constants

export const MAX_QUANTITY = 20;
export const DELIVERY_FEE = 150;
export const STORAGE_KEY = 'pizza-point-cart-v1';

/**
 * Generate a unique configuration key for a product selection.
 * Items with the same configKey represent identical configurations
 * and should be merged (quantity increased) rather than duplicated.
 */
export const generateConfigKey = (selection) => {
  const parts = [];

  if (selection.type === 'deal') {
    parts.push(`deal-${selection.dealId}`);
  } else {
    parts.push(`product-${selection.productId}`);
    if (selection.selectedSize) parts.push(`size-${selection.selectedSize}`);
    if (selection.selectedCrust) parts.push(`crust-${selection.selectedCrust}`);
    if (selection.selectedAddOns && selection.selectedAddOns.length > 0) {
      const sortedAddOns = [...selection.selectedAddOns].sort();
      parts.push(`addons-${sortedAddOns.join('+')}`);
    }
    const instructions = (selection.specialInstructions || '').trim().toLowerCase();
    if (instructions) parts.push(`notes-${instructions}`);
  }

  return parts.join('|');
};

/**
 * Generate a unique cart item ID from the config key.
 */
export const generateCartItemId = (configKey) => {
  return `cart-${configKey}`;
};

/**
 * Calculate item total price.
 */
export const calculateItemTotal = (unitPrice, quantity) => {
  return Math.max(0, unitPrice) * Math.max(1, quantity);
};

/**
 * Calculate cart subtotal from items.
 */
export const calculateSubtotal = (items) => {
  return items.reduce((sum, item) => sum + (item.totalPrice || 0), 0);
};

/**
 * Calculate total quantity across all items.
 */
export const calculateTotalItems = (items) => {
  return items.reduce((sum, item) => sum + (item.quantity || 0), 0);
};

/**
 * Calculate delivery fee based on order type and cart contents.
 */
export const calculateDeliveryFee = (items, orderType, deliveryCharges = DELIVERY_FEE) => {
  if (!items || items.length === 0) return 0;
  if (orderType === 'takeaway') return 0;
  return Math.max(0, deliveryCharges);
};

/**
 * Calculate deal savings (original price minus deal price) for deal items.
 */
export const calculateDealSavings = (items) => {
  return items.reduce((sum, item) => {
    if (item.type === 'deal' && item.originalPrice && item.unitPrice) {
      return sum + (item.originalPrice - item.unitPrice) * item.quantity;
    }
    return sum;
  }, 0);
};

/**
 * Calculate final total: subtotal + delivery charges.
 * Note: Deal items already store their discounted price as unitPrice,
 * so discounts are inherently applied in the subtotal. Savings are
 * display-only and must NOT be subtracted again.
 */
export const calculateFinalTotal = (items, orderType, deliveryCharges = DELIVERY_FEE) => {
  const subtotal = calculateSubtotal(items);
  const deliveryFee = calculateDeliveryFee(items, orderType, deliveryCharges);
  return Math.max(0, subtotal + deliveryFee);
};

/**
 * Validate and sanitize a cart item loaded from storage.
 */
export const validateCartItem = (item) => {
  if (!item || typeof item !== 'object') return null;
  if (!item.cartItemId || !item.name || !item.unitPrice) return null;
  if (typeof item.quantity !== 'number' || item.quantity < 1) return null;

  return {
    ...item,
    quantity: Math.min(item.quantity, MAX_QUANTITY),
    unitPrice: Math.max(0, item.unitPrice),
    totalPrice: calculateItemTotal(item.unitPrice, Math.min(item.quantity, MAX_QUANTITY)),
  };
};

/**
 * Validate and sanitize the entire cart state from storage.
 */
export const validateCartState = (state) => {
  if (!state || typeof state !== 'object') {
    return { items: [], orderType: 'delivery' };
  }

  const items = Array.isArray(state.items)
    ? state.items.map(validateCartItem).filter(Boolean)
    : [];

  const orderType = state.orderType === 'takeaway' ? 'takeaway' : 'delivery';

  return { items, orderType };
};
