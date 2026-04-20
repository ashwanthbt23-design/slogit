const express = require("express");
const { body } = require("express-validator");
const { protect, authorize } = require("../middleware/auth");
const {
  myStats,
  setExpertise,
  myRequests,
  allMyRequests,
  acceptRequest,
  rejectRequest,
  updateProgressNote,
} = require("../controllers/facultyController");

const router = express.Router();

router.use(protect, authorize("faculty"));

router.get("/stats", myStats);

router.put(
  "/expertise",
  [body("expertise").isArray({ min: 0 }).withMessage("expertise must be an array of skillIds")],
  setExpertise
);

router.get("/requests", myRequests);
router.get("/requests/all", allMyRequests);
router.post("/requests/:id/accept", acceptRequest);
router.post(
  "/requests/:id/reject",
  [body("feedback").notEmpty().withMessage("Rejection reason is required").isLength({ max: 1000 })],
  rejectRequest
);
router.put(
  "/requests/:id",
  [
    body("progressNote").optional().isString().isLength({ max: 2000 }),
    body("feedback").optional().isString().isLength({ max: 2000 }),
  ],
  updateProgressNote
);

module.exports = router;
