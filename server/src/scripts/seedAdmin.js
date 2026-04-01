import bcrypt from "bcryptjs";
import dotenv from "dotenv";

import { pool } from "../config/db.js";

dotenv.config();

const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || "Platform Admin";

  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required to seed an admin");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `
      INSERT INTO users (name, email, password_hash, role)
      VALUES ($1, $2, $3, 'admin')
      ON CONFLICT (email)
      DO UPDATE SET
        name = EXCLUDED.name,
        password_hash = EXCLUDED.password_hash,
        role = 'admin',
        updated_at = NOW()
      RETURNING id, name, email, role
    `,
    [name, email.toLowerCase(), passwordHash]
  );

  console.log("Admin account ready:", result.rows[0]);
  await pool.end();
};

seedAdmin().catch(async (error) => {
  console.error("Failed to seed admin", error);
  await pool.end();
  process.exit(1);
});
