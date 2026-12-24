import "dotenv/config";
import {app} from "./app";
import pool from "./config/database";

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  try {
    await pool.query("SELECT NOW()");

    console.log("Connected to PostgreSQL successfully!");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`FoodBridge API is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to connect to PostgreSQL:", error);
    process.exit(1);
  }
}

startServer();