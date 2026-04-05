const express = require('express');
const router = express.Router();
const { sendDirectMaterial, getMyInbox } = require('../controllers/inboxController');
const { protect, teacherOnly } = require('../middleware/authMiddleware');

router.post('/send', protect, teacherOnly, sendDirectMaterial);
router.get('/my-inbox', protect, getMyInbox);

module.exports = router;
