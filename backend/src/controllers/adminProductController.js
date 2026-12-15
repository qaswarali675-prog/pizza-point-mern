import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { Order } from '../models/Order.js';
import { notFound, badRequest } from '../utils/errors.js';
import { sendSuccess } from '../utils/response.js';
import { escapeRegExp } from '../utils/string.js';

// GET /api/v1/admin/products - all products with filters
export const getAllProducts = async (req, res, next) => {
  try {
    const { category, available, search, page = 1, limit = 50 } = req.query;
    const filter = {};

    if (category) {
      const cat = await Category.findOne({ slug: category });
      if (cat) filter.category = cat._id;
    }
    if (available === 'true') filter.available = true;
    if (available === 'false') filter.available = false;
    if (search) {
      const term = escapeRegExp(search);
      filter.$or = [
        { name: { $regex: term, $options: 'i' } },
        { description: { $regex: term, $options: 'i' } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .sort({ displayOrder: 1, name: 1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(filter),
    ]);

    sendSuccess(res, {
      products,
      pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
    }, 'Products retrieved');
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/admin/products/:id
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name slug')
      .lean();
    if (!product) throw notFound('Product not found');
    sendSuccess(res, product, 'Product retrieved');
  } catch (error) {
    next(error);
  }
};

// POST /api/v1/admin/products
export const createProduct = async (req, res, next) => {
  try {
    const { category, ...rest } = req.body;

    // Resolve category and set slug
    const cat = await Category.findById(category);
    if (!cat) throw badRequest('Invalid category');

    const product = await Product.create({
      ...rest,
      category: cat._id,
      categorySlug: cat.slug,
    });

    sendSuccess(res, product, 'Product created', 201);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/v1/admin/products/:id
export const updateProduct = async (req, res, next) => {
  try {
    const { category, ...rest } = req.body;
    const updateData = { ...rest };

    if (category) {
      const cat = await Category.findById(category);
      if (!cat) throw badRequest('Invalid category');
      updateData.category = cat._id;
      updateData.categorySlug = cat.slug;
    }

    const product = await Product.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!product) throw notFound('Product not found');

    sendSuccess(res, product, 'Product updated');
  } catch (error) {
    next(error);
  }
};

// DELETE /api/v1/admin/products/:id - soft delete if referenced by orders
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) throw notFound('Product not found');

    // Check if referenced in orders
    const orderCount = await Order.countDocuments({ 'items.productId': product._id });
    if (orderCount > 0) {
      product.available = false;
      await product.save();
      sendSuccess(res, product, 'Product deactivated (referenced by orders)');
    } else {
      await Product.findByIdAndDelete(req.params.id);
      sendSuccess(res, null, 'Product deleted');
    }
  } catch (error) {
    next(error);
  }
};
