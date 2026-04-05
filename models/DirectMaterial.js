const mongoose = require('mongoose');

const directMaterialSchema = new mongoose.Schema({
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  fileLink: { type: String }, // e.g a URL to a simplified PDF or a handwritten notes scan
}, { timestamps: true });

module.exports = mongoose.model('DirectMaterial', directMaterialSchema);
