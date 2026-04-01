import pg from "pg";

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

export const query = (text, params = []) => pool.query(text, params);

const connectDatabase = async () => {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not defined");
  }

  await pool.query("SELECT 1");
  console.log("PostgreSQL connected");
};

export default connectDatabase;
