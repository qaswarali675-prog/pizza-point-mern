import { Category } from '../models/Category.js';
import { notFound } from '../utils/errors.js';
import { sendSuccess } from '../utils/response.js';

// GET /api/v1/categories - list active categories
export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true })
      .sort({ displayOrder: 1, name: 1 })
      .lean();

    sendSuccess(res, categories, 'Categories retrieved');
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/categories/:slug - single category
export const getCategoryBySlug = async (req, res, next) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug, isActive: true }).lean();
    if (!category) {
      throw notFound('Category not found');
    }
    sendSuccess(res, category, 'Category retrieved');
  } catch (error) {
    next(error);
  }
};
