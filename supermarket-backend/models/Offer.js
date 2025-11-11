const mongoose = require('mongoose');

const OfferSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name: String,
  originalPrice: Number,
  offerPrice: Number,
  discountPercent: Number,
  reason: String,
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date }, // TTL logic by code
  active: { type: Boolean, default: true },
  combo: { type: Boolean, default: false },
  comboItems: [{ productId: {}, qty: Number }]
});

// Optional TTL index if using expireAt with TTL
// OfferSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Offer', OfferSchema);
