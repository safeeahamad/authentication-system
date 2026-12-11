import express from "express";

import {
    registerUser,
    loginUser,
    logoutUser,
    refreshAccessToken,
    verifyEmail,
    resendVerificationEmail
} from "../controllers/auth.controller.js";
import {
    forgotPassword,
    resetPassword
} from "../controllers/auth.controller.js";
import { loginLimiter } from "../middleware/rateLimit.middleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login",loginLimiter,loginUser);
router.post("/verify-email", verifyEmail);
router.post("/resend-verification", resendVerificationEmail);
router.post("/forgot-password", forgotPassword);

router.post("/reset-password", resetPassword);
router.post("/refresh", refreshAccessToken);
router.post("/logout", logoutUser);

export default router;


