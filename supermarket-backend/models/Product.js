const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true, index: true },
  category: { type: String, default: 'General' },
  price: { type: Number, required: true },
  expiryDate: { type: Date, required: true, index: true },
  stock: { type: Number, default: 0 },
  barcode: { type: String, default: '', index: true, unique: false },
  createdAt: { type: Date, default: Date.now }
});

ProductSchema.index({ expiryDate: 1 });
ProductSchema.index({ barcode: 1 });

module.exports = mongoose.model('Product', ProductSchema);
