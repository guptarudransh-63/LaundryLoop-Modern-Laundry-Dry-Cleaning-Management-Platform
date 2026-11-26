const mongoose = require('mongoose');
const orderItemSchema = require('./OrderItem');

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    required: true,
    unique: true,
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true,
  },
  orderType: {
    type: String,
    enum: [
      'Regular Laundry',
      'Dry Cleaning',
      'Wash and Fold',
      'Ironing Only',
      'Premium Garment Care',
      'Express Service',
      'Bulk Laundry'
    ],
    default: 'Regular Laundry',
  },
  priority: {
    type: String,
    enum: ['Standard', 'Express', 'Urgent'],
    default: 'Standard',
  },
  status: {
    type: String,
    enum: [
      'Order Placed',
      'Pickup Scheduled',
      'Picked Up',
      'Received at Facility',
      'Sorting',
      'Washing',
      'Drying',
      'Ironing',
      'Quality Check',
      'Ready for Delivery',
      'Out for Delivery',
      'Delivered',
      'Cancelled'
    ],
    default: 'Order Placed',
  },
  items: [orderItemSchema],
  totalGarmentsCount: {
    type: Number,
    default: 0,
  },
  totalWeightKg: {
    type: Number,
    default: 0,
  },
  garments: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Garment'
  }],
  pickupAddress: {
    type: Object,
    required: true,
  },
  deliveryAddress: {
    type: Object,
    required: true,
  },
  pickupDate: {
    type: Date,
  },
  pickupTimeSlot: {
    type: String,
    default: '10:00 AM - 12:00 PM',
  },
  estimatedDeliveryDate: {
    type: Date,
  },
  actualDeliveryDate: {
    type: Date,
  },
  subtotal: {
    type: Number,
    required: true,
    default: 0,
  },
  taxRate: {
    type: Number,
    default: 18,
  },
  taxAmount: {
    type: Number,
    default: 0,
  },
  discountAmount: {
    type: Number,
    default: 0,
  },
  couponCode: {
    type: String,
    default: '',
  },
  expressSurcharge: {
    type: Number,
    default: 0,
  },
  deliveryFee: {
    type: Number,
    default: 0,
  },
  totalAmount: {
    type: Number,
    required: true,
    default: 0,
  },
  paidAmount: {
    type: Number,
    default: 0,
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Partially Paid', 'Paid', 'Failed', 'Refunded'],
    default: 'Pending',
  },
  paymentMethod: {
    type: String,
    enum: ['Cash', 'UPI', 'Card', 'Razorpay', 'Wallet', 'Pending'],
    default: 'Pending',
  },
  specialInstructions: {
    type: String,
    default: '',
  },
  qualityCheckPassed: {
    type: Boolean,
    default: false,
  },
  qualityCheckNotes: {
    type: String,
    default: '',
  },
  qrCodeUrl: {
    type: String,
    default: '',
  },
  assignedStaff: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Staff',
  },
  assignedDeliveryPerson: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Staff',
  },
  timeline: [{
    status: { type: String, required: true },
    note: { type: String, default: '' },
    updatedBy: { type: String, default: 'System' },
    timestamp: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

orderSchema.pre('save', function (next) {
  if (this.isModified('items')) {
    this.totalGarmentsCount = this.items.reduce((acc, item) => acc + (item.quantity || 1), 0);
    this.totalWeightKg = this.items.reduce((acc, item) => acc + (item.weightKg || 0), 0);
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
