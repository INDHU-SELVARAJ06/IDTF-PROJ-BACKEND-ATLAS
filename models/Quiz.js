const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options:  [{ type: String, required: true }],
  answer:   { type: Number, required: true },
  explanation: { type: String, default: '' },
});

const quizSchema = new mongoose.Schema(
  {
    course:    { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    teacher:   { type: mongoose.Schema.Types.ObjectId, ref: 'User',   required: true },
    title:     { type: String, required: true },
    questions: [questionSchema],
    timeLimit: { type: Number, default: 0 },
    passMark:  { type: Number, default: 50 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Quiz', quizSchema);
