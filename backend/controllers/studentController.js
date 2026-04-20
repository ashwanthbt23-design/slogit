const { validationResult } = require("express-validator");
const Skill = require("../models/Skill");
const StudentProgress = require("../models/StudentProgress");
const MentorRequest = require("../models/MentorRequest");
const User = require("../models/User");
const { calculateGap, suggestionsForSkill } = require("../utils/gap");

async function createOrUpdateProgress(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: "Validation failed", errors: errors.array() });

  const { skillId, score } = req.body;
  const skill = await Skill.findById(skillId);
  if (!skill) return res.status(404).json({ message: "Skill not found" });

  const { gap, gapPercentage, recommendation } = calculateGap(skill.targetPercentage, score);
  const suggestions = suggestionsForSkill(skill.name, recommendation);

  // Create a fresh progress record (history is for re-evaluations)
  const progress = await StudentProgress.create({
    userId: req.user._id,
    skillId: skill._id,
    score,
    gap: gapPercentage,
    suggestions,
    recommendation,
    status: "active",
    history: [{ score, gap: gapPercentage }],
  });

  return res.status(201).json({ progress });
}

async function reEvaluate(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: "Validation failed", errors: errors.array() });

  const { id } = req.params;
  const { score } = req.body;

  const progress = await StudentProgress.findOne({ _id: id, userId: req.user._id }).populate("skillId");
  if (!progress) return res.status(404).json({ message: "Progress record not found" });

  const skill = progress.skillId;
  const { gap, gapPercentage, recommendation } = calculateGap(skill.targetPercentage, score);
  const suggestions = suggestionsForSkill(skill.name, recommendation);

  progress.score = score;
  progress.gap = gapPercentage;
  progress.recommendation = recommendation;
  progress.suggestions = suggestions;
  progress.history.push({ score, gap: gapPercentage });

  if (gapPercentage === 0) progress.status = "completed";

  await progress.save();
  return res.json({ progress });
}

async function myProgress(req, res) {
  const list = await StudentProgress.find({ userId: req.user._id })
    .populate("skillId")
    .sort({ createdAt: -1 });
  return res.json({ progress: list });
}

async function requestMentor(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: "Validation failed", errors: errors.array() });

  const { skillId } = req.body;
  const skill = await Skill.findById(skillId);
  if (!skill) return res.status(404).json({ message: "Skill not found" });

  // Matching system: find a faculty with expertise in the skill
  const faculty = await User.findOne({ role: "faculty", expertise: skill._id }).select("_id name email");
  if (!faculty) {
    // Create request without faculty assignment (admin/faculty can later pick up)
    const request = await MentorRequest.create({
      studentId: req.user._id,
      facultyId: null,
      skillId: skill._id,
      status: "pending",
    });
    return res.status(201).json({
      request,
      match: null,
      message: "No faculty match found yet. Request created and will be assigned soon.",
    });
  }

  const request = await MentorRequest.create({
    studentId: req.user._id,
    facultyId: faculty._id,
    skillId: skill._id,
    status: "pending",
  });

  return res.status(201).json({ request, match: faculty });
}

async function myRequests(req, res) {
  const requests = await MentorRequest.find({ studentId: req.user._id })
    .populate("skillId")
    .populate("facultyId", "name email role");
  return res.json({ requests });
}

module.exports = { createOrUpdateProgress, reEvaluate, myProgress, requestMentor, myRequests };

