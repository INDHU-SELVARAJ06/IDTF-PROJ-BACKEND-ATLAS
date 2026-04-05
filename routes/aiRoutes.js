const express = require('express');
const router = express.Router();
const { getTeacherInsights } = require('../controllers/aiController');
const { protect, teacherOnly } = require('../middleware/authMiddleware');

// Get AI Insights for the Teacher
router.get('/insights', protect, teacherOnly, getTeacherInsights);

module.exports = router;
