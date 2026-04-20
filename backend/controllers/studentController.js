const { validationResult } = require("express-validator");
const Skill = require("../models/Skill");
const StudentProgress = require("../models/StudentProgress");
const MentorRequest = require("../models/MentorRequest");
const User = require("../models/User");
const { calculateGap } = require("../utils/gap");

/* ─── Analyze gap with Gemini AI ─────────────────────────────────────────── */
async function analyzeGap(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: "Validation failed", errors: errors.array() });

  const { skillId, levelName, lastTestScore, studiedTopics } = req.body;

  const skill = await Skill.findById(skillId);
  if (!skill) return res.status(404).json({ message: "Skill not found" });

  const score = Number(lastTestScore);
  let level = null;
  let targetPct = skill.targetPercentage;

  if (levelName && skill.levels && skill.levels.length > 0) {
    level = skill.levels.find((l) => l.name.toLowerCase() === levelName.toLowerCase());
    if (level) targetPct = level.targetPercentage;
  }

  const { gapPercentage, recommendation } = calculateGap(targetPct, score);

  // Build Gemini prompt
  const topicsText = level && level.topics.length > 0
    ? level.topics.join(", ")
    : "General concepts and fundamentals";

  const prompt = `You are an expert educational gap analysis AI for a learning management system.

Student is studying: "${skill.name}" — Level: "${levelName || "General"}"
Expected topics for this level: ${topicsText}
Student's last test score: ${score}%
Target score for this level: ${targetPct}%
Student says they have studied: "${studiedTopics || "Not specified"}"

Analyze the learning gap carefully and provide specific, actionable recommendations.

Return ONLY a valid JSON object (no markdown code blocks, no extra text) with this exact structure:
{
  "gapTopics": ["topic1", "topic2", "topic3"],
  "summary": "A 2-3 sentence analysis of the student's gap and what they need to focus on.",
  "websiteResources": [
    {"title": "Resource Name", "url": "https://actual-url.com/relevant-path", "description": "Why this helps"}
  ],
  "youtubeSearches": [
    {"query": "Search term for YouTube", "url": "https://www.youtube.com/results?search_query=encoded+query"}
  ],
  "practicePlatforms": [
    {"name": "Platform Name", "url": "https://platform-url.com", "description": "What to practice here"}
  ]
}

Requirements:
- gapTopics: 3-6 specific topics from the expected list that are likely weak based on score and studied content
- websiteResources: 3-5 links relevant to "${skill.name}" — use real sites like W3Schools, MDN, GeeksforGeeks, TutorialsPoint, Coursera, freeCodeCamp
- youtubeSearches: 3-4 searches, encode spaces as + in URLs
- practicePlatforms: 3-4 platforms like HackerRank, LeetCode, Codecademy, Khan Academy relevant to "${skill.name}"`;

  let aiAnalysis = null;

  try {
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
    if (!GEMINI_API_KEY) throw new Error("GEMINI_API_KEY not set");

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.25, maxOutputTokens: 1500 },
        }),
      }
    );

    const result = await response.json();
    const rawText = result?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    // Strip potential markdown code block wrappers
    const cleaned = rawText.replace(/```json\n?/gi, "").replace(/```\n?/gi, "").trim();
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      aiAnalysis = JSON.parse(jsonMatch[0]);
    }
  } catch (err) {
    console.error("Gemini API error:", err.message);
  }

  // Fallback if AI call failed
  if (!aiAnalysis) {
    const topicList = level ? level.topics : [];
    aiAnalysis = {
      gapTopics: topicList.slice(0, Math.min(4, topicList.length)),
      summary: `Your score of ${score}% is ${gapPercentage}% below the target of ${targetPct}%. Focus on the core topics of ${skill.name} to close this gap.`,
      websiteResources: [
        { title: "W3Schools", url: "https://www.w3schools.com", description: "Interactive tutorials and references" },
        { title: "GeeksforGeeks", url: "https://www.geeksforgeeks.org", description: "CS concepts, algorithms, and practice" },
        { title: "freeCodeCamp", url: "https://www.freecodecamp.org", description: "Free coding courses and certifications" },
      ],
      youtubeSearches: [
        { query: `${skill.name} ${levelName || ""} tutorial for beginners`, url: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${skill.name} ${levelName || ""} tutorial`)}` },
        { query: `${skill.name} crash course`, url: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${skill.name} crash course`)}` },
      ],
      practicePlatforms: [
        { name: "HackerRank", url: "https://www.hackerrank.com", description: "Skill-based coding challenges and certifications" },
        { name: "LeetCode", url: "https://leetcode.com", description: "Algorithm and data structure practice" },
        { name: "Codecademy", url: "https://www.codecademy.com", description: "Interactive skill-based learning paths" },
      ],
    };
  }

  // Save progress with AI analysis
  const progress = await StudentProgress.create({
    userId: req.user._id,
    skillId: skill._id,
    score,
    gap: gapPercentage,
    suggestions: aiAnalysis.gapTopics || [],
    recommendation,
    status: "active",
    history: [{ score, gap: gapPercentage }],
    levelName: levelName || "",
    studiedTopics: studiedTopics || "",
    aiAnalysis,
  });

  return res.status(201).json({ progress, aiAnalysis, gap: gapPercentage, recommendation, score, targetPct });
}

