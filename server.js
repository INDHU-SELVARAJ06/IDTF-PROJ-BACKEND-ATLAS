const express   = require('express');
const dotenv    = require('dotenv');
const cors      = require('cors');
const connectDB = require('./config/db');
const path      = require('path');

dotenv.config();
connectDB();

const app = express();

// ✅ FIXED CORS (IMPORTANT)
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));

app.use(express.json());

// Static uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth',        require('./routes/authRoutes'));
app.use('/api/courses',     require('./routes/courseRoutes'));
app.use('/api/enrollments', require('./routes/enrollmentRoutes'));
app.use('/api/materials',   require('./routes/materialRoutes'));
app.use('/api/quizzes',     require('./routes/quizRoutes'));
app.use('/api/progress',    require('./routes/progressRoutes'));
app.use('/api/ai',          require('./routes/aiRoutes'));
app.use('/api/inbox',       require('./routes/inboxRoutes'));

// Root route
app.get('/', (req, res) => {
  res.json({ message: '🎓 IDTP API v3.0 Running!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Server error', error: err.message });
});

// Server start
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 IDTP Server running on http://localhost:${PORT}`);
});

// const express   = require('express');
// const dotenv    = require('dotenv');
// const cors      = require('cors');
// const connectDB = require('./config/db');

// const path      = require('path');

// dotenv.config();
// connectDB();

// const app = express();
// app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
// app.use(express.json());

// app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// app.use('/api/auth',        require('./routes/authRoutes'));
// app.use('/api/courses',     require('./routes/courseRoutes'));
// app.use('/api/enrollments', require('./routes/enrollmentRoutes'));
// app.use('/api/materials',   require('./routes/materialRoutes'));
// app.use('/api/quizzes',     require('./routes/quizRoutes'));
// app.use('/api/progress',    require('./routes/progressRoutes'));
// app.use('/api/ai',          require('./routes/aiRoutes'));
// app.use('/api/inbox',       require('./routes/inboxRoutes'));

// app.get('/', (req, res) => res.json({ message: '🎓 IDTP API v3.0 Running!' }));
// app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
// app.use((err, req, res, next) => {
//   console.error(err.stack);
//   res.status(500).json({ message: 'Server error', error: err.message });
// });

// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`🚀 IDTP Server running on http://localhost:${PORT}`));
