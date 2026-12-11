import express from "express";
import "dotenv/config";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import {
    ensureCsrfSession,
    generateCsrfToken,
    doubleCsrfProtection
} from "./middleware/csrf.middleware.js";

import connectDB from "./config/db.js";
import { redisClient } from "./config/redis.js";

import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import mongoose from "mongoose";

const requiredEnvVariables = [
    "CLIENT_URL",
    "CSRF_SECRET"
];

if (process.env.NODE_ENV === "production") {
    requiredEnvVariables.push(
        "MONGODB_URI",
        "REDIS_URL"
    );
}

for (const variable of requiredEnvVariables) {
    if (!process.env[variable]) {
        throw new Error(`${variable} is missing`);
    }
}
const app = express();
// Trust Render's reverse proxy in production
if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

// Security headers
app.use(helmet());

// CORS
app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true
}));

// Body parsing with size limits
app.use(express.json({
    limit: "10kb"
}));

app.use(express.urlencoded({
    extended: true,
    limit: "10kb"
}));

// Cookie parsing
app.use(cookieParser());

// Initialize CSRF browser session
app.use(ensureCsrfSession);


// Database
await connectDB();

// Redis
const redisStatus = await redisClient.ping();

if (redisStatus !== "PONG") {
    throw new Error("Redis health check failed");
}

console.log("Redis is ready");



// CSRF token endpoint
app.get("/api/csrf-token", (req, res) => {
    const csrfToken = generateCsrfToken(req, res);
    
    res.status(200).json({
        success: true,
        csrfToken
    });
});





// CSRF protection
app.use("/api", doubleCsrfProtection);

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Authentication Backend is running"
    });
});
// Routes
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

// Graceful shutdown

let isShuttingDown = false;

const shutdown = async (signal) => {
    if (isShuttingDown) return;

    isShuttingDown = true;

    console.log(`${signal} received. Shutting down...`);

    server.close(async () => {
        try {
            await mongoose.connection.close();
            console.log("MongoDB connection closed");

            await redisClient.quit();
            console.log("Redis connection closed");

            process.exit(0);

        } catch (error) {
            console.error("Shutdown error:", error.message);
            process.exit(1);
        }
    });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
