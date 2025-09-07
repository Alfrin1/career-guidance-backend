const express = require("express");
const PersonalityQuestion = require("../models/PersonalityQuestion");
const adminAuth = require("../middleware/adminAuth");

const router = express.Router();
router.use(adminAuth);

// ✅ Create Personality Question
router.post("/", async (req, res) => {
  try {
    const q = new PersonalityQuestion(req.body);
    await q.save();
    res.status(201).json(q);
  } catch (err) {
    res.status(400).json({ message: "Error creating personality question" });
  }
});

// ✅ Read All Personality Questions
router.get("/", async (req, res) => {
  try {
    const questions = await PersonalityQuestion.find();
    res.json(questions);
  } catch (err) {
    res.status(500).json({ message: "Error fetching personality questions" });
  }
});

// ✅ Update Personality Question
router.put("/:id", async (req, res) => {
  try {
    const updated = await PersonalityQuestion.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: "Question not found" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: "Error updating personality question" });
  }
});

// ✅ Delete Personality Question
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await PersonalityQuestion.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Question not found" });
    res.json({ message: "Personality question deleted successfully" });
  } catch (err) {
    res.status(400).json({ message: "Error deleting personality question" });
  }
});

module.exports = router;
