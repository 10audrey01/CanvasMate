import express from "express";

const router = express.Router();

// Import the API routes
import api from "./api/index.js";
router.use("/api", api);

export default router;
