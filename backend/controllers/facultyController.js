const { validationResult } = require("express-validator");
const MentorRequest = require("../models/MentorRequest");
const User = require("../models/User");

async function setExpertise(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: "Validation failed", errors: errors.array() });

  const { expertise } = req.body; // array of skillIds
  const user = await User.findById(req.user._id);
  if (!user) return res.status(404).json({ message: "User not found" });

  user.expertise = expertise;
  await user.save();
  return res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role, expertise: user.expertise } });
}

async function myRequests(req, res) {
  const requests = await MentorRequest.find({
    $or: [{ facultyId: req.user._id }, { facultyId: null }],
    status: "pending",
  })
    .populate("studentId", "name email")
    .populate("skillId");

  return res.json({ requests });
}

async function acceptRequest(req, res) {
  const { id } = req.params;
  const request = await MentorRequest.findById(id);
  if (!request) return res.status(404).json({ message: "Request not found" });

  // Allow accepting unassigned requests too
  if (request.facultyId && request.facultyId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "Forbidden: request belongs to another faculty" });
  }

  request.facultyId = req.user._id;
  request.status = "accepted";
  await request.save();

  return res.json({ request });
}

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
  request.feedback = feedback || request.feedback;
  await request.save();

  return res.json({ request });
}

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

module.exports = { setExpertise, myRequests, acceptRequest, rejectRequest, updateProgressNote };

