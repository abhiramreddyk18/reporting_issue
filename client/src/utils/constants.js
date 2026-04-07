export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const ISSUE_CATEGORIES = [
  "pothole",
  "garbage",
  "water",
  "streetlight",
  "drainage",
  "other"
];

export const ISSUE_STATUSES = ["pending", "in_progress", "resolved"];
