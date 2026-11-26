const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
  invoiceNumber: {
    type: String,
    required: true,
    unique: true,
  },
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true,
  },
  invoiceDate: {
    type: Date,
    default: Date.now,
  },
  dueDate: {
    type: Date,
    required: true,
  },
  customerDetails: {
    name: String,
    phone: String,
    email: String,
    address: Object,
  },
  businessDetails: {
    name: { type: String, default: 'LaundryLoop Technologies Pvt Ltd' },
    gstin: { type: String, default: '29ABCDE1234F1Z5' },
    address: { type: String, default: '104 Silkboard Boulevard, Tech Park, Metro City 560001' },
    phone: { type: String, default: '+91 98765 43210' },
    email: { type: String, default: 'support@laundryloop.com' },
    website: { type: String, default: 'www.laundryloop.com' },
  },
  items: [{
    description: String,
    quantity: Number,
    rate: Number,
    amount: Number,
  }],
  subtotal: {
    type: Number,
    required: true,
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
  },
  paidAmount: {
    type: Number,
    default: 0,
  },
  balanceDue: {
    type: Number,
    default: 0,
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Partially Paid', 'Paid', 'Refunded'],
    default: 'Pending',
  }
}, { timestamps: true });

module.exports = mongoose.model('Invoice', invoiceSchema);
