const express = require("express");
const AptitudeQuestion = require("../models/AptitudeQuestion");
const adminAuth = require("../middleware/adminAuth");

const router = express.Router();
router.use(adminAuth);

// ✅ Create Aptitude Question
router.post("/", async (req, res) => {
  try {
    const q = new AptitudeQuestion(req.body);
    await q.save();
    res.status(201).json(q);
  } catch (err) {
    res.status(400).json({ message: "Error creating aptitude question" });
  }
});

// ✅ Read All Aptitude Questions
router.get("/", async (req, res) => {
  try {
    const questions = await AptitudeQuestion.find();
    res.json(questions);
  } catch (err) {
    res.status(500).json({ message: "Error fetching aptitude questions" });
  }
});

// ✅ Update Aptitude Question
router.put("/:id", async (req, res) => {
  try {
    const updated = await AptitudeQuestion.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: "Question not found" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: "Error updating aptitude question" });
  }
});

// ✅ Delete Aptitude Question
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await AptitudeQuestion.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Question not found" });
    res.json({ message: "Aptitude question deleted successfully" });
  } catch (err) {
    res.status(400).json({ message: "Error deleting aptitude question" });
  }
});

module.exports = router;
