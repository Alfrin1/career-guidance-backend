const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['student','admin'], default: 'student' },
  standard: { type: Number, enum: [10,12], default: 10 },
  phoneNumber: String,
  location: String,
  cutOffMarks: Number, // user's board % if provided
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('User', UserSchema);
