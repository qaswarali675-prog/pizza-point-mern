import mongoose from 'mongoose';

const optionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0, default: 0 },
    available: { type: Boolean, default: true },
    // Optional for sizes
    inches: { type: Number, min: 0 },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    // Legacy numeric ID matching the original frontend static data (1-25)
    id: {
      type: Number,
      unique: true,
      sparse: true,
    },
    slug: {
      type: String,
      required: [true, 'Slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
    alt: {
      type: String,
      trim: true,
      default: '',
    },
    badge: {
      type: String,
      trim: true,
      default: null,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    // Denormalized slug for fast filtering and API serialization
    categorySlug: {
      type: String,
      required: true,
      index: true,
    },
    basePrice: {
      type: Number,
      required: [true, 'Base price is required'],
      min: [0, 'Price cannot be negative'],
    },
    sizes: {
      type: [optionSchema],
      default: [],
    },
    crusts: {
      type: [optionSchema],
      default: [],
    },
    addOns: {
      type: [optionSchema],
      default: [],
    },
    available: {
      type: Boolean,
      default: true,
      index: true,
    },
    popular: {
      type: Boolean,
      default: false,
      index: true,
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    hasCustomization: {
      type: Boolean,
      default: false,
    },
    displayOrder: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

productSchema.index({ categorySlug: 1, available: 1, displayOrder: 1 });
productSchema.index({ name: 'text', description: 'text' });

// Serialize to the shape the frontend expects
productSchema.methods.toJSON = function () {
  const obj = this.toObject();
  obj.category = obj.categorySlug; // frontend uses slug string
  delete obj.categorySlug;
  delete obj.__v;
  return obj;
};

export const Product = mongoose.model('Product', productSchema);
