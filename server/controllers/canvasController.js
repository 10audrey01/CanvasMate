import asyncHandler from "express-async-handler";
import axios from "axios";
import User from "../models/userModel.js";

import dotenv from "dotenv";
dotenv.config();

// @desc Checks if the canvas access token is valid for Canvas API calls
// @route GET /api/canvas/check
// @access Public
const BASE_URL = process.env.CANVAS_BASE_URL;

const checkAccessToken = asyncHandler(async (req, res) => {
  const canvasToken = req.headers["canvas-token"];
  try {
    const response = await axios.get(`${BASE_URL}/api/v1/accounts`, {
    headers: {
      Authorization: `Bearer ${canvasToken}`,
    },
    });
    return res.status(200).json(response.data);
  } catch (error) {
    console.error("Error with access token");
    return res.status(401).json({ message: "Access token check unsuccessful" });
  }
  
})

// @desc Queries Canvas for courses and assignments.
// If the Course or assignment does not exist in the database or an assignment is different from the one in the database, it adds it to the database
// The route also returns a response containing the todoLists associated with a user
// @route GET /api/users/canvas/sync
// @access Private
const getAndSyncCanvasCoursesAndAssignments = asyncHandler(async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const canvasCourses = await getCourses(req);

    for (const course of canvasCourses) {
      const courseId = course.id;
      const courseName = course.course_code;

      // Check if the course is already in the user's todo lists
      const existingList = user.todoLists.find(
        (list) => list._id.toString() === courseId.toString()
      );

      if (!existingList) {
        console.log("Course not found in user's todo lists, trying to add it");
        // Get the assignments for the course
        const assignments = await getAssignments(req, courseId);

        // Format the assignments to match the todo list task structure
        const formattedAssignments = assignments.map((assignment) => ({
          _id: assignment.id.toString(),
          taskName: assignment.name,
          dueDate: assignment.due_at,
          pointsPossible: assignment.points_possible,
          completed: assignment.has_submitted_submissions,
          type: "canvas",
        }));
        const randomHex = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
        // Create a new todo list for the course
        await User.updateOne(
          { _id: user.id },
          {
            $addToSet: {
              todoLists: {
                _id: courseId.toString(),
                listName: courseName,
                colour: randomHex,
                type: "canvas",
                tasks: formattedAssignments,
              }
            }
          }
        );
      } else {

        console.log("Course found in user's todo lists");
        // If the course is already in the user's todo lists,
        const assignments = await getAssignments(req, courseId);

        const formattedAssignments = assignments.map((assignment) => ({
          _id: assignment.id.toString(),
          taskName: assignment.name,
          dueDate: assignment.due_at,
          pointsPossible: assignment.points_possible,
          completed: assignment.has_submitted_submissions,
          type: "canvas",
        }));

        // Check if the assignment in canvas has been changed since it was last added to the database
        for (const newTask of formattedAssignments) {
          const existingTaskIndex = existingList.tasks.findIndex(
            (task) =>
              task._id.toString() === newTask._id.toString() &&
              task.type === "canvas"
          );

          if (existingTaskIndex !== -1) {
            const existingTask = existingList.tasks[existingTaskIndex];
            const fieldsToCheck = [
              "taskName",
              "dueDate",
              "completed",
              "pointsPossible",
            ];

            const hasChanges = fieldsToCheck.some((field) => {
              let existingVal = existingTask[field];
              let newVal = newTask[field];

              // Normalize dueDate to ISO string
              if (field === "dueDate") {
                existingVal = new Date(existingVal).toISOString();
                newVal = new Date(newVal).toISOString();
              }

              return (
                (existingVal?.toString() || "") !== (newVal?.toString() || "")
              );
            });

            if (hasChanges) {
              console.log(
                `Changes to assignment ${existingTask.taskName} have been found, updating assignment`
              );
              // Update only changed fields
              existingList.tasks[existingTaskIndex] = {
                ...existingTask,
                ...newTask,
              };
            }
          }
        }
      }
    }
    
    user.todoLists.forEach((list, index) => {
      if (list.position === undefined) {
        list.position = index;
      }
    });
    await user.save();

    // Return the updated todo lists
    const updatedTodoLists = user.todoLists.map((list) => ({
      _id: list._id,
      listName: list.listName,
      colour: list.colour,
      type: list.type,
      tasks: list.tasks,
      isViewing: list.isViewing,
      position: list.position,
    }));

    return res.status(200).json(updatedTodoLists);
  } catch (error) {
    console.error("Error syncing Canvas courses and assignments:", error);
    return res.status(500).json({
      message: "Failed to sync Canvas courses and assignments",
      error: error.message,
    });
  }
});

// Helper method to get the courses
const getCourses = asyncHandler(async (req) => {
  // Check for canvas token in request headers
  const canvasToken = req.headers["canvas-token"];

  if (!canvasToken) {
    return null;
  }
  try {
    const response = await axios.get(`${BASE_URL}/api/v1/courses`, {
      headers: {
        Authorization: `Bearer ${canvasToken}`,
      },
    });
    return response.data;
  } catch (error) {
    throw new Error(
      `Failed to get courses from Canvas: ${
        error.response ? error.response.data : error.message
      }`
    );
  }
});

// Helper method to get the assignments
const getAssignments = asyncHandler(async (req, courseId) => {
  // Check for canvas token in request headers
  const canvasToken = req.headers["canvas-token"];

  if (!canvasToken) {
    return null;
  }

  try {
    const response = await axios.get(
      `${BASE_URL}/api/v1/courses/${courseId}/assignments`,
      {
        headers: {
          Authorization: `Bearer ${canvasToken}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    throw new Error(
      `Failed to get assignments for course ${courseId}: ${
        error.response ? error.response.data : error.message
      }`
    );
  }
});

export { getAndSyncCanvasCoursesAndAssignments, checkAccessToken };
