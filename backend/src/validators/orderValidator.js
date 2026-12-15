import { body, param, query } from 'express-validator';
import { normalizePakistaniPhone } from '../utils/phone.js';

const MAX_ORDER_INSTRUCTIONS = 300;
const MAX_ITEM_INSTRUCTIONS = 200;
const MAX_ITEMS = 50;
const MAX_QUANTITY = 20;
const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

// Catalog items may use the legacy numeric id or the MongoDB _id.
const isCatalogId = (value) => {
  if (value === undefined || value === null || value === '') return false;
  if (typeof value === 'number') return Number.isInteger(value) && value > 0;
  const str = String(value);
  if (/^\d+$/.test(str)) return parseInt(str, 10) > 0;
  return OBJECT_ID_REGEX.test(str);
};

const optionalCatalogId = (value) =>
  value === undefined || value === null || value === '' || isCatalogId(value);

export const createOrderValidations = [
  body('idempotencyKey')
    .optional()
    .isString()
    .isLength({ min: 8, max: 100 })
    .withMessage('Invalid idempotency key'),

  body('orderType')
    .isIn(['delivery', 'takeaway'])
    .withMessage('Order type must be delivery or takeaway'),

  body('customer.name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Customer name must be 2-100 characters')
    .matches(/^[\p{L}\p{M}\s'\-.]+$/u)
    .withMessage('Customer name contains invalid characters'),

  body('customer.phone')
    .custom((value) => {
      const normalized = normalizePakistaniPhone(value);
      if (!normalized) {
        throw new Error('Enter a valid Pakistani mobile number (e.g. 03001234567 or +923001234567)');
      }
      return true;
    }),

  body('customer.altPhone')
    .optional({ nullable: true })
    .custom((value) => {
      if (!value || !value.trim()) return true;
      const normalized = normalizePakistaniPhone(value);
      if (!normalized) {
        throw new Error('Alternative phone must be a valid Pakistani mobile number');
      }
      return true;
    }),

  // Delivery address (required for delivery)
  body('address.city')
    .if(body('orderType').equals('delivery'))
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('City is required for delivery'),

  body('address.area')
    .if(body('orderType').equals('delivery'))
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Area is required for delivery'),

  body('address.houseNumber')
    .if(body('orderType').equals('delivery'))
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('House/building number is required for delivery'),

  body('address.street')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 200 })
    .withMessage('Street must be 200 characters or less'),

  body('address.landmark')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 200 })
    .withMessage('Landmark must be 200 characters or less'),

  body('address.deliveryInstructions')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 300 })
    .withMessage('Delivery instructions must be 300 characters or less'),

  body('pickupInstructions')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 300 })
    .withMessage('Pickup instructions must be 300 characters or less'),

  body('orderInstructions')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: MAX_ORDER_INSTRUCTIONS })
    .withMessage(`Order instructions must be ${MAX_ORDER_INSTRUCTIONS} characters or less`),

  body('paymentMethod')
    .isIn(['cash_on_delivery', 'cash_at_pickup'])
    .withMessage('Invalid payment method'),

  body('items')
    .isArray({ min: 1, max: MAX_ITEMS })
    .withMessage(`Order must contain 1-${MAX_ITEMS} items`),

  body('items.*.type')
    .isIn(['product', 'deal'])
    .withMessage('Item type must be product or deal'),

  body('items.*.productId')
    .if(body('items.*.type').equals('product'))
    .custom(isCatalogId)
    .withMessage('Valid product ID is required'),

  body('items.*.dealId')
    .if(body('items.*.type').equals('deal'))
    .custom(isCatalogId)
    .withMessage('Valid deal ID is required'),

  body('items.*.quantity')
    .isInt({ min: 1, max: MAX_QUANTITY })
    .withMessage(`Quantity must be between 1 and ${MAX_QUANTITY}`),

  body('items.*.size')
    .optional({ nullable: true })
    .isString()
    .isLength({ max: 50 }),

  body('items.*.crust')
    .optional({ nullable: true })
    .isString()
    .isLength({ max: 50 }),

  body('items.*.addOns')
    .optional()
    .isArray({ max: 20 })
    .withMessage('Too many add-ons'),

  body('items.*.addOns.*')
    .optional()
    .isString()
    .isLength({ max: 50 }),

  body('items.*.specialInstructions')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: MAX_ITEM_INSTRUCTIONS })
    .withMessage(`Item instructions must be ${MAX_ITEM_INSTRUCTIONS} characters or less`),

  // Client-side estimated pricing (for price-change detection only)
  body('clientPricing.subtotal')
    .optional()
    .isInt({ min: 0 }),
  body('clientPricing.deliveryFee')
    .optional()
    .isInt({ min: 0 }),
  body('clientPricing.total')
    .optional()
    .isInt({ min: 0 }),

  // Flag set by frontend after user accepts updated prices
  body('priceChangeAccepted')
    .optional()
    .isBoolean(),
];

// Cart validation endpoint
export const validateCartValidations = [
  body('items')
    .isArray({ min: 1, max: MAX_ITEMS })
    .withMessage(`Cart must contain 1-${MAX_ITEMS} items`),
  body('items.*.type').isIn(['product', 'deal']),
  body('items.*.productId').optional({ nullable: true }).custom(optionalCatalogId),
  body('items.*.dealId').optional({ nullable: true }).custom(optionalCatalogId),
  body('items.*.quantity').isInt({ min: 1, max: MAX_QUANTITY }),
  body('items.*.size').optional({ nullable: true }).isString(),
  body('items.*.crust').optional({ nullable: true }).isString(),
  body('items.*.addOns').optional({ nullable: true }).isArray({ max: 20 }),
];

export const productQueryValidations = [
  query('category').optional().isString().isLength({ max: 60 }),
  query('search').optional().isString().isLength({ max: 100 }),
  query('sort').optional().isIn(['default', 'price-asc', 'price-desc', 'name-asc', 'name-desc', 'popular']),
  query('featured').optional().isIn(['true', 'false']),
  query('popular').optional().isIn(['true', 'false']),
  query('available').optional().isIn(['true', 'false', 'all']),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
];

export const dealQueryValidations = [
  query('featured').optional().isIn(['true', 'false']),
  query('available').optional().isIn(['true', 'false', 'all']),
];

export const categoryParamValidations = [
  param('slug').isString().isLength({ min: 1, max: 100 }),
];

export const productSlugParamValidations = [
  param('slug').isString().isLength({ min: 1, max: 120 }),
];

export const dealSlugParamValidations = [
  param('slug').isString().isLength({ min: 1, max: 120 }),
];
