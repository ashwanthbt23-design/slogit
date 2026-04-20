const mongoose = require("mongoose");

const studentProgressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    skillId: { type: mongoose.Schema.Types.ObjectId, ref: "Skill", required: true, index: true },
    score: { type: Number, required: true, min: 0, max: 100 },
    gap: { type: Number, required: true, min: 0, max: 100 },
    suggestions: [{ type: String }],
    recommendation: { type: String, enum: ["mentor", "self-learning"], required: true },
    status: { type: String, enum: ["active", "completed"], default: "active" },
    // New: AI-enhanced fields
    levelName: { type: String, default: "" },
    studiedTopics: { type: String, default: "" },
    aiAnalysis: { type: mongoose.Schema.Types.Mixed, default: null },
    // Improvement tracking: each re-evaluation appends an entry
    history: [
      {
        score: { type: Number, required: true, min: 0, max: 100 },
        gap: { type: Number, required: true, min: 0, max: 100 },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

studentProgressSchema.index({ userId: 1, skillId: 1, createdAt: -1 });

module.exports = mongoose.model("StudentProgress", studentProgressSchema);
