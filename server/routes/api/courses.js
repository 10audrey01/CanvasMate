import express from "express";
import axios from "axios";

import dotenv from "dotenv";
dotenv.config();

const router = express.Router();

// The Nimble Narwhals token: 7~vQmNTHfDUEzZmzwJXeDxtGP8Y4zB4cZ4VhFF9XuH7uvN2efvnhnnELZ4EDyGU67K
const ACCESS_TOKEN = process.env.CANVAS_ACCESS_TOKEN;
//"https://canvas.instructure.com";
const BASE_URL = process.env.CANVAS_BASE_URL;

router.get("/", async (req, res) => {
  try {
    const response = await axios.get(`${BASE_URL}/api/v1/courses`, {
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`,
      },
    });
    res.json(response.data);
  } catch (error) {
    console.error("Error fetching courses:", error);
    res.status(500).json({ error: "Failed to fetch courses" });
  }
});

export default router;
