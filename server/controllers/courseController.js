import express from "express";
import asyncHandler from "express-async-handler";
import axios from "axios";

import dotenv from "dotenv";
dotenv.config();

const router = express.Router();

// The Nimble Narwhals token: 7~vQmNTHfDUEzZmzwJXeDxtGP8Y4zB4cZ4VhFF9XuH7uvN2efvnhnnELZ4EDyGU67K
const ACCESS_TOKEN = process.env.CANVAS_ACCESS_TOKEN;
//"https://canvas.instructure.com";
const BASE_URL = process.env.CANVAS_BASE_URL;

// @desc Get all courses
// @route GET /api/courses
// @access Private
const getCourses = asyncHandler(async (req, res) => {
  const response = await axios.get(`${BASE_URL}/api/v1/courses`, {
    headers: {
      Authorization: `Bearer ${ACCESS_TOKEN}`,
    },
  });
  return res.json(response.data);
});

export { getCourses };
