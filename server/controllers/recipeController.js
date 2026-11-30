
import pool from "../config/db.js";

// Categories available to every user.
const DEFAULT_CATEGORIES = [
    "Breakfast",
    "Lunch",
    "Dinner",
    "Dessert"
];


// GET ALL RECIPES
export const getRecipes = async (req, res) => {
    try {
        const userId = req.session.userId;

        // Retrieve only the logged-in user's recipes.
        const [recipes] = await pool.execute(
            `SELECT * FROM recipes
             WHERE user_id = ?
             ORDER BY created_at DESC, recipe_id DESC`,
            [userId]
        );

        // Retrieve ingredients belonging to those recipes.
        const [ingredients] = await pool.execute(
            `SELECT i.*
             FROM ingredients i
             JOIN recipes r ON i.recipe_id = r.recipe_id
             WHERE r.user_id = ?
             ORDER BY i.ingredient_id`,
            [userId]
        );

        // Group ingredients by recipe ID.
        const ingredientMap = new Map();

        for (const ingredient of ingredients) {
            if (!ingredientMap.has(ingredient.recipe_id)) {
                ingredientMap.set(ingredient.recipe_id, []);
            }

            ingredientMap.get(ingredient.recipe_id)
                .push(ingredient);
        }

        // Attach each ingredient list to its recipe.
        const result = recipes.map(recipe => ({
            ...recipe,
            ingredients:
                ingredientMap.get(recipe.recipe_id) || []
        }));

        res.json(result);

    } catch (error) {
        console.error("Get recipes error:", error.code);

        res.status(500).json({
            message: "Unable to retrieve recipes."
        });
    }
};


