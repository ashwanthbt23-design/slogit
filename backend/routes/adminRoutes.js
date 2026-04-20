const express = require("express");
const { body } = require("express-validator");
const { protect, authorize } = require("../middleware/auth");
const { analytics, listUsers, createUser, updateUser, deleteUser } = require("../controllers/adminController");

const router = express.Router();

router.use(protect, authorize("admin"));

router.get("/analytics", analytics);

// User management
router.get("/users", listUsers);

router.post(
  "/users",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email required"),
    body("password").isLength({ min: 6 }).withMessage("Password min 6 chars"),
    body("role").isIn(["student", "faculty"]).withMessage("Role must be student or faculty"),
    body("expertise").optional().isArray(),
  ],
  createUser
);

router.put(
  "/users/:id",
  [
    body("name").optional().trim().notEmpty(),
    body("email").optional().isEmail(),
    body("password").optional().isLength({ min: 6 }),
    body("expertise").optional().isArray(),
  ],
  updateUser
);

router.delete("/users/:id", deleteUser);

module.exports = router;
