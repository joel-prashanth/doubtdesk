const mongoose = require("mongoose");

const problemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    difficulty: { type: String, enum: ["easy", "medium", "hard"], default: "easy" },
    topic: { type: String, default: "", trim: true },
    order: { type: Number, default: 1000 },
    functionName: { type: String, required: true },
    starterCode: { type: String, required: true },
    testCases: [
      {
        args: { type: [mongoose.Schema.Types.Mixed], required: true },
        expected: { type: mongoose.Schema.Types.Mixed, required: true },
      },
    ],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Problem", problemSchema);