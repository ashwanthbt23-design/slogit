const express = require("express");
const { body } = require("express-validator");
const { listSkills, createSkill, updateSkill, deleteSkill, addLevel, updateLevel, deleteLevel } = require("../controllers/skillController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.get("/", protect, listSkills);

// Skill CRUD (admin only)
router.post(
  "/",
  protect,
  authorize("admin"),
  [
    body("name").trim().notEmpty().withMessage("Skill name is required"),
    body("targetPercentage").isFloat({ min: 0, max: 100 }),
    body("description").optional().isString(),
    body("levels").optional().isArray(),
  ],
  createSkill
);

router.put(
  "/:id",
  protect,
  authorize("admin"),
  [
    body("name").optional().trim().notEmpty(),
    body("targetPercentage").optional().isFloat({ min: 0, max: 100 }),
    body("description").optional().isString(),
    body("levels").optional().isArray(),
  ],
  updateSkill
);

router.delete("/:id", protect, authorize("admin"), deleteSkill);

// Level sub-document management (admin only)
router.post("/:id/levels", protect, authorize("admin"), addLevel);
router.put("/:id/levels/:levelId", protect, authorize("admin"), updateLevel);
router.delete("/:id/levels/:levelId", protect, authorize("admin"), deleteLevel);

module.exports = router;
