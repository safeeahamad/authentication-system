
import { randomBytes } from "node:crypto";
import { doubleCsrf } from "csrf-csrf";

const isProduction = process.env.NODE_ENV === "production";

const sessionCookieName = isProduction
    ? "__Host-csrf-session"
    : "csrfSessionId";

const csrfCookieName = isProduction
    ? "__Host-csrf-token"
    : "csrfToken";

const sessionCookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000
};

// Create a stable identifier for the browser session.
export const ensureCsrfSession = (req, res, next) => {
    let sessionId = req.cookies?.[sessionCookieName];

    if (!sessionId) {
        sessionId = randomBytes(32).toString("hex");

        res.cookie(
            sessionCookieName,
            sessionId,
            sessionCookieOptions
        );

        req.cookies[sessionCookieName] = sessionId;
    }

    next();
};

// Configure CSRF protection.
const {
    generateCsrfToken,
    doubleCsrfProtection
} = doubleCsrf({
    getSecret: () => {
        if (!process.env.CSRF_SECRET) {
            throw new Error("CSRF_SECRET is missing");
        }

        return process.env.CSRF_SECRET;
    },

    getSessionIdentifier: (req) => {
        return req.cookies?.[sessionCookieName];
    },

    cookieName: csrfCookieName,

    cookieOptions: {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        path: "/",
        maxAge: 7 * 24 * 60 * 60 * 1000
    },

    getCsrfTokenFromRequest: (req) => {
        return req.headers["x-csrf-token"];
    },

    ignoredMethods: ["GET", "HEAD", "OPTIONS"]
});

export { generateCsrfToken, doubleCsrfProtection };
