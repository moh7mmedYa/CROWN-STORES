const mongoose = require('mongoose');

const passwordRequestSchema = new mongoose.Schema({
  username: { type: String, required: true },
  message: { type: String },
  status: { type: String, enum: ['pending', 'resolved'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('PasswordRequest', passwordRequestSchema);