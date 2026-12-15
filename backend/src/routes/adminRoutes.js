import { Router } from 'express';
import { protectAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { loginLimiter } from '../middleware/rateLimit.js';
import { loginValidations } from '../validators/authValidator.js';
import {
  categoryCreateValidations,
  categoryUpdateValidations,
  productCreateValidations,
  productUpdateValidations,
  productIdParamValidations,
  dealCreateValidations,
  dealUpdateValidations,
  orderStatusValidations,
  settingsUpdateValidations,
} from '../validators/adminValidators.js';
import { login, getMe, logout, changePassword } from '../controllers/adminAuthController.js';
import {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/adminCategoryController.js';
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/adminProductController.js';
import {
  getAllDeals,
  createDeal,
  updateDeal,
  deleteDeal,
} from '../controllers/adminDealController.js';
import {
  getAllOrders,
  getOrderById,
  updateOrderStatusController,
} from '../controllers/adminOrderController.js';
import {
  getSettings,
  updateSettings,
} from '../controllers/adminSettingsController.js';
import { getDashboardSummary } from '../controllers/dashboardController.js';

const router = Router();

// Auth routes (no protection needed for login)
router.post('/auth/login', loginLimiter, validate(loginValidations), login);
router.get('/auth/me', protectAdmin, getMe);
router.post('/auth/logout', protectAdmin, logout);
router.post('/auth/change-password', protectAdmin, changePassword);

// All routes below require admin authentication
router.use(protectAdmin);

// Categories
router.get('/categories', getAllCategories);
router.post('/categories', validate(categoryCreateValidations), createCategory);
router.patch('/categories/:id', validate(categoryUpdateValidations), updateCategory);
router.delete('/categories/:id', deleteCategory);

// Products
router.get('/products', getAllProducts);
router.get('/products/:id', validate(productIdParamValidations), getProductById);
router.post('/products', validate(productCreateValidations), createProduct);
router.patch('/products/:id', validate(productUpdateValidations), updateProduct);
router.delete('/products/:id', deleteProduct);

// Deals
router.get('/deals', getAllDeals);
router.post('/deals', validate(dealCreateValidations), createDeal);
router.patch('/deals/:id', validate(dealUpdateValidations), updateDeal);
router.delete('/deals/:id', deleteDeal);

// Orders
router.get('/orders', getAllOrders);
router.get('/orders/:id', getOrderById);
router.patch('/orders/:id/status', validate(orderStatusValidations), updateOrderStatusController);

// Settings
router.get('/settings', getSettings);
router.patch('/settings', validate(settingsUpdateValidations), updateSettings);

// Dashboard
router.get('/dashboard/summary', getDashboardSummary);

export default router;
