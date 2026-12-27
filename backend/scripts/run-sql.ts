
import "dotenv/config";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import pool from "../src/config/database";

async function runSqlFile() {
  const fileName = process.argv[2];

  const allowedFiles = [
    "schema.sql",
    "seed.sql",
    "migrations/001_two_step_auth.sql",
<<<<<<< ours
    "migrations/002_message_read_cursors.sql",
=======
    "migrations/002_food_needs.sql",
    "migrations/003_admin_audit.sql",
>>>>>>> theirs
  ];

  if (!fileName || !allowedFiles.includes(fileName)) {
    console.error(
      `Please specify one of: ${allowedFiles.join(", ")}`
    );
    process.exitCode = 1;
    return;
  }

  const filename = resolve(
    process.cwd(),
    "database",
    fileName
  );

  try {
    const myQuery = readFileSync(filename, "utf8");

    console.log(`Executing ${fileName}...`);

    await pool.query(myQuery);

    console.log(`${fileName} executed successfully!`);

  } catch (error) {
    console.error(`Error executing ${fileName}:`, error);
    process.exitCode = 1;

  } finally {
    await pool.end();
  }
}

runSqlFile();
