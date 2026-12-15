import mongoose from 'mongoose';

const includedItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    productId: {
      type: Number, // legacy product id
      default: null,
    },
    sizeId: {
      type: String,
      default: null,
    },
    quantity: {
      type: Number,
      default: 1,
      min: 1,
    },
  },
  { _id: false }
);

const dealSchema = new mongoose.Schema(
  {
    // Legacy numeric ID matching the original frontend static data (1-5)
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
      required: [true, 'Deal name is required'],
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
    includedItems: {
      type: [includedItemSchema],
      default: [],
    },
    originalPrice: {
      type: Number,
      required: [true, 'Original price is required'],
      min: [0, 'Price cannot be negative'],
    },
    dealPrice: {
      type: Number,
      required: [true, 'Deal price is required'],
      min: [0, 'Price cannot be negative'],
      validate: {
        validator: function (value) {
          return value <= this.originalPrice;
        },
        message: 'Deal price cannot exceed original price',
      },
    },
    available: {
      type: Boolean,
      default: true,
      index: true,
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    startsAt: {
      type: Date,
      default: null,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Check if deal is currently active (available + within date range)
dealSchema.methods.isActive = function () {
  if (!this.available) return false;
  const now = new Date();
  if (this.startsAt && now < this.startsAt) return false;
  if (this.expiresAt && now > this.expiresAt) return false;
  return true;
};

// Serialize to the shape the frontend expects
// items = array of display strings derived from includedItems
dealSchema.methods.toJSON = function () {
  const obj = this.toObject();
  obj.items = (obj.includedItems || []).map((i) => i.name);
  delete obj.includedItems;
  delete obj.__v;
  return obj;
};

dealSchema.index({ available: 1, featured: 1 });

export const Deal = mongoose.model('Deal', dealSchema);
