const express = require('express');
const router  = express.Router();
const { createQuiz, getCourseQuizzes, getQuiz, submitQuiz, getMyResult, deleteQuiz } = require('../controllers/quizController');
const { protect, teacherOnly, studentOnly } = require('../middleware/authMiddleware');

router.post('/',                protect, teacherOnly, createQuiz);
router.get('/course/:courseId', protect, getCourseQuizzes);
router.get('/:id',              protect, getQuiz);
router.post('/:id/submit',      protect, studentOnly, submitQuiz);
router.get('/:id/my-result',    protect, studentOnly, getMyResult);
router.delete('/:id',           protect, teacherOnly, deleteQuiz);

module.exports = router;
