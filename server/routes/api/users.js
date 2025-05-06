import express from "express";
const router = express.Router();
import protect from "../../middleware/authMiddleware.js";
import {
  registerUser,
  loginUser,
  getMe,
  getTodoLists,
  addTodoList,
  addTaskToTodoList,
  editTaskInTodoList,
  editTodoList,
  deleteTaskInTodoList,
  addSubtaskToTask,
  deleteSubtask,
  editSubtask, 
  deleteTodoList
} from "../../controllers/userController.js";
import { getAndSyncCanvasCoursesAndAssignments } from "../../controllers/canvasController.js";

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

// @desc Sync Canvas courses and assignments to user's todoLists and return them
// @route GET /api/users/canvas/sync
// @access Private
router.get("/canvas/sync", protect, getAndSyncCanvasCoursesAndAssignments);

// @desc Get user todo lists
// @route GET /api/users/todoLists
// @access Private
router.get("/todoLists", protect, getTodoLists);

// @desc Add a todo list 
// @route POST /api/users/todoLists
// @access Private
router.post("/todoLists", protect, addTodoList);

// @desc Edit a todo list 
// @route PATCH /api/users/todoLists
// @access Private
router.patch("/todoLists", protect, editTodoList);

// @desc Delete a todoList
// @route DELETE /api/users/todoLists
// @access Private
router.delete("/todoLists", protect, deleteTodoList);

// @desc Add a task to a todo list 
// @route PUT /api/users/todoLists
// @access Private
router.put("/todoLists", protect, addTaskToTodoList);

// @desc Edit a task in a todo list 
// @route PATCH /api/users/todoLists
// @access Private
router.patch("/todoLists/tasks", protect, editTaskInTodoList);

// @desc Delete a task in a todo list
// @route DELETE /api/users/todoLists/tasks
// @access Private
router.delete("/todoLists/tasks", protect, deleteTaskInTodoList);

// @desc Add a subtask to a task 
// @route PUT /api/users/todoLists/tasks
// @access Private
router.put("/todoLists/tasks", protect, addSubtaskToTask);

// @desc Edit a subtask 
// @route PATCH /api/users/todoLists/tasks/subtasks
// @access Private
router.patch("/todoLists/tasks/subtasks", protect, editSubtask);

// @desc Delete a subtask
// @route DELETE /api/users/todoLists/tasks/subtasks
// @access Private
router.delete("/todoLists/tasks/subtasks", protect, deleteSubtask);

export default router;
