const Enrollment = require('../models/Enrollment');
const QuizResult = require('../models/QuizResult');
const Course = require('../models/Course');
const mlEngine = require('../ai/mlEngine');

/**
 * Get AI-generated Insights and Upload Recommendations for a Teacher
 */
const getTeacherInsights = async (req, res) => {
  try {
    const teacherId = req.user._id;
    
    // 1. Get Teacher's Courses
    const courses = await Course.find({ teacher: teacherId });
    const courseIds = courses.map(c => c._id);

    // 2. Aggregate all student Quiz Results in these courses
    const allResults = await QuizResult.find({ course: { $in: courseIds } })
      .populate('quiz', 'title');

    // 3. Process data into ML arrays
    const studentScores = {};
    const topicScores = {};

    allResults.forEach(r => {
      const sid = r.student.toString();
      if (!studentScores[sid]) studentScores[sid] = [];
      studentScores[sid].push(r.percentage);

      const topicName = r.quiz?.title || 'General';
      if (!topicScores[topicName]) topicScores[topicName] = { total: 0, count: 0 };
      topicScores[topicName].total += r.percentage;
      topicScores[topicName].count += 1;
    });

    // 4. Compute Student Clusters using ML Logic
    const clusterCounts = {};
    let overallPredictions = [];

    Object.keys(studentScores).forEach(sid => {
      const scores = studentScores[sid];
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
      const { slope, predictedNextScore } = mlEngine.performTrendAnalysis(scores);
      const cluster = mlEngine.clusterStudentPerformance(avg, slope);
      
      clusterCounts[cluster] = (clusterCounts[cluster] || 0) + 1;
      overallPredictions.push(predictedNextScore);
    });

    // 5. Find lowest performing topics
    const avgTopics = Object.keys(topicScores).map(topic => ({
      topic,
      avg: topicScores[topic].total / topicScores[topic].count
    })).sort((a, b) => a.avg - b.avg);

    const lowestTopics = avgTopics.filter(t => t.avg < 60).map(t => t.topic);

    // 6. Generate ML Curated Suggestions
    const suggestions = mlEngine.generateTeacherCurriculumSuggestion(clusterCounts, lowestTopics);

    res.json({
      studentClusters: clusterCounts,
      suggestions,
      averagePredictedNextScore: overallPredictions.length > 0 ? Math.round(overallPredictions.reduce((a,b)=>a+b,0) / overallPredictions.length) : 0
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getTeacherInsights
};
