
import transporter from "../config/email.js";

const sendPasswordResetEmail = async (email, token) => {

    const resetLink =
        `${process.env.CLIENT_URL}/reset-password?token=${encodeURIComponent(token)}`;

    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: "Reset Your Password",

        html: `
            <h2>Password Reset Request</h2>

            <p>We received a request to reset your password.</p>

            <p>Click the link below to choose a new password:</p>

            <a href="${resetLink}">
                Reset Password
            </a>

            <p>This link expires in 15 minutes.</p>

            <p>If you did not request a password reset,
            you can ignore this email.</p>
        `
    });
};

export default sendPasswordResetEmail;
