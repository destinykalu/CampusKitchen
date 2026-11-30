
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {

    const { user, authLoading, authError } = useAuth();

    // Wait for the initial session check.
    if (authLoading) {
        return (
            <div className="min-h-screen bg-lightc flex
                            items-center justify-center">

                Loading CampusKitchen...

            </div>
        );
    }

    // Display authentication connection errors.
    if (authError && !user) {
        return (
            <div className="min-h-screen bg-lightc flex
                            items-center justify-center p-5">

                {authError}

            </div>
        );
    }

    // Redirect unauthenticated users to the landing page.
    if (!user) {
        return <Navigate to="/" replace />;
    }

    // Display the requested protected page.
    return children;
}
