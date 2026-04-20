const { validationResult } = require("express-validator");
const Skill = require("../models/Skill");

async function listSkills(req, res) {
  const skills = await Skill.find().sort({ name: 1 });
  return res.json({ skills });
}

async function createSkill(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: "Validation failed", errors: errors.array() });

  const { name, targetPercentage, description, levels } = req.body;
  const existing = await Skill.findOne({ name });
  if (existing) return res.status(400).json({ message: "Skill already exists" });

  const skill = await Skill.create({ name, targetPercentage, description: description || "", levels: levels || [] });
  return res.status(201).json({ skill });
}

async function updateSkill(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: "Validation failed", errors: errors.array() });

  const { id } = req.params;
  const { name, targetPercentage, description, levels } = req.body;
  const skill = await Skill.findById(id);
  if (!skill) return res.status(404).json({ message: "Skill not found" });

  if (name !== undefined) skill.name = name;
  if (targetPercentage !== undefined) skill.targetPercentage = targetPercentage;
  if (description !== undefined) skill.description = description;
  if (levels !== undefined) skill.levels = levels;
  await skill.save();

  return res.json({ skill });
}

async function deleteSkill(req, res) {
  const { id } = req.params;
  const skill = await Skill.findById(id);
  if (!skill) return res.status(404).json({ message: "Skill not found" });
  await skill.deleteOne();
  return res.json({ message: "Skill deleted" });
}

/* ─── Level sub-document management ─────────────────────────────────────── */
async function addLevel(req, res) {
  const { id } = req.params;
  const { name, topics, targetPercentage } = req.body;
  const skill = await Skill.findById(id);
  if (!skill) return res.status(404).json({ message: "Skill not found" });

  skill.levels.push({ name, topics: topics || [], targetPercentage: targetPercentage || 70 });
  await skill.save();
  return res.json({ skill });
}

async function updateLevel(req, res) {
  const { id, levelId } = req.params;
  const { name, topics, targetPercentage } = req.body;
  const skill = await Skill.findById(id);
  if (!skill) return res.status(404).json({ message: "Skill not found" });

  const level = skill.levels.id(levelId);
  if (!level) return res.status(404).json({ message: "Level not found" });

  if (name !== undefined) level.name = name;
  if (topics !== undefined) level.topics = topics;
  if (targetPercentage !== undefined) level.targetPercentage = targetPercentage;
  await skill.save();

  return res.json({ skill });
}

async function deleteLevel(req, res) {
  const { id, levelId } = req.params;
  const skill = await Skill.findById(id);
  if (!skill) return res.status(404).json({ message: "Skill not found" });

  skill.levels = skill.levels.filter((l) => l._id.toString() !== levelId);
  await skill.save();
  return res.json({ skill });
}

module.exports = { listSkills, createSkill, updateSkill, deleteSkill, addLevel, updateLevel, deleteLevel };
