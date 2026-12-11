
import { useState } from "react";
import {
    useSearchParams,
    useNavigate
} from "react-router-dom";

import { api } from "../api/api";

function ResetPassword() {

    const [params] = useSearchParams();
    const navigate = useNavigate();

    const token = params.get("token");

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [message, setMessage] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!token) {
            setMessage("Reset token is missing.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setMessage("Passwords do not match.");
            return;
        }

        try {
            const result = await api("/auth/reset-password", {
                method: "POST",
                body: JSON.stringify({
                    token,
                    newPassword
                })
            });

            setMessage(result.data.message);

            if (result.ok) {
                navigate("/login");
            }

        } catch (error) {
            setMessage("Password reset failed.");
        }
    };

    return (
        <div>
            <h2>Reset Password</h2>

            <form onSubmit={handleSubmit}>

                <input
                    type="password"
                    placeholder="New password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    minLength={8}
                    required
                />

                <input
                    type="password"
                    placeholder="Confirm password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    minLength={8}
                    required
                />

                <button type="submit">
                    Reset Password
                </button>

            </form>

            <p>{message}</p>
        </div>
    );
}

export default ResetPassword;
