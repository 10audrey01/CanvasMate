import express from "express";
const router = express.Router();
import { checkAccessToken } from "../../controllers/canvasController.js";

// @desc Check access token
// @route GET /api/canvas/check
// @access Public
router.get("/check", checkAccessToken);

export default router;
