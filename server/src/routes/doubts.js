const express = require("express");
const mongoose = require("mongoose");
const Problem = require("../models/Problem");
const Doubt = require("../models/Doubt");
const { protect, requireRole } = require("../middleware/auth");
const rateLimit = require("../middleware/rateLimit");
const { askLLM } = require("../services/ai");
const { findSimilar } = require("../services/retrieval");
const { buildDraftMessages } = require("../services/drafts");

const router = express.Router();
const draftLimit = rateLimit({ max: 20, windowMs: 60_000 });

router.post("/", protect, async (req, res) => {
  try {
    const { problemId, code, message } = req.body;
    if (!mongoose.isValidObjectId(problemId) || !(await Problem.exists({ _id: problemId }))) {
      return res.status(404).json({ message: "Problem not found" });
    }
    const doubt = await Doubt.create({
      user: req.user.id,
      problem: problemId,
      code,
      message,
    });
    res.status(201).json(doubt);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "You already have an open doubt on this problem" });
    }
    console.error(err);
    res.status(400).json({ message: err.message });
  }
});

router.get("/mine", protect, async (req, res) => {
  const doubts = await Doubt.find({ user: req.user.id })
    .populate("problem", "title")
    .sort({ createdAt: -1 });
  res.json(doubts);
});

router.get("/", protect, requireRole("instructor", "admin"), async (req, res) => {
  const status = req.query.status === "answered" ? "answered" : "open";
  const doubts = await Doubt.find({ status })
    .populate("user", "name email")
    .populate("problem", "title")
    .sort({ createdAt: 1 });
  res.json(doubts);
});

// The AI only drafts. Nothing reaches the student until an instructor sends it.
router.post("/:id/draft", protect, requireRole("instructor", "admin"), draftLimit, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid doubt id" });
  }
  const doubt = await Doubt.findOne({ _id: req.params.id, status: "open" }).populate("problem", "title description");
  if (!doubt) return res.status(404).json({ message: "Open doubt not found" });

  const answered = await Doubt.find({ status: "answered" })
    .select("message answer problem")
    .sort({ answeredAt: -1 })
    .limit(200)
    .lean();
  const examples = findSimilar(doubt, answered);

  try {
    const draft = await askLLM(buildDraftMessages({ problem: doubt.problem, doubt, examples }));
    // kept so you can measure how often instructors send a draft unchanged
    await Doubt.updateOne({ _id: doubt._id }, { aiDraft: draft });
    res.json({ draft, sources: examples.map((e) => ({ message: e.message, answer: e.answer })) });
  } catch (err) {
    console.error(err);
    res.status(502).json({ message: "Could not draft an answer right now" });
  }
});

router.patch("/:id/answer", protect, requireRole("instructor", "admin"), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid doubt id" });
  }
  const { answer } = req.body;
  if (typeof answer !== "string" || !answer.trim()) {
    return res.status(400).json({ message: "answer is required" });
  }
  const doubt = await Doubt.findOneAndUpdate(
    { _id: req.params.id, status: "open" },
    { answer, status: "answered", answeredBy: req.user.id, answeredAt: new Date() },
    { returnDocument: "after" }
  );
  if (!doubt) return res.status(404).json({ message: "Open doubt not found" });
  res.json(doubt);
});



module.exports = router;