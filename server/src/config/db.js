import fs from "fs/promises";
import path from "path";
import pg from "pg";
import { fileURLToPath } from "url";

const { Pool } = pg;
const currentFilePath = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFilePath);
const schemaPath = path.resolve(currentDir, "../db/schema.sql");

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

export const query = (text, params = []) => pool.query(text, params);

const initializeSchema = async () => {
  const schemaSql = await fs.readFile(schemaPath, "utf-8");
  await pool.query(schemaSql);
  console.log("Database schema verified");
};

const connectDatabase = async () => {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not defined");
  }

  await pool.query("SELECT 1");
  console.log("PostgreSQL connected");
  await initializeSchema();
};

export default connectDatabase;
