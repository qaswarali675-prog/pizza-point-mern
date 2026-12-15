import mongoose from 'mongoose';

export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready for Pickup',
  'Out for Delivery',
  'Completed',
  'Cancelled',
];

export const ORDER_STATUS_TRANSITIONS = {
  Pending: ['Confirmed', 'Cancelled'],
  Confirmed: ['Preparing', 'Cancelled'],
  Preparing: ['Ready for Pickup', 'Out for Delivery', 'Cancelled'],
  'Ready for Pickup': ['Completed', 'Cancelled'],
  'Out for Delivery': ['Completed', 'Cancelled'],
  Completed: [],
  Cancelled: [],
};

const orderItemSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['product', 'deal'],
      required: true,
    },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
    dealId: { type: mongoose.Schema.Types.ObjectId, ref: 'Deal', default: null },
    // Snapshots - preserved even if product/deal changes later
    name: { type: String, required: true },
    image: { type: String, default: '' },
    slug: { type: String, default: '' },
    size: {
      id: String,
      name: String,
      inches: Number,
      price: Number,
    },
    crust: {
      id: String,
      name: String,
      price: Number,
    },
    addOns: [
      {
        id: String,
        name: String,
        price: Number,
      },
    ],
    dealItems: [String],
    quantity: { type: Number, required: true, min: 1, max: 20 },
    specialInstructions: { type: String, default: '', maxlength: 200 },
    unitPrice: { type: Number, required: true, min: 0 },
    itemTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    note: { type: String, default: '' },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    idempotencyKey: {
      type: String,
      unique: true,
      sparse: true,
    },
    requestHash: {
      type: String,
      default: null,
    },

    // Customer
    customer: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true },
      altPhone: { type: String, default: null },
    },

    // Order info
    orderType: {
      type: String,
      enum: ['delivery', 'takeaway'],
      required: true,
    },
    address: {
      city: String,
      area: String,
      houseNumber: String,
      street: String,
      landmark: String,
      deliveryInstructions: String,
    },
    pickupInstructions: { type: String, default: null },
    orderInstructions: { type: String, default: null },
    paymentMethod: {
      type: String,
      enum: ['cash_on_delivery', 'cash_at_pickup'],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'refunded'],
      default: 'pending',
    },

    // Items snapshot
    items: [orderItemSchema],

    // Pricing (authoritative, calculated server-side)
    pricing: {
      currency: { type: String, default: 'PKR' },
      totalQuantity: { type: Number, required: true, min: 0 },
      subtotal: { type: Number, required: true, min: 0 },
      discount: { type: Number, default: 0, min: 0 },
      deliveryCharges: { type: Number, default: 0, min: 0 },
      total: { type: Number, required: true, min: 0 },
    },

    // Status management
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'Pending',
      index: true,
    },
    statusHistory: [statusHistorySchema],
    adminNotes: { type: String, default: '' },
    cancellationReason: { type: String, default: null },
  },
  { timestamps: true }
);

// Initialize status history on creation
orderSchema.pre('save', function (next) {
  if (this.isNew && (!this.statusHistory || this.statusHistory.length === 0)) {
    this.statusHistory = [{ status: this.status || 'Pending', note: 'Order created' }];
  }
  next();
});

orderSchema.index({ createdAt: -1 });
orderSchema.index({ 'customer.phone': 1 });

export const Order = mongoose.model('Order', orderSchema);
