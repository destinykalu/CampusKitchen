
import express from "express";

import {
    registerUser,
    loginUser,
    getCurrentUser,
    logoutUser
} from "../controllers/authController.js";

import { requireAuth } from "../middleware/requireAuth.js";

const router = express.Router();

// Create a new account.
router.post("/register", registerUser);

// Authenticate an existing user.
router.post("/login", loginUser);

// Retrieve the currently authenticated user.
router.get("/me", requireAuth, getCurrentUser);

// Destroy the current session.
router.post("/logout", logoutUser);

export default router;
