const mongoose = require('mongoose');

const stockAdjustmentSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },

  quantity: {
    type: Number,
    required: true
  },

  reason: {
    type: String,
    required: true
  },

  managerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { timestamps: true });

module.exports =
mongoose.model(
'StockAdjustment',
stockAdjustmentSchema
);