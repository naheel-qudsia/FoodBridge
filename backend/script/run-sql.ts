
import "dotenv/config";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import pool from "../src/config/database";

async function runSqlFile() {
  const fileName = process.argv[2];

  const allowedFiles = ["schema.sql", "seed.sql"];

  if (!fileName || !allowedFiles.includes(fileName)) {
    console.error("Please specify schema.sql or seed.sql");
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
