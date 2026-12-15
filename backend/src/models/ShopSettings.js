import mongoose from 'mongoose';

const shopSettingsSchema = new mongoose.Schema(
  {
    shopName: {
      type: String,
      default: 'Pizza Point',
      trim: true,
    },
    contactPhone: {
      type: String,
      default: '',
      trim: true,
    },
    email: {
      type: String,
      default: '',
      trim: true,
      lowercase: true,
    },
    address: {
      type: String,
      default: '',
      trim: true,
    },
    openingHours: {
      type: String,
      default: '',
      trim: true,
    },
    deliveryEnabled: {
      type: Boolean,
      default: true,
    },
    takeawayEnabled: {
      type: Boolean,
      default: true,
    },
    deliveryCharges: {
      type: Number,
      default: 150,
      min: 0,
    },
    minimumOrderAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    currency: {
      type: String,
      default: 'PKR',
    },
    orderingEnabled: {
      type: Boolean,
      default: true,
    },
    deliveryAreas: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

// Singleton pattern - only one settings document
shopSettingsSchema.statics.getSettings = async function () {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

export const ShopSettings = mongoose.model('ShopSettings', shopSettingsSchema);
