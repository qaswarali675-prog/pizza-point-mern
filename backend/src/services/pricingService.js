import mongoose from 'mongoose';
import { Product } from '../models/Product.js';
import { Deal } from '../models/Deal.js';
import { ShopSettings } from '../models/ShopSettings.js';
import { badRequest } from '../utils/errors.js';

/**
 * Authoritative pricing service.
 * NEVER trusts frontend-supplied prices.
 * All prices are integer PKR amounts.
 */

const MAX_ADD_ONS = 20;

const findByPublicId = async (model, publicId) => {
  if (publicId === undefined || publicId === null || publicId === '') return null;

  if (typeof publicId === 'number' || /^\d+$/.test(String(publicId))) {
    return model.findOne({ id: Number(publicId) });
  }

  if (mongoose.isValidObjectId(publicId)) {
    return model.findOne({ _id: publicId });
  }

  return null;
};

/**
 * Calculate unit price for a product with selected options.
 * Unit Price = Variant/Size Price + Crust Charge + Add-on Charges
 */
const calculateProductUnitPrice = (product, sizeId, crustId, addOnIds) => {
  let price = product.basePrice;

  // Size variant price (if product has sizes, a valid size is required)
  if (product.sizes && product.sizes.length > 0) {
    if (!sizeId) {
      throw badRequest(`Size selection is required for ${product.name}`);
    }
    const size = product.sizes.find((s) => s.id === sizeId);
    if (!size) {
      throw badRequest(`Invalid size "${sizeId}" for ${product.name}`);
    }
    if (size.available === false) {
      throw badRequest(`Size "${size.name}" is unavailable for ${product.name}`);
    }
    price = size.price;
  } else if (sizeId) {
    throw badRequest(`${product.name} does not offer size options`);
  }

  // Crust charge
  if (crustId) {
    if (!product.crusts || product.crusts.length === 0) {
      throw badRequest(`${product.name} does not offer crust options`);
    }
    const crust = product.crusts.find((c) => c.id === crustId);
    if (!crust) {
      throw badRequest(`Invalid crust "${crustId}" for ${product.name}`);
    }
    if (crust.available === false) {
      throw badRequest(`Crust "${crust.name}" is unavailable for ${product.name}`);
    }
    price += crust.price;
  }

  // Add-on charges
  if (addOnIds && addOnIds.length > 0) {
    if (addOnIds.length > MAX_ADD_ONS) {
      throw badRequest(`Too many add-ons for ${product.name}`);
    }
    // Prevent duplicates
    const uniqueIds = [...new Set(addOnIds)];
    if (uniqueIds.length !== addOnIds.length) {
      throw badRequest(`Duplicate add-ons are not allowed for ${product.name}`);
    }

    if (!product.addOns || product.addOns.length === 0) {
      throw badRequest(`${product.name} does not offer add-ons`);
    }

    for (const addOnId of addOnIds) {
      const addOn = product.addOns.find((a) => a.id === addOnId);
      if (!addOn) {
        throw badRequest(`Invalid add-on "${addOnId}" for ${product.name}`);
      }
      if (addOn.available === false) {
        throw badRequest(`Add-on "${addOn.name}" is unavailable for ${product.name}`);
      }
      price += addOn.price;
    }
  }

  if (price < 0 || !Number.isFinite(price)) {
    throw badRequest(`Invalid price calculated for ${product.name}`);
  }

  return price;
};

/**
 * Resolve a single order item against the database and calculate its price.
 * Returns the priced item snapshot.
 */
