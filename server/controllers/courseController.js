import asyncHandler from "express-async-handler";
import axios from "axios";

import dotenv from "dotenv";
dotenv.config();

const BASE_URL = process.env.CANVAS_BASE_URL;

// @desc Get all courses
// @route GET /api/courses
// @access Private
const getCourses = asyncHandler(async (req, res) => {
  // Check for canvas token in request headers
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Missing or invalid token" });
  }

  const canvasToken = authHeader.split(" ")[1];

  const response = await axios.get(`${BASE_URL}/api/v1/courses`, {
    headers: {
      Authorization: `Bearer ${canvasToken}`,
    },
  });

  return res.status(200).json(response.data);
});

export { getCourses };
