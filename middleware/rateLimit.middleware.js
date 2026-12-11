
// import { rateLimit } from "express-rate-limit";

// export const loginLimiter = rateLimit({
//     windowMs: 15 * 60 * 1000,

//     limit: 10,

//     standardHeaders: "draft-8",
//     legacyHeaders: false,

//     skipSuccessfulRequests: true,

//     message: {
//         success: false,
//         message: "Too many login attempts. Please try again later."
//     }
// });



// export const forgotPasswordLimiter = rateLimit({
//     windowMs: 60 * 60 * 1000,

//     limit: 5,

//     standardHeaders: "draft-8",
//     legacyHeaders: false,

//     message: {
//         success: false,
//         message: "Too many password reset requests. Please try again later."
//     }
// });


// export const resendVerificationLimiter = rateLimit({
//     windowMs: 60 * 60 * 1000,

//     limit: 5,

//     standardHeaders: "draft-8",
//     legacyHeaders: false,

//     message: {
//         success: false,
//         message: "Too many verification email requests. Please try again later."
//     }
// });



// export const verifyEmailLimiter = rateLimit({
//     windowMs: 15 * 60 * 1000,

//     limit: 10,

//     standardHeaders: "draft-8",
//     legacyHeaders: false,

//     message: {
//         success: false,
//         message: "Too many email verification attempts. Please try again later."
//     }
// });







// export const resetPasswordLimiter = rateLimit({
//     windowMs: 15 * 60 * 1000,

//     limit: 10,

//     standardHeaders: "draft-8",
//     legacyHeaders: false,

//     message: {
//         success: false,
//         message: "Too many password reset attempts. Please try again later."
//     }
// });







// export const registerLimiter = rateLimit({
//     windowMs: 60 * 60 * 1000,

//     limit: 5,

//     standardHeaders: "draft-8",
//     legacyHeaders: false,

//     message: {
//         success: false,
//         message: "Too many registration attempts. Please try again later."
//     }
// });










import { rateLimit } from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import { redisClient } from "../config/redis.js";

// Create a separate Redis storage namespace for each limiter.
const createRedisStore = (prefix) => {
    return new RedisStore({
        sendCommand: (...args) => redisClient.call(...args),
        prefix
    });
};

export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    store: createRedisStore("login:"),
    passOnStoreError: false,
    message: {
        success: false,
        message: "Too many login attempts. Please try again later."
    }
});

export const forgotPasswordLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    store: createRedisStore("forgot-password:"),
    passOnStoreError: false,
    message: {
        success: false,
        message: "Too many password reset requests. Please try again later."
    }
});

export const resendVerificationLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    store: createRedisStore("resend-verification:"),
    passOnStoreError: false,
    message: {
        success: false,
        message: "Too many verification email requests. Please try again later."
    }
});

export const verifyEmailLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    store: createRedisStore("verify-email:"),
    passOnStoreError: false,
    message: {
        success: false,
        message: "Too many email verification attempts. Please try again later."
    }
});

export const resetPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    store: createRedisStore("reset-password:"),
    passOnStoreError: false,
    message: {
        success: false,
        message: "Too many password reset attempts. Please try again later."
    }
});

export const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    store: createRedisStore("register:"),
    passOnStoreError: false,
    message: {
        success: false,
        message: "Too many registration attempts. Please try again later."
    }
});



