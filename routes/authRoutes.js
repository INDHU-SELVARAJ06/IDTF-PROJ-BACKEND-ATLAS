// authRoutes.js
const express = require('express');
const r = express.Router();
const { registerUser, loginUser, getProfile } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
r.post('/register', registerUser);
r.post('/login', loginUser);
r.get('/profile', protect, getProfile);
module.exports = r;
