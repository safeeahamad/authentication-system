
import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/api";

function ForgotPassword() {

    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setMessage("");

        try {
            const result = await api("/auth/forgot-password", {
                method: "POST",
                body: JSON.stringify({ email })
            });

            setMessage(
                result.data.message ||
                "If an account exists, a password reset link will be sent."
            );

        } catch (error) {
            setMessage("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h2>Forgot Password</h2>

            <p>
                Enter your registered email address.
                If an account exists, you will receive a reset link.
            </p>

            <form onSubmit={handleSubmit}>

                <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Sending..." : "Send Reset Link"}
                </button>

            </form>

            <p>{message}</p>

            <Link to="/login">Back to Login</Link>
        </div>
    );
}

export default ForgotPassword;
