const mongoose = require('mongoose');

const CourseSchema = new mongoose.Schema({
  courseName: String,
  cutoffRaw: String, // e.g. "65%", "JEE Rank <40000"
  cutoff: {
    kind: { type: String, enum: ['percent','marks','rank','exam','none'], default: 'none' },
    value: Number,
    comparator: { type: String, enum: ['<','<=','>','>=','='], default: '<=' },
    examName: String
  },
  relatedStream: { type: String, enum: ['Science','Commerce','Arts','Arts/Humanities'] }
});

const CollegeSchema = new mongoose.Schema({
  name: { type: String, unique: true, required: true },
  location: String,
  websiteLink: String,
  isGovt: { type: Boolean, default: true },
  coursesOffered: [CourseSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});
CollegeSchema.index({ "coursesOffered.relatedStream": 1 });
module.exports = mongoose.model('College', CollegeSchema);
