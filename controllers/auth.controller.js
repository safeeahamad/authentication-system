
import User from "../models/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import cookieOptions from "../config/cookieOptions.js";
import accessCookieOptions from "../config/cookieOptions.js";
import refreshCookieOptions from "../config/refreshCookieOptions.js";
import {
    generateResetToken,
    hashResetToken
} from "../utils/passwordReset.utils.js";

import sendPasswordResetEmail
    from "../utils/sendPasswordResetEmail.js";
import RefreshToken from "../models/refreshToken.model.js";

import {
    hashRefreshToken,
    createAccessToken,
    createRefreshToken
} from "../utils/token.utils.js";


import {
    generateVerificationToken,
    hashVerificationToken
} from "../utils/emailVerification.utils.js";

import sendVerificationEmail from "../utils/sendVerificationEmail.js";

export const registerUser = async (req, res) => {
    try {
        // 1. Get data from request body
        const { name, email, password } = req.body;

        // 2. Check required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        // 3. Validate password length
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters"
            });
        }

        // 4. Check whether user already exists
        const existingUser = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User already exists"
            });
        }

        // 5. Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // 6. Create user
        const verificationToken = generateVerificationToken();

        const verificationTokenHash =
            hashVerificationToken(verificationToken);

        const newUser = await User.create({
            name,
            email: email.trim().toLowerCase(),
            password: hashedPassword,

            isEmailVerified: false,

            emailVerificationTokenHash: verificationTokenHash,

            emailVerificationExpires:
                new Date(Date.now() + 15 * 60 * 1000)
        });

        // Send verification email
        await sendVerificationEmail(
            newUser.email,
            verificationToken
        );

        return res.status(201).json({
            success: true,
            message: "Registration successful. Please verify your email."
        });
    } catch (error) {
        // Handle duplicate email race condition
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        console.error("Registration Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};








// LOGIN CONTROLLER
export const loginUser = async (req, res) => {
    try {
        // 1. Get email and password
        const { email, password } = req.body;

        // 2. Validate input
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // 3. Find user in database
        // Explicitly select password because schema has select: false
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        // 4. Check whether user exists
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }
        if (!user.isEmailVerified) {
            return res.status(403).json({
                success: false,
                message: "Please verify your email before logging in"
            });
        }
        if (user.lockUntil && user.lockUntil > new Date()) {
            return res.status(429).json({
                success: false,
                message: "Account temporarily locked. Try again later."
            });
        }

        // 5. Compare entered password with stored hash
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        // 6. Check password
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // 7. Generate JWT token
        // Generate access token
        const accessToken = createAccessToken(user._id);

        // Generate refresh token and save its hash in MongoDB
        const refreshToken = await createRefreshToken(user._id);

        // Set both cookies
        res.cookie("token", accessToken, accessCookieOptions);

        res.cookie(
            "refreshToken",
            refreshToken,
            refreshCookieOptions
        );

        return res.status(200).json({
            success: true,
            message: "Login successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error("Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};






export const logoutUser = async (req, res) => {
    try {
        const refreshToken = req.cookies?.refreshToken;

        if (refreshToken) {
            const tokenHash = hashRefreshToken(refreshToken);

            await RefreshToken.updateOne(
                {
                    tokenHash,
                    revokedAt: null
                },
                {
                    $set: { revokedAt: new Date() }
                }
            );
        }

        res.clearCookie("token", {
            ...accessCookieOptions,
            maxAge: undefined
        });

        res.clearCookie("refreshToken", {
            ...refreshCookieOptions,
            maxAge: undefined
        });

        return res.status(200).json({
            success: true,
            message: "Logged out successfully"
        });

    } catch (error) {
        console.error("Logout Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


export const refreshAccessToken = async (req, res) => {
    try {
        const oldToken = req.cookies?.refreshToken;

        if (!oldToken) {
            return res.status(401).json({
                success: false,
                message: "Refresh token missing. Please login again."
            });
        }

        // Hash the token received from the browser
        const tokenHash = hashRefreshToken(oldToken);

        // Find its database record
        const storedToken = await RefreshToken.findOne({
            tokenHash
        });

        if (!storedToken) {
            return res.status(401).json({
                success: false,
                message: "Invalid refresh token. Please login again."
            });
        }

        // Reject expired or revoked tokens
        if (
            storedToken.revokedAt ||
            storedToken.expiresAt <= new Date()
        ) {
            return res.status(401).json({
                success: false,
                message: "Refresh token expired or revoked."
            });
        }

        const user = await User.findById(storedToken.user);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User no longer exists."
            });
        }

        // Revoke the old token
        const consumedToken = await RefreshToken.findOneAndUpdate(
            {
                _id: storedToken._id,
                revokedAt: null,
                expiresAt: { $gt: new Date() }
            },
            {
                $set: { revokedAt: new Date() }
            },
            {
                new: true
            }
        );

        if (!consumedToken) {
            return res.status(401).json({
                success: false,
                message: "Refresh token is no longer valid."
            });
        }

        // Issue new tokens
        const newAccessToken = createAccessToken(user._id);
        const newRefreshToken = await createRefreshToken(user._id);

        // Set new cookies
        res.cookie(
            "token",
            newAccessToken,
            accessCookieOptions
        );

        res.cookie(
            "refreshToken",
            newRefreshToken,
            refreshCookieOptions
        );

        return res.status(200).json({
            success: true,
            message: "Access token refreshed successfully"
        });

    } catch (error) {
        console.error("Token Refresh Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};




export const verifyEmail = async (req, res) => {
    try {
        const { token } = req.body;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: "Verification token is required"
            });
        }

        const tokenHash = hashVerificationToken(token);

        const user = await User.findOne({
            emailVerificationTokenHash: tokenHash,
            emailVerificationExpires: { $gt: new Date() }
        }).select("+emailVerificationTokenHash +emailVerificationExpires");

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired verification link"
            });
        }

        user.isEmailVerified = true;

        // Remove the token after successful verification
        user.emailVerificationTokenHash = null;
        user.emailVerificationExpires = null;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Email verified successfully"
        });

    } catch (error) {
        console.error("Email Verification Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};





export const resendVerificationEmail = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        // Use a generic response to reduce email enumeration
        if (!user || user.isEmailVerified) {
            return res.status(200).json({
                success: true,
                message: "If the account needs verification, an email will be sent."
            });
        }

        const verificationToken = generateVerificationToken();

        const verificationTokenHash =
            hashVerificationToken(verificationToken);

        user.emailVerificationTokenHash = verificationTokenHash;

        user.emailVerificationExpires =
            new Date(Date.now() + 15 * 60 * 1000);

        await user.save();

        await sendVerificationEmail(
            user.email,
            verificationToken
        );

        return res.status(200).json({
            success: true,
            message: "If the account needs verification, an email will be sent."
        });

    } catch (error) {
        console.error("Resend Verification Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};





export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        // Same response whether the account exists or not
        const genericResponse = {
            success: true,
            message:
                "If an account exists with this email, a password reset link will be sent."
        };

        if (!user) {
            return res.status(200).json(genericResponse);
        }

        // Generate a new reset token
        const resetToken = generateResetToken();

        // Hash the token before storing it
        const resetTokenHash = hashResetToken(resetToken);

        // Set expiry to 15 minutes
        user.passwordResetTokenHash = resetTokenHash;

        user.passwordResetExpires = new Date(
            Date.now() + 15 * 60 * 1000
        );

        await user.save();

        // Send original token through email
        await sendPasswordResetEmail(
            user.email,
            resetToken
        );

        return res.status(200).json(genericResponse);

    } catch (error) {
        console.error("Forgot Password Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};



export const resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Token and new password are required"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters"
            });
        }

        // Hash the token received from the frontend
        const tokenHash = hashResetToken(token);

        // Find user with matching, unexpired reset token
        const user = await User.findOne({
            passwordResetTokenHash: tokenHash,
            passwordResetExpires: {
                $gt: new Date()
            }
        }).select(
            "+passwordResetTokenHash +passwordResetExpires"
        );

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset link"
            });
        }

        // Hash the new password
        const hashedPassword = await bcrypt.hash(
            newPassword,
            12
        );

        // Update password
        user.password = hashedPassword;

        // Make reset token unusable
        user.passwordResetTokenHash = null;
        user.passwordResetExpires = null;

        await user.save();

        // Revoke all active refresh tokens for this user
        await RefreshToken.updateMany(
            {
                user: user._id,
                revokedAt: null
            },
            {
                $set: {
                    revokedAt: new Date()
                }
            }
        );

        return res.status(200).json({
            success: true,
            message: "Password reset successfully. Please log in again."
        });

    } catch (error) {
        console.error("Reset Password Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};
