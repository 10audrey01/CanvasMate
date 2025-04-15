import express from "express";
import User from "../../models/userModel.js";
const router = express.Router();
import bcrypt from "bcrypt";
import asyncHandler from "express-async-handler";
import jwt from "jsonwebtoken";
import protect from "../../middleware/authMiddleware.js";

// @desc Register a user
// @route POST /api/users/register
// @access Public
router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "Please fill in all fields" });
    }

    // Check if the user already exists
    const userAvailable = await User.findOne({ username });
    if (userAvailable) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Create a new user
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      username,
      password: hashedPassword,
    });

    console.log(newUser);
    if (newUser) {
      console.log("User created successfully");
      return res.status(201).json({
        _id: newUser._id,
        username: newUser.username,
        token: generateAccessToken(newUser._id),
      });
    }
    return res.status(400).json({ message: "User not created" });
  })
);

// @desc Login a user
// @route POST /api/users/login
// @access Public
router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { username, password } = req.body;

    // Check if the user exists
    const user = await User.findOne({ username });

    // Check if the password is correct
    if (user && (await bcrypt.compare(password, user.password))) {
      console.log("User logged in successfully");
      return res.status(200).json({
        _id: user._id,
        username: user.username,
        token: generateAccessToken(user._id),
      });
    } else {
      return res.status(401).json({ message: "Invalid username or password" });
    }
  })
);

// @desc Get user details
// @route GET /api/users/me
// @access Private
router.get(
  "/me", protect,
  asyncHandler(async (req, res) => {
    const {id, username} = await User.findById(req.user.id);
    res.status(200).json({
      id,
      username
    });
}));

// Generate JWT token
const generateAccessToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });
};

export default router;
