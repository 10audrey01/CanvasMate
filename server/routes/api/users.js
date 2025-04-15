import express from "express";
const router = express.Router();
import protect from "../../middleware/authMiddleware.js";
import {
  registerUser,
  loginUser,
  getMe,
} from "../../controllers/userController.js";

// @desc Register a user
// @route POST /api/users/register
// @access Public
router.post("/register", registerUser);

// @desc Login a user
// @route POST /api/users/login
// @access Public
router.post("/login", loginUser);

// @desc Get user details
// @route GET /api/users/me
// @access Private
router.get("/me", protect, getMe);

export default router;
