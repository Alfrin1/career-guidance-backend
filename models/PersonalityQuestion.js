const mongoose = require('mongoose');

const OptionSchema = new mongoose.Schema({
  text: String,
  streamPoints: [
    { streamName: String, points: Number } // e.g. {streamName: "Science", points: 5}
  ]
});

const PersonalitySchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  standard: { type: String, enum: ['10','12','all'], default: 'all' },
  options: [OptionSchema],
  weight: { type: Number, default: 1 }, // optional global weight
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});
PersonalitySchema.index({ standard: 1, isActive: 1 });
module.exports = mongoose.model('PersonalityQuestion', PersonalitySchema);
