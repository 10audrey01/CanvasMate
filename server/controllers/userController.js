import asyncHandler from "express-async-handler";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

// @desc Register a user
// @route POST /api/users/register
// @access Public
const registerUser = asyncHandler(async (req, res) => {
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
    });
  }
  return res.status(400).json({ message: "User not created" });
});

// @desc Login a user
// @route POST /api/users/login
// @access Public
const loginUser = asyncHandler(async (req, res) => {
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

// @desc Get user details
// @route GET /api/users/me
// @access Private
const getMe = asyncHandler(async (req, res) => {
    // Since we are using the protect middleware, we already have access to req.user
    const { id, username } = await User.findById(req.user.id);
    res.status(200).json({
      id,
      username,
    });
  })

// @desc Get user custom (NOT CANVAS) todo lists
// @route GET /api/users/todoLists
// @access Private
const getTodoLists = asyncHandler(async (req, res) => {
  // Since we are using the protect middleware, we already have access to req.user
  const user = await User.findById(req.user.id).select("username todoLists");

  res.status(200).json({
    id: user._id,
    username: user.username,
    todoLists: user.todoLists,
  });
})

// @desc Add a new custom todo list (NOT CANVAS) 
// @route POST /api/users/todoLists
// @access Private
const addTodoList = asyncHandler(async (req, res) => {
  const { listName } = req.body;
  const user = await User.findById(req.user.id);

  if (!listName) {
    res.status(400);
    throw new Error("List name is required");
  }

  user.todoLists.push({
    listName,
    tasks: [],
  });

  await user.save();

  res.status(201).json({
    message: "Todo list added",
    todoLists: user.todoLists,
  });
});


// Generate JWT token
const generateAccessToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });
};


// export registerUser function and generateAccessToken function
export { registerUser, loginUser, getMe, generateAccessToken, getTodoLists, addTodoList };
