// models/TestAttempt.js
const mongoose = require('mongoose');

const QuestionAnswerSchema = new mongoose.Schema({
  questionId: mongoose.Schema.Types.ObjectId,
  questionType: { type: String, enum: ['aptitude','personality'] },
  chosenOptionIndex: Number,
  isCorrect: Boolean,
  pointsAdded: { type: Object } // {Science:2, Commerce:0, Arts:1}
});

const RecommendedCourseSchema = new mongoose.Schema({
  courseName: String,
  prerequisites: [String],
  relatedCareers: [
    {
      id: String,
      name: String,
      description: String
    }
  ]
});

const TestAttemptSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  standard: { type: String, enum:['10','12'] },
  questions: [QuestionAnswerSchema],
  scores: { Science: Number, Commerce: Number, Arts: Number },
  normalizedScores: { Science: Number, Commerce: Number, Arts: Number },
  recommendedStreams: [String],
  recommendedCourses: [RecommendedCourseSchema],   // ✅ now stores full course objects
  recommendedColleges: [{ collegeId: mongoose.Schema.Types.ObjectId, courseName: String }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('TestAttempt', TestAttemptSchema);
