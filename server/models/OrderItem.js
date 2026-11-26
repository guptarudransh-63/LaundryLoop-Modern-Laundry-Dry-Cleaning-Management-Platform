const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  service: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true,
  },
  serviceName: {
    type: String,
    required: true,
  },
  garmentCategory: {
    type: String,
    default: 'General Garment',
  },
  itemName: {
    type: String,
    required: true,
  },
  unitPrice: {
    type: Number,
    required: true,
  },
  quantity: {
    type: Number,
    default: 1,
  },
  weightKg: {
    type: Number,
    default: 0,
  },
  itemTotal: {
    type: Number,
    required: true,
  },
  specialInstructions: {
    type: String,
    default: '',
  }
});

module.exports = orderItemSchema;
