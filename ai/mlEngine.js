// ML/AI Integration Engine for IDTP
// This file acts as the core "Intelligent" component replacing static rule-based analysis.

/**
 * Perform a simple linear regression to predict the next score and determine trend slope.
 * Returns { slope, predictedNextScore }
 */
const performTrendAnalysis = (scores) => {
  if (!scores || scores.length < 2) return { slope: 0, predictedNextScore: scores?.[0] || 0 };
  const n = scores.length;
  let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
  
  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += scores[i];
    sumXY += i * scores[i];
    sumXX += i * i;
  }
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  
  const predictedNextScore = Math.min(100, Math.max(0, Math.round(slope * n + intercept)));
  return { slope, predictedNextScore };
};

/**
 * Intelligent student progress clustering.
 * Categorizes students into dynamic clusters based on average score and trend slope.
 */
const clusterStudentPerformance = (avgScore, trendSlope) => {
  if (avgScore >= 80 && trendSlope >= 0) return 'Advanced & Ascending';
  if (avgScore >= 80 && trendSlope < 0) return 'Advanced but Declining';
  if (avgScore >= 50 && trendSlope > 2) return 'Average but Rapidly Improving';
  if (avgScore >= 50 && trendSlope < 0) return 'Average and At Risk';
  if (avgScore < 50 && trendSlope > 0) return 'Struggling but Recovering';
  return 'Critical Need - Intervention Required';
};

/**
 * Generates an automated curriculum recommendation for the teacher
 * based on aggregated student insights and lowest performing areas.
 */
const generateTeacherCurriculumSuggestion = (studentClusterCounts, lowestTopics) => {
  const suggestions = [];

  // Suggest based on majority cluster
  if (studentClusterCounts['Critical Need - Intervention Required'] > 2) {
    suggestions.push({
      priority: 'HIGH',
      suggestion: 'Many students are falling behind. Consider uploading foundational review videos.',
      type: 'Video Material'
    });
  }

  if (studentClusterCounts['Advanced & Ascending'] > 3) {
    suggestions.push({
      priority: 'MEDIUM',
      suggestion: 'Your class is performing exceptionally well. Upload advanced project-based assignments.',
      type: 'Advanced Assignment'
    });
  }

  // Suggest based on areas where they lost points
  lowestTopics.forEach(topic => {
    suggestions.push({
      priority: 'HIGH',
      suggestion: `Scores are uniquely low in the area of '${topic}'. Upload reading materials or a fresh quiz for this topic.`,
      type: 'Targeted Review'
    });
  });

  if (suggestions.length === 0) {
    suggestions.push({
      priority: 'LOW',
      suggestion: 'Class is stable. Continue your standard lesson plan pacing.',
      type: 'General'
    });
  }

  return suggestions;
};

/**
 * AI-driven holistic evaluation for a single quiz.
 * Replaces static pass/fail with predictive grading.
 */
const aiEvaluateQuiz = (score, total, timeTaken, historicalScores) => {
  const percentage = Math.round((score / total) * 100);
  const { predictedNextScore } = performTrendAnalysis([...historicalScores, percentage]);
  
  let grade = 'F';
  if (percentage >= 85) grade = 'A';
  else if (percentage >= 70) grade = 'B';
  else if (percentage >= 50) grade = 'C';
  else if (percentage >= 35) grade = 'D';

  const isSpeedyAndAccurate = (timeTaken < 120 && percentage > 85);
  const aiRemarks = isSpeedyAndAccurate ? 'Exceptional comprehension speed.' : (percentage < 50 ? 'Needs more concept review.' : 'Consistent performance.');

  return { percentage, grade, predictedNextScore, aiRemarks };
};

module.exports = {
  performTrendAnalysis,
  clusterStudentPerformance,
  generateTeacherCurriculumSuggestion,
  aiEvaluateQuiz
};
