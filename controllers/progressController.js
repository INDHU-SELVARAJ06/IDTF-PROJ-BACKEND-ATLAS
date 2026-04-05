const QuizResult = require('../models/QuizResult');

const getCourseProgress = async (req, res) => {
  try {
    const results = await QuizResult.find({ course: req.params.courseId })
      .populate('student', 'name email rollNumber')
      .populate('quiz', 'title')
      .sort({ createdAt: -1 });

    const studentMap = {};
    results.forEach(r => {
      const sid = r.student._id.toString();
      if (!studentMap[sid]) {
        studentMap[sid] = { student: r.student, results: [], avgScore: 0, level: 'Low' };
      }
      studentMap[sid].results.push({
        quizTitle: r.quiz?.title,
        score: r.score, total: r.total,
        percentage: r.percentage, grade: r.grade,
        passed: r.passed, date: r.createdAt,
      });
    });

    Object.values(studentMap).forEach(s => {
      const avg = s.results.reduce((a, b) => a + b.percentage, 0) / s.results.length;
      s.avgScore = Math.round(avg);
      s.level    = avg >= 75 ? 'High' : avg >= 50 ? 'Average' : 'Low';
    });

    res.json(Object.values(studentMap));
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getMyProgress = async (req, res) => {
  try {
    const results = await QuizResult.find({
      course: req.params.courseId, student: req.user._id,
    }).populate('quiz', 'title').sort({ createdAt: -1 });

    const avgScore = results.length > 0
      ? Math.round(results.reduce((a, b) => a + b.percentage, 0) / results.length) : 0;

    res.json({ results, avgScore });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// NEW: Full student progress across ALL courses
const getFullStudentProgress = async (req, res) => {
  try {
    if (req.user.role === 'student' && req.user._id.toString() !== req.params.studentId) {
      return res.status(403).json({ message: 'Not authorized to view other student profiles' });
    }

    const results = await QuizResult.find({ student: req.params.studentId })
      .populate('quiz', 'title')
      .populate('course', 'title category')
      .sort({ createdAt: -1 });

    const avgScore = results.length > 0
      ? Math.round(results.reduce((a, b) => a + b.percentage, 0) / results.length) : 0;

    const gradeDistribution = { A:0, B:0, C:0, D:0, F:0 };
    results.forEach(r => { gradeDistribution[r.grade]++; });

    // Timeline data for charts
    const timeline = results.slice().reverse().map((r, i) => ({
      index: i + 1,
      score: r.percentage,
      grade: r.grade,
      quiz: r.quiz?.title,
      course: r.course?.title,
      date: new Date(r.createdAt).toLocaleDateString(),
    }));

    // Per course summary
    const courseMap = {};
    results.forEach(r => {
      const cid = r.course?._id?.toString();
      if (!cid) return;
      if (!courseMap[cid]) courseMap[cid] = { title: r.course.title, category: r.course.category, scores: [] };
      courseMap[cid].scores.push(r.percentage);
    });
    const courseSummary = Object.values(courseMap).map(c => ({
      title: c.title, category: c.category,
      avg: Math.round(c.scores.reduce((a,b)=>a+b,0)/c.scores.length),
      count: c.scores.length,
    }));

    res.json({ results, avgScore, gradeDistribution, timeline, courseSummary });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getTeacherStats = async (req, res) => {
  try {
    const { courseIds } = req.body;
    const allResults = await QuizResult.find({ course: { $in: courseIds } });
    const gradeDistribution = { A:0, B:0, C:0, D:0, F:0 };
    allResults.forEach(r => { gradeDistribution[r.grade]++; });
    res.json({ gradeDistribution, totalAttempts: allResults.length });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getCourseProgress, getMyProgress, getFullStudentProgress, getTeacherStats };
