import { Router } from "express";

import {
  addReportToIssue,
  createIssue,
  findNearbyIssue,
  getIssueById,
  listIssues,
  upvoteIssue
} from "../controllers/issueController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", listIssues);
router.get("/nearby", findNearbyIssue);
router.get("/:issueId", getIssueById);
router.post("/", protect, createIssue);
router.post("/:issueId/reports", protect, addReportToIssue);
router.post("/:issueId/upvote", protect, upvoteIssue);

export default router;
