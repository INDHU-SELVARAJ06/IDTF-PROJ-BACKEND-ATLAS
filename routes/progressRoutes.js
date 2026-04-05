const express = require('express');
const router  = express.Router();
const { getCourseProgress, getMyProgress, getFullStudentProgress, getTeacherStats } = require('../controllers/progressController');
const { protect, teacherOnly, studentOnly } = require('../middleware/authMiddleware');

router.get('/teacher/:courseId',           protect, teacherOnly, getCourseProgress);
router.get('/student/:courseId',           protect, studentOnly, getMyProgress);
router.get('/student-full/:studentId',     protect, getFullStudentProgress);
router.post('/teacher-stats',              protect, teacherOnly, getTeacherStats);

module.exports = router;
