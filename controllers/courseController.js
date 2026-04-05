const Course     = require('../models/Course');
const Enrollment = require('../models/Enrollment');

const createCourse = async (req, res) => {
  try {
    const { title, description, category, level } = req.body;
    if (!title || !description)
      return res.status(400).json({ message: 'Title and description required' });
    const course = await Course.create({
      title, description, teacher: req.user._id,
      category: category || 'General',
      level: level || 'Beginner',
    });
    const populated = await Course.findById(course._id).populate('teacher', 'name email');
    res.status(201).json({ message: 'Course created', course: populated });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find({})
      .populate('teacher', 'name email')
      .sort({ createdAt: -1 });
    const coursesWithCount = await Promise.all(courses.map(async (c) => {
      const count = await Enrollment.countDocuments({ course: c._id });
      return { ...c.toObject(), enrollmentCount: count };
    }));
    res.json(coursesWithCount);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getTeacherCourses = async (req, res) => {
  try {
    const courses = await Course.find({ teacher: req.user._id })
      .populate('teacher', 'name email')
      .sort({ createdAt: -1 });
    const coursesWithCount = await Promise.all(courses.map(async (c) => {
      const count = await Enrollment.countDocuments({ course: c._id });
      return { ...c.toObject(), enrollmentCount: count };
    }));
    res.json(coursesWithCount);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (course.teacher.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    await course.deleteOne();
    res.json({ message: 'Course deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getCourseStats = async (req, res) => {
  try {
    const courses = await Course.find({ teacher: req.user._id });
    const totalCourses  = courses.length;
    const totalStudents = await Enrollment.countDocuments({
      course: { $in: courses.map(c => c._id) }
    });
    res.json({ totalCourses, totalStudents });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { createCourse, getAllCourses, getTeacherCourses, deleteCourse, getCourseStats };
