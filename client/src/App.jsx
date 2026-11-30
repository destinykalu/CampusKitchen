
import { Routes, Route, Navigate } from "react-router-dom";

import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";

import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";

export default function App() {

    const { user, authLoading } = useAuth();

    // Wait for the authentication session to load.
    if (authLoading) {
        return (
            <div className="
                min-h-screen bg-lightc
                flex items-center justify-center
            ">
                <p>Loading CampusKitchen...</p>
            </div>
        );
    }

    return (
        <Routes>

            {/* Landing page */}
            <Route
                path="/"
                element={
                    user
                        ? <Navigate to="/dashboard" replace />
                        : <Landing />
                }
            />

            {/* Protected dashboard */}
            <Route
                path="/dashboard"
                element={
                    <ProtectedRoute>
                        <Dashboard />
                    </ProtectedRoute>
                }
            />

            {/* Redirect unknown routes */}
            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />

        </Routes>
    );
}


