const mongoose = require("mongoose");

const levelSchema = new mongoose.Schema(
  {
    name: { type: String, required: true }, // e.g. "beginner", "intermediate", "advanced"
    topics: [{ type: String, trim: true }],
    targetPercentage: { type: Number, min: 0, max: 100, default: 70 },
  },
  { _id: true }
);

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    targetPercentage: { type: Number, required: true, min: 0, max: 100 },
    description: { type: String, default: "" },
    levels: [levelSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Skill", skillSchema);
