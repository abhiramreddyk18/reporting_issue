import { Router } from "express";

import { uploadIssueImage } from "../controllers/uploadController.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadImage } from "../middleware/uploadMiddleware.js";

const router = Router();

router.post("/image", protect, uploadImage.single("image"), uploadIssueImage);

export default router;