// CREATE A NEW RECIPE
export const createRecipe = async (req, res) => {
    let connection;

    try {
        const userId = req.session.userId;

        const {
            title,
            category,
            image,
            servings,
            prepTime,
            cookTime,
            instructions,
            sourceUrl,
            ingredients
        } = req.body ?? {};

        // Validate required fields.
        if (
            typeof title !== "string" ||
            !title.trim() ||
            title.trim().length > 255 ||
            typeof category !== "string" ||
            !category.trim() ||
            category.length > 100 ||
            typeof instructions !== "string" ||
            !instructions.trim() ||
            instructions.length > 30000 ||
            !Array.isArray(ingredients) ||
            ingredients.length === 0 ||
            ingredients.length > 100
        ) {
            return res.status(400).json({
                message: "Please complete all required recipe fields."
            });
        }

        // Validate servings and cooking times.
        const servingCount = Number(servings);
        const preparationTime = Number(prepTime);
        const cookingTime = Number(cookTime);

        if (
            !Number.isInteger(servingCount) ||
            servingCount < 1 ||
            servingCount > 1000 ||
            !Number.isInteger(preparationTime) ||
            preparationTime < 0 ||
            preparationTime > 100000 ||
            !Number.isInteger(cookingTime) ||
            cookingTime < 0 ||
            cookingTime > 100000
        ) {
            return res.status(400).json({
                message: "Please enter valid servings and cooking times."
            });
        }

        // Validate each ingredient.
        const invalidIngredient = ingredients.some(item =>
            !item ||
            typeof item.name !== "string" ||
            !item.name.trim() ||
            item.name.length > 255 ||
            typeof item.measurement !== "string" ||
            !item.measurement.trim() ||
            item.measurement.length > 100
        );

        if (invalidIngredient) {
            return res.status(400).json({
                message: "Each ingredient needs a name and measurement."
            });
        }

        // Verify that the category exists for this user.
        if (!DEFAULT_CATEGORIES.includes(category)) {
            const [rows] = await pool.execute(
                `SELECT category_id
                 FROM categories
                 WHERE user_id = ? AND name = ?`,
                [userId, category]
            );

            if (rows.length === 0) {
                return res.status(400).json({
                    message: "Invalid recipe category."
                });
            }
        }

        
// Validate both uploaded and imported recipe images.
if (image) {

    if (typeof image !== "string") {
        return res.status(400).json({
            message: "Invalid recipe image."
        });
    }

    // Images uploaded from the user's device.
    const isUploadedImage =
        image.length <= 2800000 &&
        /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(image);


    // Images imported from external websites.
    let isImportedImage = false;

    try {
        const imageUrl = new URL(image);

        isImportedImage =
            imageUrl.protocol === "https:" &&
            !imageUrl.username &&
            !imageUrl.password &&
            imageUrl.href.length <= 2048;

    } catch {
        isImportedImage = false;
    }


    if (!isUploadedImage && !isImportedImage) {
        return res.status(400).json({
            message: "Please provide a valid recipe image."
        });
    }
}

        // Validate the optional recipe source URL.
        let cleanSourceUrl = null;

        if (sourceUrl) {
            try {
                const url = new URL(sourceUrl);

                if (
                    !["http:", "https:"].includes(url.protocol) ||
                    url.href.length > 2048
                ) {
                    throw new Error("Invalid URL");
                }

                cleanSourceUrl = url.href;

            } catch {
                return res.status(400).json({
                    message: "Please enter a valid recipe URL."
                });
            }
        }

        // Start a transaction.
        // The recipe and its ingredients must save together.
        connection = await pool.getConnection();

        await connection.beginTransaction();

        // Insert the recipe.
        const [result] = await connection.execute(
            `INSERT INTO recipes (
                user_id,
                title,
                category,
                image,
                servings,
                prep_time,
                cook_time,
                instructions,
                source_url
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                title.trim(),
                category,
                image || null,
                servingCount,
                preparationTime,
                cookingTime,
                instructions.trim(),
                cleanSourceUrl
            ]
        );

        // Get the ID MySQL assigned to the recipe.
        const recipeId = result.insertId;

        // Insert every ingredient using that recipe ID.
        for (const ingredient of ingredients) {
            await connection.execute(
                `INSERT INTO ingredients
                 (recipe_id, name, measurement)
                 VALUES (?, ?, ?)`,
                [
                    recipeId,
                    ingredient.name.trim(),
                    ingredient.measurement.trim()
                ]
            );
        }

        // Permanently save the transaction.
        await connection.commit();

        res.status(201).json({
            message: "Recipe created successfully!",
            recipeId
        });

    } catch (error) {
        // Undo the transaction if something failed.
        if (connection) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error("Rollback failed:", rollbackError.code);
            }
        }

        console.error("Create recipe error:", error.code);

        res.status(500).json({
            message: "Unable to create recipe."
        });

    } finally {
        // Return the connection to the database pool.
        if (connection) {
            connection.release();
        }
    }
};


// GET DEFAULT AND CUSTOM CATEGORIES
export const getCategories = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            `SELECT name FROM categories
             WHERE user_id = ?
             ORDER BY name`,
            [req.session.userId]
        );

        res.json([
            ...DEFAULT_CATEGORIES,
            ...rows.map(row => row.name)
        ]);

    } catch (error) {
        res.status(500).json({
            message: "Unable to retrieve categories."
        });
    }
};


// CREATE A CUSTOM CATEGORY
export const createCategory = async (req, res) => {
    try {
        const { name } = req.body ?? {};

        if (
            typeof name !== "string" ||
            !name.trim() ||
            name.trim().length > 100
        ) {
            return res.status(400).json({
                message: "Please enter a valid category name."
            });
        }

        const cleanName = name.trim();

        // Prevent duplicate default categories.
        if (
            DEFAULT_CATEGORIES.some(category =>
                category.toLowerCase() === cleanName.toLowerCase()
            )
        ) {
            return res.status(409).json({
                message: "This category already exists."
            });
        }

        await pool.execute(
            `INSERT INTO categories (user_id, name)
             VALUES (?, ?)`,
            [req.session.userId, cleanName]
        );

        res.status(201).json({
            name: cleanName
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "This category already exists."
            });
        }

        res.status(500).json({
            message: "Unable to create category."
        });
    }
};


// DELETE A RECIPE
export const deleteRecipe = async (req, res) => {
    try {
        const recipeId = req.params.id;

        // Verify ownership before deleting.
        const [result] = await pool.execute(
            `DELETE FROM recipes
             WHERE recipe_id = ? AND user_id = ?`,
            [recipeId, req.session.userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Recipe not found."
            });
        }

        res.json({
            message: "Recipe deleted successfully."
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to delete recipe."
        });
        
    }
};


// UPDATE AN EXISTING RECIPE
export const updateRecipe = async (req, res) => {
    let connection;

    try {
        const userId = req.session.userId;
        const recipeId = Number(req.params.id);

        const {
            title,
            category,
            image,
            servings,
            prepTime,
            cookTime,
            instructions,
            sourceUrl,
            ingredients
        } = req.body ?? {};

        // Validate the recipe ID.
        if (!Number.isSafeInteger(recipeId) || recipeId < 1) {
            return res.status(400).json({
                message: "Invalid recipe ID."
            });
        }

        // Validate required recipe information.
        if (
            typeof title !== "string" ||
            !title.trim() ||
            title.trim().length > 255 ||
            typeof category !== "string" ||
            !category.trim() ||
            category.length > 100 ||
            typeof instructions !== "string" ||
            !instructions.trim() ||
            instructions.length > 30000 ||
            !Array.isArray(ingredients) ||
            ingredients.length === 0 ||
            ingredients.length > 100
        ) {
            return res.status(400).json({
                message: "Please complete all required recipe fields."
            });
        }

        // Validate numerical values.
        const servingCount = Number(servings);
        const preparationTime = Number(prepTime);
        const cookingTime = Number(cookTime);

        if (
            [servings, prepTime, cookTime].some(value =>
                value === "" ||
                value === null ||
                value === undefined ||
                !["number", "string"].includes(typeof value)
            ) ||
            !Number.isInteger(servingCount) ||
            servingCount < 1 ||
            servingCount > 1000 ||
            !Number.isInteger(preparationTime) ||
            preparationTime < 0 ||
            preparationTime > 100000 ||
            !Number.isInteger(cookingTime) ||
            cookingTime < 0 ||
            cookingTime > 100000
        ) {
            return res.status(400).json({
                message: "Invalid servings or cooking times."
            });
        }

        // Validate the ingredient list.
        const invalidIngredient = ingredients.some(item =>
            !item ||
            typeof item.name !== "string" ||
            !item.name.trim() ||
            item.name.length > 255 ||
            typeof item.measurement !== "string" ||
            !item.measurement.trim() ||
            item.measurement.length > 100
        );

        if (invalidIngredient) {
            return res.status(400).json({
                message: "Each ingredient needs a name and measurement."
            });
        }

        // Verify the selected category.
        if (!DEFAULT_CATEGORIES.includes(category)) {
            const [categories] = await pool.execute(
                `SELECT category_id
                 FROM categories
                 WHERE user_id = ? AND name = ?`,
                [userId, category]
            );

            if (categories.length === 0) {
                return res.status(400).json({
                    message: "Invalid recipe category."
                });
            }
        }

        // Validate uploaded and Spoonacular images.
        if (image) {
            if (typeof image !== "string") {
                return res.status(400).json({
                    message: "Invalid recipe image."
                });
            }

            const isUploadedImage =
                image.length <= 2800000 &&
                /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(image);

            let isImportedImage = false;

            try {
                const imageUrl = new URL(image);

                isImportedImage =
                    imageUrl.protocol === "https:" &&
                    !imageUrl.username &&
                    !imageUrl.password &&
                    imageUrl.href.length <= 2048;

            } catch {
                isImportedImage = false;
            }

            if (!isUploadedImage && !isImportedImage) {
                return res.status(400).json({
                    message: "Invalid recipe image."
                });
            }
        }

        // Validate the optional source URL.
        let cleanSourceUrl = null;

        if (sourceUrl) {
            try {
                const url = new URL(sourceUrl);

                if (
                    !["http:", "https:"].includes(url.protocol) ||
                    url.href.length > 2048
                ) {
                    throw new Error("Invalid URL");
                }

                cleanSourceUrl = url.href;

            } catch {
                return res.status(400).json({
                    message: "Invalid recipe URL."
                });
            }
        }

        // Start a database transaction.
        connection = await pool.getConnection();
        await connection.beginTransaction();

        // Make sure this recipe belongs to the logged-in user.
        // Lock the row while the update is in progress.
        const [existingRecipe] = await connection.execute(
            `SELECT recipe_id
             FROM recipes
             WHERE recipe_id = ? AND user_id = ?
             FOR UPDATE`,
            [recipeId, userId]
        );

        if (existingRecipe.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                message: "Recipe not found."
            });
        }

        // Update the existing recipe information.
        await connection.execute(
            `UPDATE recipes
             SET title = ?,
                 category = ?,
                 image = ?,
                 servings = ?,
                 prep_time = ?,
                 cook_time = ?,
                 instructions = ?,
                 source_url = ?
             WHERE recipe_id = ? AND user_id = ?`,
            [
                title.trim(),
                category,
                image || null,
                servingCount,
                preparationTime,
                cookingTime,
                instructions.trim(),
                cleanSourceUrl,
                recipeId,
                userId
            ]
        );

        // Remove the previous ingredient list.
        await connection.execute(
            `DELETE FROM ingredients
             WHERE recipe_id = ?`,
            [recipeId]
        );

        // Insert the updated ingredient list.
        for (const ingredient of ingredients) {
            await connection.execute(
                `INSERT INTO ingredients
                 (recipe_id, name, measurement)
                 VALUES (?, ?, ?)`,
                [
                    recipeId,
                    ingredient.name.trim(),
                    ingredient.measurement.trim()
                ]
            );
        }

        // Save all changes together.
        await connection.commit();

        res.status(200).json({
            message: "Recipe updated successfully!",
            recipeId
        });

    } catch (error) {

        if (connection) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error(
                    "Rollback failed:",
                    rollbackError.code
                );
            }
        }

        console.error("Update recipe error:", error.code);

        res.status(500).json({
            message: "Unable to update recipe."
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};
