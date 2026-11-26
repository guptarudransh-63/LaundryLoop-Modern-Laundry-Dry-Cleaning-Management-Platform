const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema({
  deliveryId: {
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
  address: {
    type: Object,
    required: true,
  },
  scheduledDate: {
    type: Date,
    required: true,
  },
  timeSlot: {
    type: String,
    enum: [
      '08:00 AM - 10:00 AM',
      '10:00 AM - 12:00 PM',
      '12:00 PM - 02:00 PM',
      '02:00 PM - 04:00 PM',
      '04:00 PM - 06:00 PM',
      '06:00 PM - 08:00 PM'
    ],
    default: '02:00 PM - 04:00 PM',
  },
  status: {
    type: String,
    enum: ['Pending', 'Assigned', 'Out for Delivery', 'Delivered', 'Failed', 'Partial'],
    default: 'Pending',
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Staff',
  },
  deliveryOtp: {
    type: String,
    default: () => Math.floor(1000 + Math.random() * 9000).toString(),
  },
  isOtpVerified: {
    type: Boolean,
    default: false,
  },
  customerConfirmation: {
    confirmed: { type: Boolean, default: false },
    recipientName: { type: String, default: '' },
    relation: { type: String, default: 'Self' },
    timestamp: { type: Date },
  },
  codAmount: {
    type: Number,
    default: 0,
  },
  codCollected: {
    type: Boolean,
    default: false,
  },
  codPaymentMode: {
    type: String,
    enum: ['Cash', 'UPI', 'Card', 'Not Applicable'],
    default: 'Not Applicable',
  },
  failureReason: {
    type: String,
    default: '',
  },
  notes: {
    type: String,
    default: '',
  },
  deliveredAt: {
    type: Date,
  }
}, { timestamps: true });

module.exports = mongoose.model('Delivery', deliverySchema);
