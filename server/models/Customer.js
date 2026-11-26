const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  customerId: {
    type: String,
    unique: true,
    required: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
  },
  phone: {
    type: String,
    required: true,
    trim: true,
  },
  addresses: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Address'
  }],
  preferredService: {
    type: String,
    default: 'Wash and Fold',
  },
  detergentPreference: {
    type: String,
    enum: ['Standard Hypoallergenic', 'Fragrance-Free / Sensitive', 'Organic Eco-Friendly', 'Heavy Duty Stain Removal', 'Lavender Fresh'],
    default: 'Standard Hypoallergenic',
  },
  specialInstructions: {
    type: String,
    default: '',
  },
  orderCount: {
    type: Number,
    default: 0,
  },
  totalSpent: {
    type: Number,
    default: 0,
  },
  outstandingBalance: {
    type: Number,
    default: 0,
  },
  loyaltyPoints: {
    type: Number,
    default: 0,
  },
  isFrequent: {
    type: Boolean,
    default: false,
  },
  isActive: {
    type: Boolean,
    default: true,
  }
}, { timestamps: true });

module.exports = mongoose.model('Customer', customerSchema);
