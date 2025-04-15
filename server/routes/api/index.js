import express from "express";

const router = express.Router();

// Adds /courses to the API URL
import courses from "./courses.js";
router.use("/courses", courses);

export default router;
