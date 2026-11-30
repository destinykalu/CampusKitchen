
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext.jsx";

import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(

    <StrictMode>

        {/* Enable client-side page navigation. */}
        <BrowserRouter>

            {/* Share authentication across the application. */}
            <AuthProvider>

                <App />

            </AuthProvider>

        </BrowserRouter>

    </StrictMode>
);
