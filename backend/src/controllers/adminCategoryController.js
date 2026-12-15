import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { notFound } from '../utils/errors.js';
import { sendSuccess } from '../utils/response.js';

// GET /api/v1/admin/categories - all categories (including inactive)
export const getAllCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ displayOrder: 1, name: 1 }).lean();
    sendSuccess(res, categories, 'Categories retrieved');
  } catch (error) {
    next(error);
  }
};

// POST /api/v1/admin/categories
export const createCategory = async (req, res, next) => {
  try {
    const category = await Category.create(req.body);
    sendSuccess(res, category, 'Category created', 201);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/v1/admin/categories/:id
export const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!category) throw notFound('Category not found');
    sendSuccess(res, category, 'Category updated');
  } catch (error) {
    next(error);
  }
};

// DELETE /api/v1/admin/categories/:id - soft delete (deactivate) if products exist
export const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) throw notFound('Category not found');

    // Check if products reference this category
    const productCount = await Product.countDocuments({ category: category._id });
    if (productCount > 0) {
      // Soft delete - deactivate instead
      category.isActive = false;
      await category.save();
      sendSuccess(res, category, 'Category deactivated (has associated products)');
    } else {
      await Category.findByIdAndDelete(req.params.id);
      sendSuccess(res, null, 'Category deleted');
    }
  } catch (error) {
    next(error);
  }
};
