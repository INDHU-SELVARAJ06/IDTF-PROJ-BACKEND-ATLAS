const jwt  = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      if (!req.user) return res.status(401).json({ message: 'User not found' });
      next();
    } catch {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
  }
  if (!token) return res.status(401).json({ message: 'No token provided' });
};

const teacherOnly = (req, res, next) => {
  if (req.user?.role === 'teacher') return next();
  res.status(403).json({ message: 'Access denied. Teachers only.' });
};

const studentOnly = (req, res, next) => {
  if (req.user?.role === 'student') return next();
  res.status(403).json({ message: 'Access denied. Students only.' });
};

module.exports = { protect, teacherOnly, studentOnly };
