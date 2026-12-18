import express from "express";
import cors from "cors";
import corsOptions from "./config/cors";

const app = express();

// Configure CORS before registering routes.
app.use(cors(corsOptions));

// Parse incoming JSON requests.
app.use(express.json());

// Health check endpoint.
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "success",
    message: "FoodBridge API is running",
  });
});

export default app;