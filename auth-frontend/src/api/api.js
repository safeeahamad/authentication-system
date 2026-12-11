
const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// Keep CSRF token in memory.
let csrfToken = null;
let csrfTokenPromise = null;

// Shared refresh promise prevents concurrent refresh requests.
let refreshPromise = null;

// Fetch CSRF token from backend.
const getCsrfToken = async () => {
    if (csrfToken) return csrfToken;

    if (!csrfTokenPromise) {
        csrfTokenPromise = (async () => {
            const response = await fetch(`${API_URL}/csrf-token`, {
                method: "GET",
                credentials: "include"
            });

            if (!response.ok) {
                throw new Error("Unable to obtain CSRF token");
            }

            const data = await response.json();

            if (!data.csrfToken) {
                throw new Error("CSRF token missing from response");
            }

            csrfToken = data.csrfToken;
            return csrfToken;
        })();

        try {
            return await csrfTokenPromise;
        } finally {
            csrfTokenPromise = null;
        }
    }

    return csrfTokenPromise;
};

// Refresh access token only once, even with multiple 401 responses.
const refreshAccessToken = async () => {

    if (!refreshPromise) {
        refreshPromise = (async () => {
            try {
                const token = await getCsrfToken();

                const response = await fetch(`${API_URL}/auth/refresh`, {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRF-Token": token
                    }
                });

                return response.ok;

            } catch (error) {
                console.error("Token refresh failed:", error);
                return false;
            } finally {
                refreshPromise = null;
            }
        })();
    }

    return refreshPromise;
};

export const api = async (endpoint, options = {}) => {

    const method = (options.method || "GET").toUpperCase();

    const safeMethods = ["GET", "HEAD", "OPTIONS"];

    const token = safeMethods.includes(method)
        ? null
        : await getCsrfToken();

    const sendRequest = () => fetch(`${API_URL}${endpoint}`, {
        ...options,
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...options.headers,
            ...(token ? { "X-CSRF-Token": token } : {})
        }
    });

    let response = await sendRequest();

    // Refresh access token if required.
    if (
        response.status === 401 &&
        endpoint !== "/auth/refresh" &&
        endpoint !== "/auth/login" &&
        endpoint !== "/auth/forgot-password" &&
        endpoint !== "/auth/reset-password"
    ) {

        const refreshed = await refreshAccessToken();

        if (refreshed) {
            // Retry original request with the new access token.
            response = await sendRequest();
        }
    }

    // Safely handle empty or non-JSON responses.
    const data = await response.json().catch(() => ({}));

    return {
        status: response.status,
        ok: response.ok,
        data
    };
};
