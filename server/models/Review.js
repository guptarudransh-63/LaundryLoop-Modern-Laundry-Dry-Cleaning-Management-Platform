const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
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
  rating: {
    type: Number,
    min: 1,
    max: 5,
    required: true,
  },
  comment: {
    type: String,
    default: '',
  },
  serviceQualityRating: {
    type: Number,
    min: 1,
    max: 5,
    default: 5,
  },
  deliveryRating: {
    type: Number,
    min: 1,
    max: 5,
    default: 5,
  },
  adminReply: {
    type: String,
    default: '',
  }
}, { timestamps: true });

module.exports = mongoose.model('Review', reviewSchema);
