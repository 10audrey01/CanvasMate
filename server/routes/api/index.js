import express from "express";

const router = express.Router();

import users from "./users.js";
router.use("/users", users);
import courses from "./courses.js";
router.use("/courses", courses);
import assignments from "./assignments.js";
router.use("/assignments", assignments);
import canvas from "./canvas.js"
router.use("/canvas", canvas)

export default router;
