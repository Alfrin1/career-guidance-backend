
const mongoose = require("mongoose");

const careerSchema = new mongoose.Schema({
  id: String,
  name: String,
  description: String,
});

const courseSchema = new mongoose.Schema({
  id: String,
  courseName: String,
  prerequisites: [String],
  relatedCareers: [careerSchema],
});

const streamSchema = new mongoose.Schema({
  id: String,
  streamName: String,
  description: String,
  courses: [courseSchema],
  bestJobOpportunities: [String],
});

module.exports = mongoose.model("Stream", streamSchema);
