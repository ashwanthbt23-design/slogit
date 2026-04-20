const { validationResult } = require("express-validator");
const MentorRequest = require("../models/MentorRequest");
const User = require("../models/User");

/* ─── Faculty dashboard stats ────────────────────────────────────────────── */
async function myStats(req, res) {
  const facultyId = req.user._id;

  const [total, accepted, rejected, pending] = await Promise.all([
    MentorRequest.countDocuments({ facultyId }),
    MentorRequest.countDocuments({ facultyId, status: "accepted" }),
    MentorRequest.countDocuments({ facultyId, status: "rejected" }),
    MentorRequest.countDocuments({ facultyId, status: "pending" }),
  ]);

  // Recent requests (last 5)
  const recentRequests = await MentorRequest.find({ facultyId })
    .populate("studentId", "name email")
    .populate("skillId", "name")
    .sort({ createdAt: -1 })
    .limit(5);

  return res.json({ stats: { total, accepted, rejected, pending }, recentRequests });
}

/* ─── Set expertise ──────────────────────────────────────────────────────── */
async function setExpertise(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: "Validation failed", errors: errors.array() });

  const { expertise } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) return res.status(404).json({ message: "User not found" });

  user.expertise = expertise;
  await user.save();
  return res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role, expertise: user.expertise } });
}

/* ─── My pending requests ────────────────────────────────────────────────── */
async function myRequests(req, res) {
  const { status } = req.query;
  const filter = {
    $or: [{ facultyId: req.user._id }, { facultyId: null }],
  };
  if (status && status !== "all") filter.status = status;
  else if (!status) filter.status = "pending";

  const requests = await MentorRequest.find(filter)
    .populate("studentId", "name email")
    .populate("skillId", "name")
    .sort({ createdAt: -1 });

  return res.json({ requests });
}

/* ─── All requests for this faculty (any status) ─────────────────────────── */
async function allMyRequests(req, res) {
  const { status } = req.query;
  const filter = { facultyId: req.user._id };
  if (status && status !== "all") filter.status = status;

  const requests = await MentorRequest.find(filter)
    .populate("studentId", "name email")
    .populate("skillId", "name")
    .sort({ createdAt: -1 });

  return res.json({ requests });
}

/* ─── Accept request ─────────────────────────────────────────────────────── */
async function acceptRequest(req, res) {
  const { id } = req.params;
  const request = await MentorRequest.findById(id);
  if (!request) return res.status(404).json({ message: "Request not found" });

  if (request.facultyId && request.facultyId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "Forbidden: request belongs to another faculty" });
  }

  request.facultyId = req.user._id;
  request.status = "accepted";
  await request.save();

  return res.json({ request });
}

/* ─── Reject request ─────────────────────────────────────────────────────── */
async function rejectRequest(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: "Validation failed", errors: errors.array() });

  const { id } = req.params;
  const { feedback } = req.body;

  const request = await MentorRequest.findById(id);
  if (!request) return res.status(404).json({ message: "Request not found" });

  if (request.facultyId && request.facultyId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "Forbidden: request belongs to another faculty" });
  }

  request.facultyId = req.user._id;
  request.status = "rejected";
  request.feedback = feedback || "";
  await request.save();

  return res.json({ request });
}

/* ─── Update progress note ───────────────────────────────────────────────── */
async function updateProgressNote(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: "Validation failed", errors: errors.array() });

  const { id } = req.params;
  const { progressNote, feedback } = req.body;

  const request = await MentorRequest.findById(id);
  if (!request) return res.status(404).json({ message: "Request not found" });
  if (!request.facultyId || request.facultyId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "Forbidden: only assigned faculty can update" });
  }

  if (progressNote !== undefined) request.progressNote = progressNote;
  if (feedback !== undefined) request.feedback = feedback;
  await request.save();
  return res.json({ request });
}

module.exports = { myStats, setExpertise, myRequests, allMyRequests, acceptRequest, rejectRequest, updateProgressNote };
