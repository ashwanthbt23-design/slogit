const express = require("express");
const { protect, authorize } = require("../middleware/auth");
const { analytics } = require("../controllers/adminController");

const router = express.Router();

router.use(protect, authorize("admin"));

router.get("/analytics", analytics);

module.exports = router;