/* ─── Create / update progress (legacy simple route) ─────────────────────── */
async function createOrUpdateProgress(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: "Validation failed", errors: errors.array() });

  const { skillId, score } = req.body;
  const skill = await Skill.findById(skillId);
  if (!skill) return res.status(404).json({ message: "Skill not found" });

  const { gapPercentage, recommendation } = calculateGap(skill.targetPercentage, score);

  const progress = await StudentProgress.create({
    userId: req.user._id,
    skillId: skill._id,
    score,
    gap: gapPercentage,
    suggestions: [],
    recommendation,
    status: "active",
    history: [{ score, gap: gapPercentage }],
  });

  return res.status(201).json({ progress });
}

/* ─── Re-evaluate ────────────────────────────────────────────────────────── */
async function reEvaluate(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: "Validation failed", errors: errors.array() });

  const { id } = req.params;
  const { score } = req.body;

  const progress = await StudentProgress.findOne({ _id: id, userId: req.user._id }).populate("skillId");
  if (!progress) return res.status(404).json({ message: "Progress record not found" });

  const skill = progress.skillId;
  const { gapPercentage, recommendation } = calculateGap(skill.targetPercentage, score);

  progress.score = score;
  progress.gap = gapPercentage;
  progress.recommendation = recommendation;
  progress.history.push({ score, gap: gapPercentage });

  if (gapPercentage === 0) progress.status = "completed";

  await progress.save();
  return res.json({ progress });
}

/* ─── My progress ────────────────────────────────────────────────────────── */
async function myProgress(req, res) {
  const list = await StudentProgress.find({ userId: req.user._id })
    .populate("skillId")
    .sort({ createdAt: -1 });
  return res.json({ progress: list });
}

/* ─── Request mentor ─────────────────────────────────────────────────────── */
async function requestMentor(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: "Validation failed", errors: errors.array() });

  const { skillId, facultyId: requestedFacultyId } = req.body;
  const skill = await Skill.findById(skillId);
  if (!skill) return res.status(404).json({ message: "Skill not found" });

  // Check for existing pending request for this skill
  const existing = await MentorRequest.findOne({ studentId: req.user._id, skillId: skill._id, status: "pending" });
  if (existing) return res.status(400).json({ message: "You already have a pending request for this skill" });

  let faculty = null;
  if (requestedFacultyId) {
    faculty = await User.findOne({ _id: requestedFacultyId, role: "faculty" }).select("_id name email");
  }
  if (!faculty) {
    faculty = await User.findOne({ role: "faculty", expertise: skill._id }).select("_id name email");
  }

  const request = await MentorRequest.create({
    studentId: req.user._id,
    facultyId: faculty ? faculty._id : null,
    skillId: skill._id,
    status: "pending",
  });

  return res.status(201).json({ request, match: faculty });
}

/* ─── My mentor requests ─────────────────────────────────────────────────── */
async function myRequests(req, res) {
  const requests = await MentorRequest.find({ studentId: req.user._id })
    .populate("skillId")
    .populate("facultyId", "name email role")
    .sort({ createdAt: -1 });
  return res.json({ requests });
}

/* ─── Browse faculty mentors (for student) ───────────────────────────────── */
async function listMentors(req, res) {
  const { skill } = req.query;
  let filter = { role: "faculty" };

  if (skill) {
    const skillDoc = await Skill.findOne({ name: new RegExp(skill, "i") });
    if (skillDoc) filter.expertise = skillDoc._id;
  }

  const mentors = await User.find(filter)
    .populate("expertise", "name")
    .select("-password")
    .sort({ name: 1 });

  return res.json({ mentors });
}

module.exports = {
  analyzeGap,
  createOrUpdateProgress,
  reEvaluate,
  myProgress,
  requestMentor,
  myRequests,
  listMentors,
};
