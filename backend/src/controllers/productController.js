import { Product } from '../models/Product.js';
import { notFound } from '../utils/errors.js';
import { sendSuccess } from '../utils/response.js';
import { escapeRegExp } from '../utils/string.js';

// GET /api/v1/products - list with filtering, search, sort, pagination
export const getProducts = async (req, res, next) => {
  try {
    const {
      category,
      search,
      sort = 'default',
      featured,
      popular,
      available = 'true',
      page = 1,
      limit = 50,
    } = req.query;

    const filter = {};

    if (category && category !== 'all') {
      filter.categorySlug = category;
    }
    if (featured === 'true') filter.featured = true;
    if (popular === 'true') filter.popular = true;
    if (available === 'true') filter.available = true;
    if (available === 'false') filter.available = false;
    // 'all' -> no availability filter

    if (search && search.trim()) {
      const term = escapeRegExp(search.trim());
      filter.$or = [
        { name: { $regex: term, $options: 'i' } },
        { description: { $regex: term, $options: 'i' } },
      ];
    }

    // Sorting
    let sortObj = { displayOrder: 1, name: 1 };
    switch (sort) {
      case 'price-asc':
        sortObj = { basePrice: 1 };
        break;
      case 'price-desc':
        sortObj = { basePrice: -1 };
        break;
      case 'name-asc':
        sortObj = { name: 1 };
        break;
      case 'name-desc':
        sortObj = { name: -1 };
        break;
      case 'popular':
        sortObj = { popular: -1, displayOrder: 1 };
        break;
      default:
        sortObj = { displayOrder: 1, name: 1 };
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter).sort(sortObj).skip(skip).limit(limitNum).lean(),
      Product.countDocuments(filter),
    ]);

    sendSuccess(res, {
      products,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    }, 'Products retrieved');
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/products/:slug - single product
export const getProductBySlug = async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug }).lean();
    if (!product) {
      throw notFound('Product not found');
    }
    sendSuccess(res, product, 'Product retrieved');
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/products/id/:id - by legacy numeric ID (for cart/edit links)
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findOne({ id: parseInt(req.params.id, 10) }).lean();
    if (!product) {
      throw notFound('Product not found');
    }
    sendSuccess(res, product, 'Product retrieved');
  } catch (error) {
    next(error);
  }
};
