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
});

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
});

// @desc Get user todo lists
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
});

// @desc Add a new todo list
// @route POST /api/users/todoLists
// @access Private
const addTodoList = asyncHandler(async (req, res) => {
  const { listName } = req.body;
  const user = await User.findById(req.user.id);

  if (!listName) {
    return res.status(401).json({ message: "Invalid username or password" });
    throw new Error("List name is required");
  }

  user.todoLists.push({
    listName,
    tasks: [],
  });

  await user.save();

  const addedTodoList = user.todoLists[user.todoLists.length - 1];
  console.log("addedTodoList in backend:", addedTodoList);

  res.status(201).json({
    message: "Todo list added",
    addedTodoList,
  });
});

// @desc Add a task to a todo list 
// @route PUT /api/users/todoLists
// @access Private
const addTaskToTodoList = asyncHandler(async (req, res) => {
  const { listId, task } = req.body;
  const user = await User.findById(req.user.id);

  if (!listId || !task) {
    return res.status(400).json({ message: "List id or task is required" });
  }

  const todoList = user.todoLists.find((list) => list._id.toString() === listId.toString());
  if (!todoList) {
    return res.status(400).json({ message: "Todo list not found" });
  }

  todoList.tasks.push(task);
  await user.save();
  console.log("Task added successfully");

  res.status(200).json({
    message: "Task added to todo list",
    updatedList: todoList,
  });
});

// @desc Edit a task in a todo list
// @route PATCH /api/users/todoLists/tasks
// @access Private
const editTaskInTodoList = asyncHandler(async (req, res) => {
  const { listId, taskId, updatedFields } = req.body;
  const user = await User.findById(req.user.id);

  if (!listId || !taskId || !updatedFields) {
    return res
      .status(400)
      .json({ message: "List name, task ID, or updated fields are required" });
  }

  const todoList = user.todoLists.find((list) => list._id.toString() === listId.toString());
  if (!todoList) {
    return res.status(404).json({ message: "Todo list not found" });
  }

  const task = todoList.tasks.id(taskId);
  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }

  // Update only the provided fields
  Object.keys(updatedFields).forEach((key) => {
    task[key] = updatedFields[key];
  });

  await user.save();
  console.log("Task updated successfully");

  res.status(200).json({
    message: "Task updated",
    todoLists: user.todoLists,
  });
});

// @desc Edit a todo list
// @route PATCH /api/users/todoLists/tasks
// @access Private
const editTodoList = asyncHandler(async (req, res) => {
  const { listId, updatedFields } = req.body;
  const user = await User.findById(req.user.id);

  if (!listId|| !updatedFields) {
    return res
      .status(400)
      .json({ message: "List id and updated fields are required" });
  }

  const todoList = user.todoLists.find((list) => list._id.toString() === listId.toString());
  if (!todoList) {
    return res.status(404).json({ message: "Todo list not found" });
  }


  // Update only the provided fields
  Object.keys(updatedFields).forEach((key) => {
    todoList[key] = updatedFields[key];
  });

  await user.save();
  console.log("Todo List updated successfully");

  res.status(200).json({
    message: "TodoList updated",
    todoLists: user.todoLists,
  });
});

// @desc Add a subtask to a task 
// @route PUT /api/users/todoLists/tasks
// @access Private
const addSubtaskToTask = asyncHandler(async (req, res) => {
  const { listId, taskId, subtask } = req.body;
  const user = await User.findById(req.user.id);

  if (!listId || !taskId || !subtask) {
    return res.status(400).json({ message: "List name or task id or subtask name is required" });
  }

  const todoList = user.todoLists.find((list) => list._id.toString() === listId.toString());
  if (!todoList) {
    return res.status(400).json({ message: "Todo list not found" });
  }

  const task = todoList.tasks.id(taskId);
  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }

  task.subtasks.push(subtask);
  await user.save();
  console.log("subTask added successfully");

  res.status(200).json({
    message: "subtask added to Task",
    todoLists: user.todoLists,
  });
});

// @desc Delete subtask 
// @route DELETE /api/users/todoLists/tasks/subtasks
// @access Private
const deleteSubtask = asyncHandler(async (req, res) => {
  const { listId, taskId, subtaskId } = req.body;
  const user = await User.findById(req.user.id);

  if (!listId || !taskId || !subtaskId) {
    return res.status(400).json({ message: "List name or task ID or subtask ID is required" });
  }

  const todoList = user.todoLists.find((list) => list._id.toString() === listId.toString());
  if (!todoList) {
    return res.status(400).json({ message: "Todo list not found" });
  }

  const task = todoList.tasks.id(taskId);
  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }

  task.subtasks = task.subtasks.filter((sub) => sub._id.toString() !== subtaskId.toString());
  await user.save();
  console.log("subTask removed successfully");

  res.status(200).json({
    message: "subtask removed",
    todoLists: user.todoLists,
  });
});

// @desc Edit a subtask
// @route PATCH /api/users/todoLists/tasks/subtasks
// @access Private
const editSubtask = asyncHandler(async (req, res) => {
  const { listId, taskId, subtaskId, updatedFields } = req.body;
  const user = await User.findById(req.user.id);

  if (!listId || !taskId || !updatedFields || !subtaskId) {
    return res
      .status(400)
      .json({ message: "List name, task ID, subtask ID and updated fields are required" });
  }

  const todoList = user.todoLists.find((list) => list._id.toString() === listId.toString());
  if (!todoList) {
    return res.status(404).json({ message: "Todo list not found" });
  }

  const task = todoList.tasks.id(taskId);
  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }

  const subtask = task.subtasks.id(subtaskId);
  if (!subtask) {
    return res.status(404).json({ message: "Subtask not found" });
  }

  // Update only the provided fields
  Object.keys(updatedFields).forEach((key) => {
    subtask[key] = updatedFields[key];
  });

  await user.save();
  console.log("Subtask updated successfully");

  res.status(200).json({
    message: "Subtask updated",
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
export {
  registerUser,
  loginUser,
  getMe,
  generateAccessToken,
  getTodoLists,
  addTodoList,
  addTaskToTodoList,
  editTaskInTodoList,
  editTodoList,
  editSubtask,
  addSubtaskToTask,
  deleteSubtask
};
