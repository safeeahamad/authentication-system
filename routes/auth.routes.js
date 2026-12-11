import express from "express";

import {
    registerUser,
    loginUser,
    logoutUser,
    refreshAccessToken,
    verifyEmail,
    resendVerificationEmail,
    forgotPassword,
    resetPassword
} from "../controllers/auth.controller.js";


import {
    loginLimiter,
    registerLimiter,
    forgotPasswordLimiter,
    resendVerificationLimiter,
    verifyEmailLimiter,
    resetPasswordLimiter
} from "../middleware/rateLimit.middleware.js";



const router = express.Router();

router.post(
    "/register",
    registerLimiter,
    registerUser
);

router.post("/login",loginLimiter,loginUser);


router.post(
    "/verify-email",
    verifyEmailLimiter,
    verifyEmail
);


router.post(
    "/resend-verification",
    resendVerificationLimiter,
    resendVerificationEmail
);


router.post(
    "/forgot-password",
    forgotPasswordLimiter,
    forgotPassword
);



router.post(
    "/reset-password",
    resetPasswordLimiter,
    resetPassword
);


router.post("/refresh", refreshAccessToken);
router.post("/logout", logoutUser);

export default router;


