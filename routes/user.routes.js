
import express from "express";

import { authenticateUser } from "../middleware/auth.middleware.js";

import { getUserProfile } from "../controllers/user.controller.js";

const router = express.Router();

// Protected profile route
router.get("/profile",authenticateUser,getUserProfile);

export default router;
