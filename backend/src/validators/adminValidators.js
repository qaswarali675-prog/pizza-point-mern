import { body, param } from 'express-validator';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const categoryCreateValidations = [
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2-60 characters'),
  body('slug').trim().matches(slugRegex).withMessage('Slug must be lowercase alphanumeric with hyphens'),
  body('description').optional({ nullable: true }).trim().isLength({ max: 300 }),
  body('image').optional({ nullable: true }).trim().isLength({ max: 500 }),
  body('displayOrder').optional().isInt({ min: 0 }).toInt(),
  body('isActive').optional().isBoolean().toBoolean(),
];

export const categoryUpdateValidations = [
  param('id').isMongoId().withMessage('Invalid category ID'),
  body('name').optional().trim().isLength({ min: 2, max: 60 }),
  body('slug').optional().trim().matches(slugRegex),
  body('description').optional({ nullable: true }).trim().isLength({ max: 300 }),
  body('image').optional({ nullable: true }).trim().isLength({ max: 500 }),
  body('displayOrder').optional().isInt({ min: 0 }).toInt(),
  body('isActive').optional().isBoolean().toBoolean(),
];

export const productIdParamValidations = [
  param('id').isMongoId().withMessage('Invalid product ID'),
];

export const productCreateValidations = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Name must be 2-120 characters'),
  body('slug').trim().matches(slugRegex).withMessage('Slug must be lowercase alphanumeric with hyphens'),
  body('description').optional({ nullable: true }).trim().isLength({ max: 500 }),
  body('image').optional({ nullable: true }).trim().isLength({ max: 500 }),
  body('alt').optional({ nullable: true }).trim().isLength({ max: 200 }),
  body('badge').optional({ nullable: true }).trim().isLength({ max: 50 }),
  body('category').isMongoId().withMessage('Valid category ID is required'),
  body('basePrice').isInt({ min: 0 }).withMessage('Base price must be a non-negative integer'),
  body('sizes').optional().isArray(),
  body('crusts').optional().isArray(),
  body('addOns').optional().isArray(),
  body('available').optional().isBoolean().toBoolean(),
  body('popular').optional().isBoolean().toBoolean(),
  body('featured').optional().isBoolean().toBoolean(),
  body('hasCustomization').optional().isBoolean().toBoolean(),
  body('displayOrder').optional().isInt({ min: 0 }).toInt(),
];

export const productUpdateValidations = [
  param('id').isMongoId().withMessage('Invalid product ID'),
  body('name').optional().trim().isLength({ min: 2, max: 120 }),
  body('slug').optional().trim().matches(slugRegex),
  body('description').optional({ nullable: true }).trim().isLength({ max: 500 }),
  body('image').optional({ nullable: true }).trim().isLength({ max: 500 }),
  body('alt').optional({ nullable: true }).trim().isLength({ max: 200 }),
  body('badge').optional({ nullable: true }).trim().isLength({ max: 50 }),
  body('category').optional().isMongoId(),
  body('basePrice').optional().isInt({ min: 0 }),
  body('sizes').optional().isArray(),
  body('crusts').optional().isArray(),
  body('addOns').optional().isArray(),
  body('available').optional().isBoolean().toBoolean(),
  body('popular').optional().isBoolean().toBoolean(),
  body('featured').optional().isBoolean().toBoolean(),
  body('hasCustomization').optional().isBoolean().toBoolean(),
  body('displayOrder').optional().isInt({ min: 0 }).toInt(),
];

export const dealCreateValidations = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Name must be 2-120 characters'),
  body('slug').trim().matches(slugRegex).withMessage('Slug must be lowercase alphanumeric with hyphens'),
  body('description').optional({ nullable: true }).trim().isLength({ max: 500 }),
  body('image').optional({ nullable: true }).trim().isLength({ max: 500 }),
  body('alt').optional({ nullable: true }).trim().isLength({ max: 200 }),
  body('badge').optional({ nullable: true }).trim().isLength({ max: 50 }),
  body('includedItems').optional().isArray(),
  body('originalPrice').isInt({ min: 0 }).withMessage('Original price must be a non-negative integer'),
  body('dealPrice').isInt({ min: 0 }).withMessage('Deal price must be a non-negative integer'),
  body('available').optional().isBoolean().toBoolean(),
  body('featured').optional().isBoolean().toBoolean(),
  body('startsAt').optional({ nullable: true }).isISO8601(),
  body('expiresAt').optional({ nullable: true }).isISO8601(),
];

export const dealUpdateValidations = [
  param('id').isMongoId().withMessage('Invalid deal ID'),
  body('name').optional().trim().isLength({ min: 2, max: 120 }),
  body('slug').optional().trim().matches(slugRegex),
  body('description').optional({ nullable: true }).trim().isLength({ max: 500 }),
  body('image').optional({ nullable: true }).trim().isLength({ max: 500 }),
  body('alt').optional({ nullable: true }).trim().isLength({ max: 200 }),
  body('badge').optional({ nullable: true }).trim().isLength({ max: 50 }),
  body('includedItems').optional().isArray(),
  body('originalPrice').optional().isInt({ min: 0 }),
  body('dealPrice').optional().isInt({ min: 0 }),
  body('available').optional().isBoolean().toBoolean(),
  body('featured').optional().isBoolean().toBoolean(),
  body('startsAt').optional({ nullable: true }).isISO8601(),
  body('expiresAt').optional({ nullable: true }).isISO8601(),
];

export const orderStatusValidations = [
  param('id').isMongoId().withMessage('Invalid order ID'),
  body('status').isString().isLength({ min: 3, max: 30 }).withMessage('Valid status is required'),
  body('note').optional({ nullable: true }).trim().isLength({ max: 300 }),
  body('cancellationReason').optional({ nullable: true }).trim().isLength({ max: 300 }),
];

export const settingsUpdateValidations = [
  body('shopName').optional().trim().isLength({ min: 2, max: 100 }),
  body('contactPhone').optional({ nullable: true }).trim().isLength({ max: 20 }),
  body('email').optional({ nullable: true }).trim().isEmail().withMessage('Invalid email'),
  body('address').optional({ nullable: true }).trim().isLength({ max: 300 }),
  body('openingHours').optional({ nullable: true }).trim().isLength({ max: 200 }),
  body('deliveryEnabled').optional().isBoolean().toBoolean(),
  body('takeawayEnabled').optional().isBoolean().toBoolean(),
  body('deliveryCharges').optional().isInt({ min: 0 }),
  body('minimumOrderAmount').optional().isInt({ min: 0 }),
  body('currency').optional().isLength({ min: 3, max: 3 }),
  body('orderingEnabled').optional().isBoolean().toBoolean(),
  body('deliveryAreas').optional().isArray(),
];
