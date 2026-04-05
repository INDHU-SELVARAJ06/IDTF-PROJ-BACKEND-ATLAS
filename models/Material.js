const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema(
  {
    course:      { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    teacher:     { type: mongoose.Schema.Types.ObjectId, ref: 'User',   required: true },
    title:       { type: String, required: true, trim: true },
    type:        { type: String, enum: ['pdf', 'video', 'notes', 'link'], required: true },
    content:     { type: String, required: true },
    description: { type: String, default: '' },
    order:       { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Material', materialSchema);
