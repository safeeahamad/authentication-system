import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import { api } from "../api/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchUser = async () => {
            try {
                const result = await api("/user/profile");

                if (result.ok) {
                    setUser(result.data.user);
                    return result.data.user;
                } else {
                    setUser(null);
                    return null;
                }

            } catch (error) {
                setUser(null);
                return null;
            } finally {
                setLoading(false);
            }
        };

    useEffect(() => {
        fetchUser();
    }, []);

    const login = (userData) => {
        setUser(userData);
    };

    const logout = async () => {
        try {
            await api("/auth/logout", {
                method: "POST"
            });
        } finally {
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                logout,
                fetchUser
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};