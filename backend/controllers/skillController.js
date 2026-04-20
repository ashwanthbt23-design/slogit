const { validationResult } = require("express-validator");
const Skill = require("../models/Skill");

async function listSkills(req, res) {
  const skills = await Skill.find().sort({ name: 1 });
  return res.json({ skills });
}

async function createSkill(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: "Validation failed", errors: errors.array() });

  const { name, targetPercentage } = req.body;
  const existing = await Skill.findOne({ name });
  if (existing) return res.status(400).json({ message: "Skill already exists" });

  const skill = await Skill.create({ name, targetPercentage });
  return res.status(201).json({ skill });
}

async function updateSkill(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: "Validation failed", errors: errors.array() });

  const { id } = req.params;
  const { name, targetPercentage } = req.body;
  const skill = await Skill.findById(id);
  if (!skill) return res.status(404).json({ message: "Skill not found" });

  if (name !== undefined) skill.name = name;
  if (targetPercentage !== undefined) skill.targetPercentage = targetPercentage;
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

module.exports = { listSkills, createSkill, updateSkill, deleteSkill };

