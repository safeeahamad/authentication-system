
import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { api } from "../api/api";
import { Link } from "react-router-dom";

function VerifyEmail() {
    const [params] = useSearchParams();
    const navigate = useNavigate();

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const token = params.get("token");

    const handleVerify = async () => {
        if (!token) {
            setMessage("Verification token is missing.");
            return;
        }

        setLoading(true);

        try {
            const result = await api("/auth/verify-email", {
                method: "POST",
                body: JSON.stringify({ token })
            });

            if (result.ok) {
                setMessage("Email verified successfully! You can now log in.");
            } else {
                setMessage(result.data.message || "Email verification failed.");
            }

        } catch (error) {
            setMessage("Verification failed.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h2>Verify Your Email</h2>

            <p>Click below to verify your email address.</p>

            <button
                onClick={handleVerify}
                disabled={loading}
            >
                {loading ? "Verifying..." : "Verify Email"}
            </button>

            <p>{message}</p>

            {message.includes("successfully") && (
                <Link to="/login">Go to Login</Link>
            )}
        </div>
    );
}

export default VerifyEmail;
