const express = require('express');
const router  = express.Router();
const { addMaterial, getCourseMaterials, deleteMaterial } = require('../controllers/materialController');
const { protect, teacherOnly } = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) { fs.mkdirSync(uploadDir); }

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g,'_')}`)
});
const upload = multer({ storage });

router.post('/', protect, teacherOnly, upload.single('file'), addMaterial);
router.get('/course/:courseId', protect, getCourseMaterials);
router.delete('/:id',           protect, teacherOnly, deleteMaterial);

module.exports = router;
