const express = require("express");
const mongoose = require("mongoose");
const Problem = require("../models/Problem");
const Hint = require("../models/Hint");
const { protect } = require("../middleware/auth");
const { askLLM } = require("../services/ai");
const { buildHintMessages } = require("../services/hints");
const { looksLikeSolution } = require("../services/leakGuard");
const rateLimit = require("../middleware/rateLimit");

const router = express.Router();
const hintLimit = rateLimit({ max: 10, windowMs: 60_000 });

async function safeHint(input) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const text = await askLLM(buildHintMessages(input));
    if (text?.trim() && !looksLikeSolution(text)) return text;
  }
  return null;
}

router.post("/", protect, hintLimit, async (req, res) => {
  try {
    const { problemId, code } = req.body;
    if (!mongoose.isValidObjectId(problemId)) {
      return res.status(400).json({ message: "Invalid problem id" });
    }
    if (typeof code !== "string" || !code.trim()) {
      return res.status(400).json({ message: "code is required" });
    }
    const problem = await Problem.findById(problemId);
    if (!problem) return res.status(404).json({ message: "Problem not found" });

    const given = await Hint.countDocuments({ user: req.user.id, problem: problemId });
    if (given >= 3) {
      return res.status(409).json({ message: "No more hints. You can ask your instructor." });
    }

    const level = given + 1;
    const text = await safeHint({ problem, code, level });
    // nothing saved, so the student does not lose a hint level
    if (!text) return res.status(502).json({ message: "Could not get a hint right now" });
    await Hint.create({ user: req.user.id, problem: problemId, level, text });
    res.status(201).json({ level, text, hintsLeft: 3 - level });
  } catch (err) {
    console.error(err);
    res.status(502).json({ message: "Could not get a hint right now" });
  }
});

router.get("/", protect, async (req, res) => {
  const { problemId } = req.query;
  if (!mongoose.isValidObjectId(problemId)) {
    return res.status(400).json({ message: "Invalid problem id" });
  }
  const hints = await Hint.find({ user: req.user.id, problem: problemId })
    .sort({ level: 1 })
    .select("level text -_id");
  res.json(hints);
});

module.exports = router;