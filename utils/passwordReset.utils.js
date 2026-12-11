
import crypto from "node:crypto";

// Generate a cryptographically secure random token
export const generateResetToken = () => {
    return crypto.randomBytes(32).toString("hex");
};

// Store only the SHA-256 hash in MongoDB
export const hashResetToken = (token) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};
