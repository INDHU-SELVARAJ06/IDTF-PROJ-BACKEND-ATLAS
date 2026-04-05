const mongoose = require('mongoose');

const quizResultSchema = new mongoose.Schema(
  {
    quiz:       { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz',   required: true },
    course:     { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    student:    { type: mongoose.Schema.Types.ObjectId, ref: 'User',   required: true },
    score:      { type: Number, required: true },
    total:      { type: Number, required: true },
    answers:    [{ type: Number }],
    percentage: { type: Number, required: true },
    grade:      { type: String, required: true },
    timeTaken:  { type: Number, default: 0 },
    passed:     { type: Boolean, default: false },
    aiRemarks:  { type: String, default: null },
    predictedNextScore: { type: Number, default: null },
  },
  { timestamps: true }
);

quizResultSchema.index({ quiz: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('QuizResult', quizResultSchema);
