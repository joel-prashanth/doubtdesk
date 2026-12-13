const express = require("express");
const mongoose = require("mongoose");
const Problem = require("../models/Problem");
const Submission = require("../models/Submission");
const { protect, requireRole } = require("../middleware/auth");

const router = express.Router();

router.get("/", protect, async (req, res) => {
  const [problems, mine] = await Promise.all([
    Problem.find().select("title difficulty topic createdAt").sort({ order: 1, createdAt: 1 }).lean(),
    Submission.find({ user: req.user.id }).select("problem passedCount totalCount").lean(),
  ]);
  const attempted = new Set(mine.map((s) => String(s.problem)));
  const solved = new Set(mine.filter((s) => s.passedCount === s.totalCount).map((s) => String(s.problem)));
  res.json(problems.map((p) => ({ ...p, attempted: attempted.has(String(p._id)), solved: solved.has(String(p._id)) })));
});

router.get("/:id", protect, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid problem id" });
  }
  const problem = await Problem.findById(req.params.id);
  if (!problem) return res.status(404).json({ message: "Problem not found" });
  res.json(problem);
});

router.post("/", protect, requireRole("instructor", "admin"), async (req, res) => {
  try {
    const problem = await Problem.create({ ...req.body, createdBy: req.user.id });
    res.status(201).json(problem);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;