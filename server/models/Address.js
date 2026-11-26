const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true,
  },
  label: {
    type: String,
    enum: ['Home', 'Office', 'Apartment', 'Other'],
    default: 'Home',
  },
  street: {
    type: String,
    required: [true, 'Street address is required'],
  },
  landmark: {
    type: String,
    default: '',
  },
  city: {
    type: String,
    required: true,
    default: 'Metro City',
  },
  state: {
    type: String,
    required: true,
    default: 'State',
  },
  postalCode: {
    type: String,
    required: true,
  },
  isDefault: {
    type: Boolean,
    default: false,
  }
}, { timestamps: true });

module.exports = mongoose.model('Address', addressSchema);
