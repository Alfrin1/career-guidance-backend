const express = require("express");
const College = require("../models/College");
const adminAuth = require("../middleware/adminAuth");

const router = express.Router();
router.use(adminAuth);

// ✅ Create College
router.post("/", async (req, res) => {
  try {
    const college = new College(req.body);
    await college.save();
    res.status(201).json(college);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "Error creating college" });
  }
});

// ✅ Read All Colleges
router.get("/", async (req, res) => {
  try {
    const colleges = await College.find();
    res.json(colleges);
  } catch (err) {
    res.status(500).json({ message: "Error fetching colleges" });
  }
});

// ✅ Update College
router.put("/:id", async (req, res) => {
  try {
    const updated = await College.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: "College not found" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: "Error updating college" });
  }
});

// ✅ Delete College
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await College.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "College not found" });
    res.json({ message: "College deleted successfully" });
  } catch (err) {
    res.status(400).json({ message: "Error deleting college" });
  }
});

module.exports = router;
