import express from "express";
import asyncHandler from "express-async-handler";
import axios from "axios";
import User from "../models/userModel.js";

import dotenv from "dotenv";
dotenv.config();

//"https://canvas.instructure.com";
const BASE_URL = process.env.CANVAS_BASE_URL;

// @desc Get all courses
// @route GET /api/courses
// @access Private
const getAndSyncCanvasCoursesAndAssignments = asyncHandler(async (req, res) => {


  try {

  const user = await User.findById(req.user.id);  
  const canvasCourses = await getCourses(req);

  for (const course of canvasCourses) {
    const courseId = course.id;
    const courseName = course.course_code;

    // Check if the course is already in the user's todo lists
    const existingList = user.todoLists.find((list) => list._id.toString() === courseId.toString());

    if (!existingList) {
      console.log("Course not found in user's todo lists, trying to add it");
      // Get the assignments for the course
      const assignments = await getAssignments(req, courseId);

      // Format the assignments to match the todo list task structure
      const formattedAssignments = assignments.map((assignment) => ({
        _id: assignment.id.toString(),
        taskName: assignment.name,
        dueDate: assignment.due_at,
        completed: assignment.has_submitted_submissions,
      }));

      // Create a new todo list for the course
      user.todoLists.push({
        _id: courseId.toString(),
        listName: courseName,
        type: "canvas",
        tasks: formattedAssignments,
      });
    } else {
        console.log("Course found in user's todo lists, updating tasks");
      // If the course is already in the user's todo lists, update the tasks
      const assignments = await getAssignments(req, courseId);
      const formattedAssignments = assignments.map((assignment) => ({
        _id: assignment.id,
        taskName: assignment.name,
        dueDate: assignment.due_at,
        pointsPossible: assignment.points_possible,
        completed: assignment.has_submitted_submissions,
      }));

      existingList.tasks = formattedAssignments;
    }
  }
  // Save the updated user document
  await user.save();

  // Return the updated todo lists
    const updatedTodoLists = user.todoLists.map((list) => ({
        id: list._id,
        listName: list.listName,
        type: list.type,
        tasks: list.tasks,
    }));

  return res.status(200).json(updatedTodoLists);
} catch (error){
    console.error("Error syncing Canvas courses and assignments:", error);
    return res.status(500).json({ message: "Failed to sync Canvas courses and assignments", error: error.message });
}
});



// Helper method to get the courses
const getCourses = asyncHandler(async (req) => {
    // Check for canvas token in request headers
    const canvasToken = req.headers['canvas-token'];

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
      throw new Error(`Failed to get courses from Canvas: ${error.response ? error.response.data : error.message}`);
    }
});


// Helper method to get the assignments
const getAssignments = asyncHandler(async (req, courseId) => {
  // Check for canvas token in request headers
  const canvasToken = req.headers['canvas-token'];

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
    throw new Error(`Failed to get assignments for course ${courseId}: ${error.response ? error.response.data : error.message}`);
  }
});



export { getAndSyncCanvasCoursesAndAssignments };
