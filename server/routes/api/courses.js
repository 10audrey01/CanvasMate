import express from "express";
import { getCourses } from "../../controllers/courseController.js";

const router = express.Router();

// @desc Get all courses
// @route GET /api/courses
// @access Private
router.get("/", getCourses);

export default router;
