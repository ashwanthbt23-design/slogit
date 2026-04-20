const mongoose = require("mongoose");

const mentorRequestSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    facultyId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false, index: true },
    skillId: { type: mongoose.Schema.Types.ObjectId, ref: "Skill", required: true, index: true },
    status: { type: String, enum: ["pending", "accepted", "rejected"], default: "pending" },
    feedback: { type: String, default: "" },
    progressNote: { type: String, default: "" },
  },
  { timestamps: true }
);

mentorRequestSchema.index({ studentId: 1, skillId: 1, status: 1 });

module.exports = mongoose.model("MentorRequest", mentorRequestSchema);

