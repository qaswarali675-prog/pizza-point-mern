import { Router } from 'express';
import mongoose from 'mongoose';
import { getCategories, getCategoryBySlug } from '../controllers/categoryController.js';
import { getProducts, getProductBySlug, getProductById } from '../controllers/productController.js';
import { getDeals, getDealBySlug, getDealById } from '../controllers/dealController.js';
import { getPublicSettings } from '../controllers/settingsController.js';
import { placeOrder, validateCart } from '../controllers/orderController.js';
import { validate } from '../middleware/validate.js';
import { orderLimiter } from '../middleware/rateLimit.js';
import {
  createOrderValidations,
  validateCartValidations,
  productQueryValidations,
  dealQueryValidations,
  categoryParamValidations,
  productSlugParamValidations,
  dealSlugParamValidations,
} from '../validators/orderValidator.js';

const router = Router();

// Health check
router.get('/health', async (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.json({
    success: true,
    message: 'API is running',
    data: {
      status: 'ok',
      database: dbStatus,
      timestamp: new Date().toISOString(),
    },
  });
});

// Categories
router.get('/categories', getCategories);
router.get('/categories/:slug', validate(categoryParamValidations), getCategoryBySlug);

// Products
router.get('/products', validate(productQueryValidations), getProducts);
router.get('/products/id/:id', getProductById);
router.get('/products/:slug', validate(productSlugParamValidations), getProductBySlug);

// Deals
router.get('/deals', validate(dealQueryValidations), getDeals);
router.get('/deals/id/:id', getDealById);
router.get('/deals/:slug', validate(dealSlugParamValidations), getDealBySlug);

// Settings (public)
router.get('/settings/public', getPublicSettings);

// Cart validation
router.post('/cart/validate', validate(validateCartValidations), validateCart);

// Orders (guest checkout)
router.post('/orders', orderLimiter, validate(createOrderValidations), placeOrder);

export default router;
