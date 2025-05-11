import express from "express";

const router = express.Router();

import users from "./users.js";
router.use("/users", users);
import canvas from "./canvas.js"
router.use("/canvas", canvas)

export default router;
