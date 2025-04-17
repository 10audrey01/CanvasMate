import express from "express";
import { getAssignments } from "../../controllers/assignmentsController.js";

const router = express.Router();

// @desc Get all courses
// @route GET /api/:courseId/assignments
// @access Private
router.get("/:courseId", getAssignments);

export default router;
