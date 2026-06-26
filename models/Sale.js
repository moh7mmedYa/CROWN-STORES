const mongoose = require('mongoose');

const saleSchema = new mongoose.Schema({

  agentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  agentName: String,

  branch: String,

  paymentMethod: {
    type: String,
    enum: [
      'Cash',
      'Visa',
      'MasterCard',
      'Bank',
      'Mobile Money'
    ],
    required: true
  },

  items: [{
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    },
    name: String,
    qty: Number,
    price: Number
  }],

  subtotal: Number,
  vat: Number,
  total: Number

}, { timestamps: true });

module.exports = mongoose.model('Sale', saleSchema);
