const DirectMaterial = require('../models/DirectMaterial');
const User = require('../models/User');

const sendDirectMaterial = async (req, res) => {
  try {
    const { studentId, title, message, fileLink } = req.body;
    if (!studentId || !title || !message) {
      return res.status(400).json({ message: 'Student ID, title, and message are required.' });
    }

    // Verify student exists
    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const material = await DirectMaterial.create({
      teacher: req.user._id,
      student: studentId,
      title,
      message,
      fileLink
    });

    res.status(201).json({ message: 'Direct material sent successfully!', material });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMyInbox = async (req, res) => {
  try {
    // Only student retrieves their inbox
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Only students have an inbox.' });
    }

    const inbox = await DirectMaterial.find({ student: req.user._id })
      .populate('teacher', 'name email')
      .sort({ createdAt: -1 });

    res.json(inbox);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  sendDirectMaterial,
  getMyInbox
};
