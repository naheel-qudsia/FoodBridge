import { Pool } from "pg";

// Create a connection pool for PostgreSQL
const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || "foodbridge",
  user: process.env.DB_USER || "foodbridge",
  password: process.env.DB_PASSWORD || "foodbridge_dev",
});

// Handle unexpected database errors
pool.on("error", (error) => {
  console.error("Unexpected database error:", error);
});

export default pool;