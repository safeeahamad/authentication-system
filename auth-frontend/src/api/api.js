const API_URL = "http://localhost:3000/api";

export const api = async (endpoint, options = {}) => {

    const sendRequest = () => {
        return fetch(`${API_URL}${endpoint}`, {
            ...options,
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                ...options.headers
            }
        });
    };

    let response = await sendRequest();

    if (
        response.status === 401 &&
        endpoint !== "/auth/refresh" &&
        endpoint !== "/auth/login" &&
        endpoint !== "/auth/forgot-password" &&
        endpoint !== "/auth/reset-password"
    ) {

        const refreshResponse = await fetch(
            `${API_URL}/auth/refresh`,
            {
                method: "POST",
                credentials: "include"
            }
        );

        if (refreshResponse.ok) {
            response = await sendRequest();
        }
    }

    const data = await response.json();

    return {
        status: response.status,
        ok: response.ok,
        data
    };
};