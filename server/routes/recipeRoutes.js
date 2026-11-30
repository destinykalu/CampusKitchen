
import express from "express";
import { rateLimit } from "express-rate-limit";

import {
    getRecipes,
    createRecipe,
    updateRecipe,
    getCategories,
    createCategory,
    deleteRecipe
} from "../controllers/recipeController.js";

import { importRecipe } from "../controllers/importController.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = express.Router();

// All recipe routes require authentication.
router.use(requireAuth);

// Limit Spoonacular import requests.
const importLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 5,

    keyGenerator: (req) =>
        String(req.session.userId),

    message: {
        message: "Too many import requests. Please wait a minute."
    }
});

// Import recipe.
router.post("/import", importLimiter, importRecipe);

// Retrieve and create recipes.
router.get("/", getRecipes);
router.post("/", createRecipe);

// Categories.
router.get("/categories", getCategories);
router.post("/categories", createCategory);

// Update an existing recipe.
router.put("/:id", updateRecipe);

// Delete an existing recipe.
router.delete("/:id", deleteRecipe);

export default router;
