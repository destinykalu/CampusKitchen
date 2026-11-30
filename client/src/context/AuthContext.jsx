
import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react";

// Create shared authentication context.
const AuthContext = createContext(null);

// Retrieve the backend API address.
const API_URL = import.meta.env.VITE_API_URL;


// ==========================================
// AUTHENTICATION PROVIDER
// ==========================================

export function AuthProvider({ children }) {

    // Store the currently authenticated user.
    const [user, setUser] = useState(null);

    // Track the initial authentication check.
    const [authLoading, setAuthLoading] = useState(true);

    // Store authentication connection errors.
    const [authError, setAuthError] = useState("");


    // ======================================
    // RESTORE EXISTING SESSION
    // ======================================

    useEffect(() => {

        // Cancel outdated requests when the component unmounts.
        const controller = new AbortController();

        const checkSession = async () => {

            try {

                const response = await fetch(
                    `${API_URL}/auth/me`,
                    {
                        credentials: "include",
                        signal: controller.signal
                    }
                );

                // No authenticated session exists.
                if (response.status === 401) {
                    setUser(null);
                    return;
                }

                if (!response.ok) {
                    throw new Error("Session check failed.");
                }

                const data = await response.json();

                // Restore the authenticated user.
                setUser(data.user);

            } catch (error) {

                if (error.name === "AbortError") return;

                setUser(null);

                setAuthError(
                    "Unable to connect to the authentication server."
                );

            } finally {

                if (!controller.signal.aborted) {
                    setAuthLoading(false);
                }
            }
        };

        checkSession();

        return () => controller.abort();

    }, []);


    // ======================================
    // LOGIN
    // ======================================

    const login = async (email, password) => {

        const response = await fetch(
            `${API_URL}/auth/login`,
            {
                method: "POST",

                // Allow the browser to receive session cookies.
                credentials: "include",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email,
                    password
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed.");
        }

        // Update shared authentication state.
        setUser(data.user);
        setAuthError("");

        return data.user;
    };


    // ======================================
    // LOGOUT
    // ======================================

    const logout = async () => {

        const response = await fetch(
            `${API_URL}/auth/logout`,
            {
                method: "POST",
                credentials: "include"
            }
        );

        if (!response.ok) {
            throw new Error("Unable to log out.");
        }

        // Clear the authenticated user from React state.
        setUser(null);
        setAuthError("");
    };


    // Share authentication state with child components.
    return (
        <AuthContext.Provider
            value={{
                user,
                authLoading,
                authError,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}


// ==========================================
// CUSTOM AUTHENTICATION HOOK
// ==========================================

// Allows components to access shared authentication state.
export function useAuth() {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider."
        );
    }

    return context;
}
