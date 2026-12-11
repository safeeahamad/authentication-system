
import { useState } from "react";
import { api } from "../api/api";
import { Link, useNavigate } from "react-router-dom";

// import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Login() {

    const { fetchUser } = useAuth();

    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setMessage("");

        try {
            const result = await api("/auth/login", {
                method: "POST",
                body: JSON.stringify(form)
            });

            if (!result.ok) {
                setMessage(result.data.message);
                return;
            }

            // Fetch the authenticated user's profile
            const authenticatedUser = await fetchUser();

            if (!authenticatedUser) {
                setMessage(
                    "Login successful, but profile authentication failed."
                );
                return;
            }

            // Navigate only after updating AuthContext
            navigate("/dashboard");

        } catch (error) {
            console.error("Login error:", error);
            setMessage("Login failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h2>Login</h2>

            <br /><br />

            <form onSubmit={handleSubmit}>

                <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={handleChange}
                    required
                />

                <br /><br />

                <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={form.password}
                    onChange={handleChange}
                    required
                />

                <br /><br />

                <button type="submit" disabled={loading}>
                    {loading ? "Logging in..." : "Login"}
                </button>

            </form>
            <p>
    Don't have an account? <Link to="/register">Register</Link>
</p><br /><br />

            <p>
                <Link to="/forgot-password">
                    Forgot Password?
                </Link>
            </p>

            <p>{message}</p>
        </div>
    );
}

export default Login;
