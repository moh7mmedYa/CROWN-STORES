//replace by geminai 
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  costPrice: { type: Number, required: true, min: 0 },
  sellPrice: { type: Number, required: true, min: 0 },
  stock: { type: Number, default: 0, min: 0 },
  reorderLevel: { type: Number, default: 10 },
  barcode: { type: String },
  active: { type: Boolean, default: true }, // The missing comma has been fixed here
  branch: { type: String, required: true }  // Added for branch isolation
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);