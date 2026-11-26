const mongoose = require('mongoose');

const staffAssignmentSchema = new mongoose.Schema({
  staff: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Staff',
    required: true,
  },
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
  },
  garment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Garment',
  },
  taskType: {
    type: String,
    enum: ['Pickup', 'Sorting', 'Washing', 'Drying', 'Ironing', 'Quality Check', 'Delivery'],
    required: true,
  },
  status: {
    type: String,
    enum: ['Assigned', 'In Progress', 'Completed', 'Cancelled'],
    default: 'Assigned',
  },
  assignedAt: {
    type: Date,
    default: Date.now,
  },
  completedAt: {
    type: Date,
  },
  notes: {
    type: String,
    default: '',
  }
}, { timestamps: true });

module.exports = mongoose.model('StaffAssignment', staffAssignmentSchema);
