import transporter from "../config/email.js";

const sendVerificationEmail = async (email, token) => {

    const verificationLink =
        `${process.env.CLIENT_URL}/verify-email?token=${encodeURIComponent(token)}`;

    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: "Verify your email address",

        html: `
            <h2>Welcome to our application!</h2>

            <p>Please verify your email address by clicking below.</p>

            <a href="${verificationLink}">
                Verify Email
            </a>

            <p>This link expires in 15 minutes.</p>

            <p>If you did not create this account, you can ignore this email.</p>
        `
    });
};

export default sendVerificationEmail;