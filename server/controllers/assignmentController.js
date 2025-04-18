import express from "express";
import asyncHandler from "express-async-handler";
import axios from "axios";

import dotenv from "dotenv";
dotenv.config();

//"https://canvas.instructure.com";
const BASE_URL = process.env.CANVAS_BASE_URL;

// @desc Get all courses
// @route GET /api/courses
// @access Private
const getAssignments = asyncHandler(async (req, res) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Missing or invalid token" });
  }

  // Check for canvas token in request headers
  const canvasToken = authHeader.split(" ")[1];

  const courseId = req.params.courseId; // Extract course_id from request parameters
  const response = await axios.get(
    `${BASE_URL}/api/v1/courses/${courseId}/assignments`,
    {
      headers: {
        Authorization: `Bearer ${canvasToken}`,
      },
    }
  );

  return res.status(200).json(response.data);
});

export { getAssignments };
