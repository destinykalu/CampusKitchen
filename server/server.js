
import "dotenv/config";
import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import recipeRoutes from "./routes/recipeRoutes.js";
import sessionMiddleware from "./config/session.js";

const app = express();
const PORT = process.env.PORT || 3001;

// Allow requests from the React frontend.
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
}));

// Allow larger requests for recipe image uploads.
app.use("/api/recipes", express.json({
    limit: "4mb"
}));

// Regular requests have a smaller size limit.
app.use(express.json({
    limit: "16kb"
}));

// Enable session authentication.
app.use(sessionMiddleware);

// Connect application routes.
app.use("/api/auth", authRoutes);
app.use("/api/recipes", recipeRoutes);

// Handle unknown endpoints.
app.use((req, res) => {
    res.status(404).json({
        message: "Endpoint not found."
    });
});

// Handle server errors.
app.use((error, req, res, next) => {
    console.error("Server error:", error.name);

    if (error.status === 413) {
        return res.status(413).json({
            message: "The uploaded image is too large."
        });
    }

    res.status(error.status === 400 ? 400 : 500).json({
        message: error.status === 400
            ? "Invalid request."
            : "Internal server error."
    });
});

// Start the backend server.
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
