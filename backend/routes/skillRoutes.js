const express = require("express");
const { body } = require("express-validator");
const { listSkills, createSkill, updateSkill, deleteSkill } = require("../controllers/skillController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.get("/", protect, listSkills);

// Admin-only
router.post(
  "/",
  protect,
  authorize("admin"),
  [body("name").trim().notEmpty().withMessage("Skill name is required"), body("targetPercentage").isFloat({ min: 0, max: 100 })],
  createSkill
);

router.put(
  "/:id",
  protect,
  authorize("admin"),
  [
    body("name").optional().trim().notEmpty(),
    body("targetPercentage").optional().isFloat({ min: 0, max: 100 }),
  ],
  updateSkill
);

router.delete("/:id", protect, authorize("admin"), deleteSkill);

module.exports = router;

