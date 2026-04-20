const bcrypt = require("bcryptjs");
const { validationResult } = require("express-validator");
const Skill = require("../models/Skill");
const StudentProgress = require("../models/StudentProgress");
const MentorRequest = require("../models/MentorRequest");
const User = require("../models/User");

/* ─── Analytics ─────────────────────────────────────────────────────────── */
async function analytics(req, res) {
  const [skillCount, progressCount, requestCount, userCount] = await Promise.all([
    Skill.countDocuments(),
    StudentProgress.countDocuments(),
    MentorRequest.countDocuments(),
    User.countDocuments({ role: { $in: ["student", "faculty"] } }),
  ]);

  // Gap distribution buckets
  const gapBucketsAgg = await StudentProgress.aggregate([
    {
      $bucket: {
        groupBy: "$gap",
        boundaries: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 101],
        default: "other",
        output: { count: { $sum: 1 } },
      },
    },
  ]);

  const mentorEffectivenessAgg = await MentorRequest.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  const skillPerformanceAgg = await StudentProgress.aggregate([
    { $group: { _id: "$skillId", avgScore: { $avg: "$score" }, avgGap: { $avg: "$gap" }, count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 20 },
  ]);

  const skillIds = skillPerformanceAgg.map((x) => x._id);
  const skills = await Skill.find({ _id: { $in: skillIds } }).select("name");
  const skillNameMap = new Map(skills.map((s) => [s._id.toString(), s.name]));

  const skillPerformance = skillPerformanceAgg.map((x) => ({
    skillId: x._id,
    skillName: skillNameMap.get(x._id.toString()) || "Unknown",
    avgScore: Number(x.avgScore.toFixed(2)),
    avgGap: Number(x.avgGap.toFixed(2)),
    count: x.count,
  }));

  // Faculty effectiveness
  const facultyStats = await MentorRequest.aggregate([
    { $match: { facultyId: { $ne: null } } },
    {
      $group: {
        _id: "$facultyId",
        total: { $sum: 1 },
        accepted: { $sum: { $cond: [{ $eq: ["$status", "accepted"] }, 1, 0] } },
        rejected: { $sum: { $cond: [{ $eq: ["$status", "rejected"] }, 1, 0] } },
        pending: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] } },
      },
    },
    { $sort: { total: -1 } },
    { $limit: 10 },
  ]);

  const facultyIds = facultyStats.map((f) => f._id);
  const facultyUsers = await User.find({ _id: { $in: facultyIds } }).select("name email");
  const facultyMap = new Map(facultyUsers.map((f) => [f._id.toString(), { name: f.name, email: f.email }]));

  const mentorEffectiveness = facultyStats.map((f) => ({
    ...f,
    name: facultyMap.get(f._id.toString())?.name || "Unknown",
    email: facultyMap.get(f._id.toString())?.email || "",
  }));

  // Student progress over time (last 30 days by day)
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const progressOverTime = await StudentProgress.aggregate([
    { $match: { createdAt: { $gte: thirtyDaysAgo } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        count: { $sum: 1 },
        avgScore: { $avg: "$score" },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return res.json({
    totals: { skillCount, progressCount, requestCount, userCount },
    gapBuckets: gapBucketsAgg,
    mentorEffectiveness,
    skillPerformance,
    progressOverTime,
    rawMentorStatus: mentorEffectivenessAgg,
  });
}

/* ─── User CRUD ──────────────────────────────────────────────────────────── */
async function listUsers(req, res) {
  const { role } = req.query;
  const filter = role ? { role } : { role: { $in: ["student", "faculty"] } };
  const users = await User.find(filter).populate("expertise", "name").select("-password").sort({ createdAt: -1 });
  return res.json({ users });
}

async function createUser(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: "Validation failed", errors: errors.array() });

  const { name, email, password, role, expertise } = req.body;

  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ message: "Email already registered" });

  if (!["student", "faculty"].includes(role)) {
    return res.status(400).json({ message: "Role must be student or faculty" });
  }

  const user = await User.create({ name, email, password, role, expertise: expertise || [] });
  const populated = await User.findById(user._id).populate("expertise", "name").select("-password");
  return res.status(201).json({ user: populated });
}

async function updateUser(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: "Validation failed", errors: errors.array() });

  const { id } = req.params;
  const { name, email, password, expertise } = req.body;

  const user = await User.findById(id);
  if (!user) return res.status(404).json({ message: "User not found" });

  if (name !== undefined) user.name = name;
  if (email !== undefined) {
    const dup = await User.findOne({ email, _id: { $ne: id } });
    if (dup) return res.status(400).json({ message: "Email already in use" });
    user.email = email;
  }
  if (password !== undefined && password.length >= 6) {
    user.password = password; // pre-save hook hashes it
    user.markModified("password");
  }
  if (expertise !== undefined) user.expertise = expertise;

  await user.save();
  const populated = await User.findById(user._id).populate("expertise", "name").select("-password");
  return res.json({ user: populated });
}

async function deleteUser(req, res) {
  const { id } = req.params;
  const user = await User.findById(id);
  if (!user) return res.status(404).json({ message: "User not found" });
  if (user.role === "admin") return res.status(400).json({ message: "Cannot delete admin user" });
  await user.deleteOne();
  return res.json({ message: "User deleted" });
}

module.exports = { analytics, listUsers, createUser, updateUser, deleteUser };
