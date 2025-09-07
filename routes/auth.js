const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config');
const User = require('../models/User');
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');

// ================== REGISTER ==================
router.post(
  '/register',
  body('name').notEmpty(),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    const { name, email, password, standard, phoneNumber, location, cutOffMarks } = req.body;

    try {
      const exists = await User.findOne({ email });
      if (exists) return res.status(400).json({ message: 'Email already exists' });

      const passwordHash = await bcrypt.hash(password, 10);

      const user = await User.create({
        name,
        email,
        passwordHash,
        standard,
        phoneNumber,
        location,
        cutOffMarks,
        role: 'student'
      });

      const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });

      res.json({
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          standard: user.standard,
          phoneNumber: user.phoneNumber,
          location: user.location,
          cutOffMarks: user.cutOffMarks,
          role: user.role
        }
      });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// ================== LOGIN ==================
router.post(
  '/login',
  body('email').isEmail(),
  body('password').exists(),
  async (req, res) => {
    const { email, password } = req.body;

    try {
      const user = await User.findOne({ email });
      if (!user) return res.status(400).json({ message: 'Invalid credentials' });

      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) return res.status(400).json({ message: 'Invalid credentials' });

      const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });

      res.json({
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          standard: user.standard,
          phoneNumber: user.phoneNumber,
          location: user.location,
          cutOffMarks: user.cutOffMarks,
          role: user.role
        }
      });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// ================== UPDATE PROFILE ==================
router.put('/updateProfile', auth, async (req, res) => {
  const allowed = ['name', 'standard', 'phoneNumber', 'location', 'cutOffMarks'];
  const updates = {};
  for (let key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }

  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { ...updates, updatedAt: new Date() },
      { new: true, select: '-passwordHash' }
    );

    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({ message: 'Profile updated', user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ================== CHANGE PASSWORD ==================
router.put(
  '/changePassword',
  auth,
  body('oldPassword').notEmpty(),
  body('newPassword').isLength({ min: 6 }),
  async (req, res) => {
    const { oldPassword, newPassword } = req.body;

    try {
      const user = await User.findById(req.user._id);
      if (!user) return res.status(404).json({ message: 'User not found' });

      const isMatch = await bcrypt.compare(oldPassword, user.passwordHash);
      if (!isMatch) return res.status(400).json({ message: 'Old password is incorrect' });

      user.passwordHash = await bcrypt.hash(newPassword, 10);
      await user.save();

      res.json({ message: 'Password updated successfully' });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

module.exports = router;
