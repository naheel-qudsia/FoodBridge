import { Pool } from "pg";
import {type PoolClient, type QueryResult, type QueryResultRow } from "pg";
// Create a connection pool for PostgreSQL
const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || "foodbridge",
  user: process.env.DB_USER || "foodbridge",
  password: process.env.DB_PASSWORD || "foodbridge_dev",

  // SSL enabled for Neon, disabled for local Docker
  ssl: process.env.DB_SSL === "true"
    ? { rejectUnauthorized: true }
    : false,
});

// Handle unexpected database errors
pool.on("error", (error) => {
  console.error("Unexpected database error:", error);
});

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<QueryResult<T>> {
  return pool.query<T>(text, params);
}

export async function withTransaction<T>(
  fn: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
export default pool;