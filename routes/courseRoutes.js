const express = require('express');
const router  = express.Router();
const { createCourse, getAllCourses, getTeacherCourses, deleteCourse, getCourseStats } = require('../controllers/courseController');
const { protect, teacherOnly } = require('../middleware/authMiddleware');

router.get('/',                protect, getAllCourses);
router.post('/',               protect, teacherOnly, createCourse);
router.get('/teacher-courses', protect, teacherOnly, getTeacherCourses);
router.get('/teacher-stats',   protect, teacherOnly, getCourseStats);
router.delete('/:id',          protect, teacherOnly, deleteCourse);

module.exports = router;
