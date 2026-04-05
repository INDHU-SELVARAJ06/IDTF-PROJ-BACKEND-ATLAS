const Quiz       = require('../models/Quiz');
const QuizResult = require('../models/QuizResult');
const Course     = require('../models/Course');
const mlEngine   = require('../ai/mlEngine');

const getGrade = (pct) => {
  if (pct >= 90) return 'A';
  if (pct >= 75) return 'B';
  if (pct >= 60) return 'C';
  if (pct >= 40) return 'D';
  return 'F';
};

const createQuiz = async (req, res) => {
  try {
    const { courseId, title, questions, timeLimit, passMark } = req.body;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (course.teacher.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    const quiz = await Quiz.create({
      course: courseId, teacher: req.user._id, title, questions,
      timeLimit: timeLimit || 0, passMark: passMark || 50,
    });
    res.status(201).json({ message: 'Quiz created', quiz });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getCourseQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find({ course: req.params.courseId });
    res.json(quizzes);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    if (req.user.role === 'student') {
      const safeQuiz = {
        _id: quiz._id, title: quiz.title, course: quiz.course,
        timeLimit: quiz.timeLimit, passMark: quiz.passMark,
        questions: quiz.questions.map(q => ({
          _id: q._id, question: q.question, options: q.options,
        })),
      };
      return res.json(safeQuiz);
    }
    res.json(quiz);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const submitQuiz = async (req, res) => {
  try {
    const { answers, timeTaken } = req.body;
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    const existing = await QuizResult.findOne({ quiz: quiz._id, student: req.user._id });
    if (existing) return res.status(400).json({ message: 'Already attempted this quiz', result: existing });

    let score = 0;
    quiz.questions.forEach((q, i) => {
      if (answers[i] === q.answer) score++;
    });

    const total      = quiz.questions.length;
    
    // Fetch historical scores for trend analysis
    const pastResults = await QuizResult.find({ student: req.user._id, course: quiz.course }).sort({ createdAt: 1 });
    const historicalScores = pastResults.map(r => r.percentage);
    
    // Use AI Evaluation
    const { percentage, grade, predictedNextScore, aiRemarks } = mlEngine.aiEvaluateQuiz(score, total, timeTaken || 0, historicalScores);
    const passed     = percentage >= quiz.passMark;

    const result = await QuizResult.create({
      quiz: quiz._id, course: quiz.course,
      student: req.user._id, score, total,
      answers, percentage, grade, passed,
      timeTaken: timeTaken || 0,
      predictedNextScore, aiRemarks // Saving AI Insights
    });

    res.status(201).json({ message: 'Quiz submitted!', result });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getMyResult = async (req, res) => {
  try {
    const result = await QuizResult.findOne({ quiz: req.params.id, student: req.user._id });
    res.json(result);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    if (quiz.teacher.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    await quiz.deleteOne();
    res.json({ message: 'Quiz deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { createQuiz, getCourseQuizzes, getQuiz, submitQuiz, getMyResult, deleteQuiz };
