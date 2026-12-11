import crypto from "node:crypto";
import jwt from "jsonwebtoken";

import RefreshToken from "../models/refreshToken.model.js";

const REFRESH_TOKEN_DAYS = 7;

export const createAccessToken = (userId) => {
    return jwt.sign(
        { id: userId.toString() },
        process.env.JWT_SECRET,
        { expiresIn: "15m" }
    );
};

export const hashRefreshToken = (token) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};

export const createRefreshToken = async (userId) => {
    // Generate a random refresh token
    const token = crypto.randomBytes(64).toString("hex");

    // Hash it before storing it
    const tokenHash = hashRefreshToken(token);

    // Calculate expiration
    const expiresAt = new Date(
        Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000
    );

    await RefreshToken.create({
        user: userId,
        tokenHash,
        expiresAt
    });

    // Return the original token to set in the cookie
    return token;
};