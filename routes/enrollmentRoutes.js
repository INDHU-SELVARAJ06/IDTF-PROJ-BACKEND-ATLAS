const express = require('express');
const router  = express.Router();
const {
  enrollCourse, getMyCourses, unenrollCourse,
  getCourseStudents, getAllStudentsForTeacher, getStudentProfile
} = require('../controllers/enrollmentController');
const { protect, teacherOnly, studentOnly } = require('../middleware/authMiddleware');

router.post('/enroll',                    protect, studentOnly, enrollCourse);
router.get('/my-courses',                 protect, studentOnly, getMyCourses);
router.delete('/:courseId',               protect, studentOnly, unenrollCourse);
router.get('/students/:courseId',         protect, teacherOnly, getCourseStudents);
router.get('/all-students',               protect, teacherOnly, getAllStudentsForTeacher);
router.get('/student-profile/:studentId', protect, teacherOnly, getStudentProfile);

module.exports = router;
