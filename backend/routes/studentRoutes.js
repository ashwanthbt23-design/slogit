const express = require("express");
const { body } = require("express-validator");
const { protect, authorize } = require("../middleware/auth");
const {
  createOrUpdateProgress,
  reEvaluate,
  myProgress,
  requestMentor,
  myRequests,
} = require("../controllers/studentController");

const router = express.Router();

router.use(protect, authorize("student"));

router.get("/progress", myProgress);

router.post(
  "/progress",
  [body("skillId").notEmpty().withMessage("skillId is required"), body("score").isFloat({ min: 0, max: 100 })],
  createOrUpdateProgress
);

router.put(
  "/progress/:id/re-evaluate",
  [body("score").isFloat({ min: 0, max: 100 }).withMessage("Score must be 0-100")],
  reEvaluate
);

router.post("/mentor-requests", [body("skillId").notEmpty().withMessage("skillId is required")], requestMentor);
router.get("/mentor-requests", myRequests);

module.exports = router;