export const priceOrderItem = async (item) => {
  if (item.type === 'product') {
    const product = await findByPublicId(Product, item.productId);
    if (!product) {
      throw badRequest(`Product not found (ID: ${item.productId})`);
    }
    if (!product.available) {
      throw badRequest(`${product.name} is currently unavailable`);
    }

    const unitPrice = calculateProductUnitPrice(
      product,
      item.size || null,
      item.crust || null,
      item.addOns || []
    );

    // Resolve option snapshots
    const sizeDetails = item.size && product.sizes
      ? product.sizes.find((s) => s.id === item.size)
      : null;
    const crustDetails = item.crust && product.crusts
      ? product.crusts.find((c) => c.id === item.crust)
      : null;
    const addOnDetails = (item.addOns || [])
      .map((id) => product.addOns?.find((a) => a.id === id))
      .filter(Boolean);

    return {
      type: 'product',
      productId: product._id,
      dealId: null,
      name: product.name,
      image: product.image || '',
      slug: product.slug,
      size: sizeDetails
        ? { id: sizeDetails.id, name: sizeDetails.name, inches: sizeDetails.inches, price: sizeDetails.price }
        : null,
      crust: crustDetails
        ? { id: crustDetails.id, name: crustDetails.name, price: crustDetails.price }
        : null,
      addOns: addOnDetails.map((a) => ({ id: a.id, name: a.name, price: a.price })),
      dealItems: null,
      quantity: item.quantity,
      specialInstructions: (item.specialInstructions || '').trim().slice(0, 200),
      unitPrice,
      itemTotal: unitPrice * item.quantity,
    };
  }

  if (item.type === 'deal') {
    const deal = await findByPublicId(Deal, item.dealId);
    if (!deal) {
      throw badRequest(`Deal not found (ID: ${item.dealId})`);
    }
    if (!deal.isActive()) {
      throw badRequest(`${deal.name} is currently unavailable`);
    }

    const unitPrice = deal.dealPrice;
    const originalPrice = deal.originalPrice;

    return {
      type: 'deal',
      productId: null,
      dealId: deal._id,
      name: deal.name,
      image: deal.image || '',
      slug: deal.slug,
      size: null,
      crust: null,
      addOns: [],
      dealItems: (deal.includedItems || []).map((i) => i.name),
      quantity: item.quantity,
      specialInstructions: '',
      unitPrice,
      itemTotal: unitPrice * item.quantity,
      originalPrice,
    };
  }

  throw badRequest(`Invalid item type: ${item.type}`);
};

/**
 * Price all items in an order and compute totals.
 * Returns { items, pricing } with authoritative server-side prices.
 */
export const priceOrder = async (items, orderType) => {
  if (!items || items.length === 0) {
    throw badRequest('Order must contain at least one item');
  }

  const pricedItems = [];
  for (const item of items) {
    pricedItems.push(await priceOrderItem(item));
  }

  const subtotal = pricedItems.reduce((sum, i) => sum + i.itemTotal, 0);
  const totalQuantity = pricedItems.reduce((sum, i) => sum + i.quantity, 0);

  // Deal savings = sum of (originalPrice - dealPrice) * quantity for deal items
  const discount = pricedItems.reduce((sum, i) => {
    if (i.type === 'deal' && i.originalPrice) {
      return sum + (i.originalPrice - i.unitPrice) * i.quantity;
    }
    return sum;
  }, 0);

  // Delivery charges from settings
  const settings = await ShopSettings.getSettings();
  let deliveryCharges = 0;
  if (orderType === 'delivery') {
    if (!settings.deliveryEnabled) {
      throw badRequest('Delivery is currently unavailable');
    }
    deliveryCharges = settings.deliveryCharges;
  }

  // Minimum order check (applies to subtotal before delivery)
  if (settings.minimumOrderAmount > 0 && subtotal < settings.minimumOrderAmount) {
    throw badRequest(
      `Minimum order amount is Rs. ${settings.minimumOrderAmount}. Your subtotal is Rs. ${subtotal}.`,
      { minimumOrderAmount: settings.minimumOrderAmount, subtotal }
    );
  }

  // Deal prices are already discounted in itemTotal. `discount` is informational
  // savings versus the original price and must not be subtracted again.
  const total = subtotal + deliveryCharges;

  if (total < 0) {
    throw badRequest('Invalid order total');
  }

  return {
    items: pricedItems,
    pricing: {
      currency: settings.currency || 'PKR',
      totalQuantity,
      subtotal,
      discount,
      deliveryCharges,
      total,
    },
  };
};

/**
 * Validate cart items against current database state (for cart page / checkout pre-check).
 * Returns per-item status without throwing.
 */
export const validateCartItems = async (items) => {
  const results = [];

  for (const item of items) {
    try {
      const priced = await priceOrderItem(item);
      results.push({
        cartItemId: item.cartItemId || null,
        type: item.type,
        productId: item.productId || item.dealId || null,
        name: priced.name,
        status: 'available',
        unitPrice: priced.unitPrice,
        itemTotal: priced.itemTotal,
      });
    } catch (error) {
      results.push({
        cartItemId: item.cartItemId || null,
        type: item.type,
        productId: item.productId || item.dealId || null,
        name: item.name || 'Unknown item',
        status: 'unavailable',
        error: error.message,
      });
    }
  }

  return results;
};
