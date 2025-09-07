const mongoose = require('mongoose');

const AptitudeSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  standard: { type: String, enum: ['10','12','all'], default: 'all' },
  relatedStream: { type: String, enum: ['Science','Commerce','Arts','Arts/Humanities'], required: true },
  options: [{ type: String }],
  correctAnswer: { type: String },
  weight: { type: Number, default: 1 },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});
AptitudeSchema.index({ standard: 1, isActive: 1 });
module.exports = mongoose.model('AptitudeQuestion', AptitudeSchema);
