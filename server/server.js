import express from "express";
import cors from "cors";
import morgan from "morgan";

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

import routes from "./routes/routes.js";
app.use("/", routes);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
