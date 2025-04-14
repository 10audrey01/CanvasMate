import express from "express";
import User from "../../models/userModel.js";
const router = express.Router();
import bcrypt from "bcrypt";

// Register a new user
router.post("/register", async (req, res) => {
    const { username, password } = req.body;

    // Check if the user already exists
    const userAvailable = await User.findOne({ username });
    if (userAvailable) {
        return res.status(400).json({ message: "User already exists" });
    }
   
    // Create a new user
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = User.create({
        username,
        password: hashedPassword,
    });

    console.log(newUser);
    if (newUser) {
        return res.status(201).json({ message: "User created successfully" });
    }
    return res.status(400).json({ message: "User not created" });

});

// Login a user
router.post("/login", (req, res) => {
    const { username, password } = req.body;
    // Logic to register the user
    // For example, save the user to a database
    res.status(201).json({ message: "User registered successfully", username, password });
  });

export default router;