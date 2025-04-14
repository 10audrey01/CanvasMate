import express from "express";

const router = express.Router();

// Register a new user
router.post("/register", (req, res) => {
    const { username, password } = req.body;
    res.status(201).json({ message: "User registered successfully", username, password });
});

// Login a user
router.post("/login", (req, res) => {
    const { username, password } = req.body;
    // Logic to register the user
    // For example, save the user to a database
    res.status(201).json({ message: "User registered successfully", username, password });
  });

export default router;