import { Router } from "express";

import {
  addReportToIssue,
  addCommentToIssue,
  createIssue,
  findNearbyIssue,
  getIssueById,
  listIssues,
  listMyIssues,
  upvoteIssue
} from "../controllers/issueController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", listIssues);
router.get("/mine", protect, listMyIssues);
router.get("/nearby", findNearbyIssue);
router.get("/:issueId", getIssueById);
router.post("/", protect, createIssue);
router.post("/:issueId/reports", protect, addReportToIssue);
router.post("/:issueId/comments", protect, addCommentToIssue);
router.post("/:issueId/upvote", protect, upvoteIssue);

export default router;
