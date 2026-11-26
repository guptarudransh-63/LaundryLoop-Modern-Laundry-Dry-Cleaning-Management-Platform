const mongoose = require('mongoose');

const garmentSchema = new mongoose.Schema({
  garmentId: {
    type: String,
    required: true,
    unique: true,
  },
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
  },
  orderNumber: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
    default: 'Shirt',
  },
  brand: {
    type: String,
    default: '',
  },
  color: {
    type: String,
    required: true,
  },
  fabric: {
    type: String,
    default: 'Cotton',
  },
  conditionNotes: {
    type: String,
    default: 'Good condition',
  },
  stains: [{
    location: { type: String, required: true },
    type: { type: String, required: true }, // e.g. 'Coffee', 'Oil', 'Ink', 'Food'
    note: { type: String, default: '' },
  }],
  specialCareInstructions: {
    type: String,
    default: '',
  },
  photoUrl: {
    type: String,
    default: '',
  },
  qrCode: {
    type: String, // Data URL or code string
  },
  stage: {
    type: String,
    enum: [
      'Received',
      'Sorting',
      'Washing',
      'Drying',
      'Ironing',
      'Quality Check',
      'Packaging',
      'Ready'
    ],
    default: 'Received',
  },
  qualityPassed: {
    type: Boolean,
    default: false,
  },
  qualityNotes: {
    type: String,
    default: '',
  },
  isDamaged: {
    type: Boolean,
    default: false,
  },
  damageNotes: {
    type: String,
    default: '',
  },
  isMissing: {
    type: Boolean,
    default: false,
  },
  assignedStaff: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Staff',
  },
  stageHistory: [{
    stage: { type: String, required: true },
    updatedBy: { type: String, default: 'System' },
    timestamp: { type: Date, default: Date.now },
    notes: { type: String, default: '' },
  }]
}, { timestamps: true });

module.exports = mongoose.model('Garment', garmentSchema);
