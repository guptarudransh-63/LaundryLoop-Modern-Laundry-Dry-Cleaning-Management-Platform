const mongoose = require('mongoose');

const loyaltyAccountSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true,
    unique: true,
  },
  pointsBalance: {
    type: Number,
    default: 0,
  },
  lifetimePointsEarned: {
    type: Number,
    default: 0,
  },
  tier: {
    type: String,
    enum: ['Bronze', 'Silver', 'Gold', 'Platinum'],
    default: 'Bronze',
  },
  referralCode: {
    type: String,
    unique: true,
  },
  referredCount: {
    type: Number,
    default: 0,
  }
}, { timestamps: true });

module.exports = mongoose.model('LoyaltyAccount', loyaltyAccountSchema);
