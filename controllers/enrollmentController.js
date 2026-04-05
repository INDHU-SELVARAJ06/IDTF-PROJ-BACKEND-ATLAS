const Enrollment = require('../models/Enrollment');
const Course     = require('../models/Course');
const User       = require('../models/User');
const QuizResult = require('../models/QuizResult');

const enrollCourse = async (req, res) => {
  try {
    const { courseId } = req.body;
    if (!await Course.findById(courseId))
      return res.status(404).json({ message: 'Course not found' });
    if (await Enrollment.findOne({ student: req.user._id, course: courseId }))
      return res.status(400).json({ message: 'Already enrolled in this course' });
    const enrollment = await Enrollment.create({ student: req.user._id, course: courseId });
    res.status(201).json({ message: 'Enrolled successfully!', enrollment });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getMyCourses = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user._id })
      .populate({ path: 'course', populate: { path: 'teacher', select: 'name email' } })
      .sort({ createdAt: -1 });
    const courses = enrollments
      .filter(e => e.course)
      .map(e => ({ enrollmentId: e._id, enrolledAt: e.createdAt, progress: e.progress, ...e.course.toObject() }));
    res.json(courses);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const unenrollCourse = async (req, res) => {
  try {
    const enrollment = await Enrollment.findOneAndDelete({
      student: req.user._id, course: req.params.courseId,
    });
    if (!enrollment) return res.status(404).json({ message: 'Enrollment not found' });
    res.json({ message: 'Unenrolled successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getCourseStudents = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ course: req.params.courseId })
      .populate('student', 'name email rollNumber createdAt')
      .sort({ createdAt: -1 });
    res.json(enrollments);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// NEW: Get ALL students across ALL teacher's courses
const getAllStudentsForTeacher = async (req, res) => {
  try {
    // Get all courses by this teacher
    const Course = require('../models/Course');
    const teacherCourses = await Course.find({ teacher: req.user._id });
    const courseIds = teacherCourses.map(c => c._id);

    // Get all enrollments for these courses
    const enrollments = await Enrollment.find({ course: { $in: courseIds } })
      .populate('student', 'name email rollNumber createdAt')
      .populate('course', 'title category level')
      .sort({ createdAt: -1 });

    // Group by student
    const studentMap = {};
    enrollments.forEach(e => {
      const sid = e.student._id.toString();
      if (!studentMap[sid]) {
        studentMap[sid] = {
          student: e.student,
          enrolledCourses: [],
          totalEnrollments: 0,
        };
      }
      studentMap[sid].enrolledCourses.push({
        _id: e.course._id,
        title: e.course.title,
        category: e.course.category,
        level: e.course.level,
        enrolledAt: e.createdAt,
      });
      studentMap[sid].totalEnrollments++;
    });

    res.json(Object.values(studentMap));
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// NEW: Get full student profile for teacher view
const getStudentProfile = async (req, res) => {
  try {
    const student = await User.findById(req.params.studentId).select('-password');
    if (!student) return res.status(404).json({ message: 'Student not found' });

    // Get all enrollments
    const enrollments = await Enrollment.find({ student: req.params.studentId })
      .populate('course', 'title category level description teacher')
      .sort({ createdAt: -1 });

    // Get all quiz results
    const quizResults = await QuizResult.find({ student: req.params.studentId })
      .populate('quiz', 'title')
      .populate('course', 'title')
      .sort({ createdAt: -1 });

    // Calculate stats
    const avgScore = quizResults.length > 0
      ? Math.round(quizResults.reduce((a, b) => a + b.percentage, 0) / quizResults.length)
      : 0;

    const gradeDistribution = { A:0, B:0, C:0, D:0, F:0 };
    quizResults.forEach(r => { gradeDistribution[r.grade]++; });

    const courseProgress = enrollments.map(e => {
      const courseResults = quizResults.filter(
        r => r.course?._id.toString() === e.course?._id.toString()
      );
      const courseAvg = courseResults.length > 0
        ? Math.round(courseResults.reduce((a,b) => a + b.percentage, 0) / courseResults.length)
        : 0;
      return {
        course: e.course,
        enrolledAt: e.createdAt,
        quizzesTaken: courseResults.length,
        avgScore: courseAvg,
        results: courseResults.map(r => ({
          quizTitle: r.quiz?.title,
          score: r.score,
          total: r.total,
          percentage: r.percentage,
          grade: r.grade,
          date: r.createdAt,
        })),
      };
    });

    // Monthly activity
    const monthlyActivity = {};
    quizResults.forEach(r => {
      const month = new Date(r.createdAt).toLocaleString('default', { month: 'short', year:'2-digit' });
      if (!monthlyActivity[month]) monthlyActivity[month] = { month, quizzes:0, avgScore:0, total:0 };
      monthlyActivity[month].quizzes++;
      monthlyActivity[month].total += r.percentage;
    });
    Object.values(monthlyActivity).forEach(m => {
      m.avgScore = Math.round(m.total / m.quizzes);
    });

    res.json({
      student,
      enrollments: enrollments.length,
      quizResults: quizResults.length,
      avgScore,
      gradeDistribution,
      courseProgress,
      monthlyActivity: Object.values(monthlyActivity),
      recentResults: quizResults.slice(0, 5),
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = {
  enrollCourse, getMyCourses, unenrollCourse,
  getCourseStudents, getAllStudentsForTeacher, getStudentProfile
};
