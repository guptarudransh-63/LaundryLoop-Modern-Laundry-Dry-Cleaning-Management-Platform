const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  staffId: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['admin', 'receptionist', 'staff', 'delivery'],
    required: true,
  },
  department: {
    type: String,
    enum: [
      'Operations & Admin',
      'Front Desk & Billing',
      'Washing & Processing',
      'Drying & Tumbling',
      'Steam Ironing & Press',
      'Quality Control & Packing',
      'Logistics & Delivery'
    ],
    default: 'Washing & Processing',
  },
  shift: {
    type: String,
    enum: ['Morning (7 AM - 3 PM)', 'General (9 AM - 6 PM)', 'Evening (2 PM - 10 PM)', 'Night (10 PM - 6 AM)'],
    default: 'General (9 AM - 6 PM)',
  },
  activeOrdersCount: {
    type: Number,
    default: 0,
  },
  completedTasksCount: {
    type: Number,
    default: 0,
  },
  rating: {
    type: Number,
    default: 4.8,
  },
  status: {
    type: String,
    enum: ['Active', 'On Leave', 'Offline', 'Terminated'],
    default: 'Active',
  }
}, { timestamps: true });

module.exports = mongoose.model('Staff', staffSchema);
