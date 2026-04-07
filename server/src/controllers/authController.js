import bcrypt from "bcryptjs";

import { query } from "../config/db.js";
import generateToken from "../utils/generateToken.js";

const mapUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  bio: user.bio || "",
  city: user.city || "",
  profileImageUrl: user.profile_image_url || ""
});

export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      const error = new Error("Name, email, and password are required");
      error.statusCode = 400;
      throw error;
    }

    if (password.length < 6) {
      const error = new Error("Password must be at least 6 characters long");
      error.statusCode = 400;
      throw error;
    }

    const existingUser = await query(`SELECT id FROM users WHERE email = $1`, [email.toLowerCase()]);
    if (existingUser.rows[0]) {
      const error = new Error("Email is already registered");
      error.statusCode = 409;
      throw error;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await query(
      `
        INSERT INTO users (name, email, password_hash, role)
        VALUES ($1, $2, $3, 'user')
        RETURNING id, name, email, role, bio, city, profile_image_url, created_at, updated_at
      `,
      [name, email.toLowerCase(), passwordHash]
    );
    const user = result.rows[0];

    res.status(201).json({
      user: mapUser(user),
      token: generateToken(user.id)
    });
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await query(
      `
        SELECT id, name, email, role, bio, city, profile_image_url, password_hash
        FROM users
        WHERE email = $1
      `,
      [email.toLowerCase()]
    );
    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      throw error;
    }

    res.json({
      user: mapUser(user),
      token: generateToken(user.id)
    });
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (req, res) => {
  res.json({ user: req.user });
};

export const updateCurrentUser = async (req, res, next) => {
  try {
    const { name, bio, city, profileImageUrl } = req.body;

    if (!name || !name.trim()) {
      const error = new Error("Name is required");
      error.statusCode = 400;
      throw error;
    }

    const result = await query(
      `
        UPDATE users
        SET name = $2,
            bio = $3,
            city = $4,
            profile_image_url = $5,
            updated_at = NOW()
        WHERE id = $1
        RETURNING id, name, email, role, bio, city, profile_image_url, created_at, updated_at
      `,
      [req.user.id, name.trim(), bio?.trim() || "", city?.trim() || "", profileImageUrl || ""]
    );

    res.json({
      user: mapUser(result.rows[0])
    });
  } catch (error) {
    next(error);
  }
};
