import { useState } from "react";
import { api } from "../api/api";

function Register() {

    const [form, setForm] = useState({
        name: "",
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
            const result = await api("/auth/register", {
                method: "POST",
                body: JSON.stringify(form)
            });

            setMessage(result.data.message);

            if (result.ok) {
                setForm({
                    name: "",
                    email: "",
                    password: ""
                });
            }

        } catch (error) {
            setMessage("Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h2>Create Account</h2>

            <form onSubmit={handleSubmit}>

                <input
                    name="name"
                    placeholder="Name"
                    value={form.name}
                    onChange={handleChange}
                    required
                /> <br /><br />

                <input
                    name="email"
                    type="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={handleChange}
                    required
                />
                <br /><br />

                <input
                    name="password"
                    type="password"
                    placeholder="Password"
                    value={form.password}
                    onChange={handleChange}
                    minLength={8}
                    required
                />
<br /><br />
                <button disabled={loading}>
                    {loading ? "Registering..." : "Register"}
                </button>

            </form>

            <p>{message}</p>
        </div>
    );
}

export default Register;