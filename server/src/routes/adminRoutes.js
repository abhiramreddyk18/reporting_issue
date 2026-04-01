import { Router } from "express";

import { listAdminIssues, updateIssueStatus } from "../controllers/adminController.js";
import { protect, requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect, requireAdmin);
router.get("/issues", listAdminIssues);
router.patch("/issues/:issueId/status", updateIssueStatus);

export default router;
