const Material = require('../models/Material');
const Course   = require('../models/Course');

const addMaterial = async (req, res) => {
  try {
    let { courseId, title, type, content, description } = req.body;
    
    // If a physical file was uploaded via Multer, construct local file URL
    if (req.file) {
      content = `http://localhost:5000/uploads/${req.file.filename}`;
    }

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (course.teacher.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    const material = await Material.create({
      course: courseId, teacher: req.user._id, title, type, content, description,
    });
    res.status(201).json({ message: 'Material added', material });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getCourseMaterials = async (req, res) => {
  try {
    const materials = await Material.find({ course: req.params.courseId }).sort({ order: 1, createdAt: -1 });
    res.json(materials);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const deleteMaterial = async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) return res.status(404).json({ message: 'Material not found' });
    if (material.teacher.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    await material.deleteOne();
    res.json({ message: 'Material deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { addMaterial, getCourseMaterials, deleteMaterial };
