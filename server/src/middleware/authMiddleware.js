import jwt from "jsonwebtoken";

import { query } from "../config/db.js";

const extractToken = (headerValue = "") => {
  if (!headerValue.startsWith("Bearer ")) {
    return null;
  }

  return headerValue.split(" ")[1];
};

export const protect = async (req, _res, next) => {
  try {
    const token = extractToken(req.headers.authorization);

    if (!token) {
      const error = new Error("Authentication required");
      error.statusCode = 401;
      throw error;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const result = await query(
      `
        SELECT id, name, email, role, bio, city, profile_image_url, created_at, updated_at
        FROM users
        WHERE id = $1
      `,
      [decoded.id]
    );
    const user = result.rows[0];

    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 401;
      throw error;
    }

    req.user = user;
    next();
  } catch (error) {
    if (!error.statusCode) {
      error.statusCode = 401;
    }

    next(error);
  }
};

export const requireAdmin = (req, _res, next) => {
  if (!req.user || req.user.role !== "admin") {
    const error = new Error("Admin access required");
    error.statusCode = 403;
    return next(error);
  }

  next();
};
