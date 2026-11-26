const mongoose = require('mongoose');

const pickupSchema = new mongoose.Schema({
  pickupId: {
    type: String,
    required: true,
    unique: true,
  },
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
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
    required: true,
  },
  serviceType: {
    type: String,
    default: 'Wash and Fold',
  },
  status: {
    type: String,
    enum: ['Scheduled', 'Assigned', 'In Transit', 'Completed', 'Failed', 'Cancelled'],
    default: 'Scheduled',
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Staff',
  },
  failureReason: {
    type: String,
    default: '',
  },
  notes: {
    type: String,
    default: '',
  },
  estimatedItemsCount: {
    type: Number,
    default: 1,
  },
  recurring: {
    isRecurring: { type: Boolean, default: false },
    frequency: { type: String, enum: ['Weekly', 'Bi-weekly', 'Monthly', 'None'], default: 'None' },
  },
  completedAt: {
    type: Date,
  }
}, { timestamps: true });

module.exports = mongoose.model('Pickup', pickupSchema);
