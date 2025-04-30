import "dotenv/config";

import express from "express";
import cors from "cors";
import morgan from "morgan";
import mongoose from "mongoose";

import routes from "./routes/routes.js";
import errorHandler from "./middleware/errorMiddleware.js";

const app = express();
const PORT = 8080;

app.get("/api/home", (req, res) => {
  res.json({
    message: "Hello from the server!",
  });
});

// Configure middleware (logging, CORS support, JSON parsing support, static files support)
app.use(morgan("combined"));
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

app.use("/", routes);

// Error handling middleware
app.use(errorHandler);

// Connect to the database. Only start the server if the connection is successful
mongoose
  .connect(process.env.MONGO_DB_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(
        `Connect to database and server is running on http://localhost:${PORT}`
      );
    });
  })
  .catch((err) => {
    console.error("Error connecting to MongoDB:", err);
  });
