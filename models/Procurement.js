const mongoose = require('mongoose');

const procurementSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  supplier: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  cost: { type: Number, required: true },
  managerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Procurement', procurementSchema);