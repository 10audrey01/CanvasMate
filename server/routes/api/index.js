import express from "express";

const router = express.Router();

// Adds /courses to the API URL
import courses from "./courses.js";
router.use("/courses", courses);
import users from "./users.js";
router.use("/users", users);

export default router;
