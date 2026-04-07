import { Router } from "express";

import { getCurrentUser, loginUser, registerUser, updateCurrentUser } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getCurrentUser);
router.patch("/me", protect, updateCurrentUser);

export default router;
