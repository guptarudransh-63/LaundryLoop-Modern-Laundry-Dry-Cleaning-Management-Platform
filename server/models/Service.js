const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Service name is required'],
    trim: true,
  },
  category: {
    type: String,
    enum: [
      'Wash & Fold',
      'Dry Cleaning',
      'Wash & Iron',
      'Ironing Only',
      'Premium Garment Care',
      'Express Service',
      'Bulk Laundry',
      'Household & Linens',
      'Shoe & Bag Spa'
    ],
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  pricingModel: {
    type: String,
    enum: ['per_kg', 'per_item'],
    required: true,
    default: 'per_item',
  },
  unitPrice: {
    type: Number,
    required: true,
  },
  minQuantity: {
    type: Number,
    default: 1,
  },
  minWeight: {
    type: Number,
    default: 0,
  },
  turnaroundHours: {
    type: Number,
    default: 48,
  },
  expressSurchargePercent: {
    type: Number,
    default: 25,
  },
  taxRate: {
    type: Number,
    default: 18, // 18% GST/VAT
  },
  icon: {
    type: String,
    default: 'Shirt',
  },
  isActive: {
    type: Boolean,
    default: true,
  }
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);
