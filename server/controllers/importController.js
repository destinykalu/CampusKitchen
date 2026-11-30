
import "dotenv/config";
import * as cheerio from "cheerio";

// Convert imported HTML instructions into readable text.
const cleanText = (value) => {
    const $ = cheerio.load(String(value ?? ""));

    $("script, style").remove();

    $("br").replaceWith("\n");

    $("p, li, div").each((index, element) => {
        $(element).append("\n");
    });

    return $.root()
        .text()
        .replace(/\n{3,}/g, "\n\n")
        .trim();
};


// Convert Spoonacular dish types into CampusKitchen categories.
const getCategory = (dishTypes = []) => {
    const types = dishTypes.map(type => type.toLowerCase());

    if (types.includes("dessert")) {
        return "Dessert";
    }

    if (
        types.includes("breakfast") ||
        types.includes("brunch") ||
        types.includes("morning meal")
    ) {
        return "Breakfast";
    }

    if (types.includes("dinner")) {
        return "Dinner";
    }

    if (types.includes("lunch")) {
        return "Lunch";
    }

    // Fallback category if Spoonacular cannot classify it.
    return "Dinner";
};


// Make sure imported images use a valid HTTPS URL.
const getImageUrl = (value) => {
    try {
        const url = new URL(value);

        if (
            url.protocol === "https:" &&
            !url.username &&
            !url.password &&
            url.href.length <= 2048
        ) {
            return url.href;
        }
    } catch {
        // An image might not be available.
    }

    return "";
};


// IMPORT RECIPE FROM WEBSITE
export const importRecipe = async (req, res) => {

    try {
        const { url } = req.body ?? {};

        // Validate the recipe URL.
        if (typeof url !== "string" || !url.trim()) {
            return res.status(400).json({
                message: "Please enter a recipe URL."
            });
        }

        let recipeUrl;

        try {
            recipeUrl = new URL(url.trim());

            if (
                !["http:", "https:"].includes(recipeUrl.protocol) ||
                recipeUrl.username ||
                recipeUrl.password ||
                recipeUrl.href.length > 2048
            ) {
                throw new Error("Invalid URL");
            }

        } catch {
            return res.status(400).json({
                message: "Please enter a valid recipe URL."
            });
        }


        // Retrieve the API key from the backend environment.
        const apiKey = process.env.SPOONACULAR_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                message: "Recipe importing is not configured."
            });
        }


        // Construct the Spoonacular API request.
        const apiUrl = new URL(
            "https://api.spoonacular.com/recipes/extract"
        );

        apiUrl.searchParams.set("apiKey", apiKey);
        apiUrl.searchParams.set("url", recipeUrl.href);
        apiUrl.searchParams.set("analyze", "true");
        apiUrl.searchParams.set("includeNutrition", "false");
        apiUrl.searchParams.set("forceExtraction", "false");


        // Send the request to Spoonacular.
        const response = await fetch(apiUrl, {
            method: "GET",
            signal: AbortSignal.timeout(30000)
        });


        // Handle an invalid API key.
        if (response.status === 401 || response.status === 403) {
            return res.status(502).json({
                message: "Recipe import service authentication failed."
            });
        }


        // Handle exceeded API quotas.
        if (response.status === 402 || response.status === 429) {
            return res.status(429).json({
                message: "Recipe import limit reached. Please try again later."
            });
        }


        if (!response.ok) {
            return res.status(502).json({
                message: "Unable to extract a recipe from this website."
            });
        }


        // Convert the API response into a JavaScript object.
        const data = await response.json();


        if (!data.title) {
            return res.status(422).json({
                message: "No recipe could be found on this page."
            });
        }


        // Convert Spoonacular ingredients into our format.
        const ingredients = (
            Array.isArray(data.extendedIngredients)
                ? data.extendedIngredients
                : []
        ).slice(0, 100).map(ingredient => {

            const name = cleanText(
                ingredient.name ||
                ingredient.original ||
                ""
            );

            // Combine the amount and measurement unit.
            const measurement = [
                ingredient.amount ?? "",
                ingredient.unit ?? ""
            ].join(" ").trim();

            return {
                name: name.slice(0, 255),
                measurement: (measurement || "As needed").slice(0, 100)
            };

        }).filter(ingredient => ingredient.name);


        // Extract the cooking instructions.
        let instructions = "";

        if (
            Array.isArray(data.analyzedInstructions) &&
            data.analyzedInstructions.length > 0
        ) {
            instructions = data.analyzedInstructions
                .map(section => {

                    const steps = (section.steps || [])
                        .map(step =>
                            `${step.number}. ${cleanText(step.step)}`
                        )
                        .join("\n\n");

                    return [cleanText(section.name), steps]
                        .filter(Boolean)
                        .join("\n");

                })
                .filter(Boolean)
                .join("\n\n");
        }

        // Use the original instructions if analyzed steps are missing.
        if (!instructions.trim()) {
            instructions = cleanText(data.instructions);
        }


        // Convert numbers into safe form values.
        const validNumber = (value, fallback, minimum, maximum) => {
            if (
                value === null ||
                value === undefined ||
                value === ""
            ) {
                return fallback;
            }

            const number = Number(value);

            return Number.isFinite(number) && number >= minimum
                ? Math.min(Math.round(number), maximum)
                : fallback;
        };


        // Do not assume total preparation time is cooking time.
        const prepTime = validNumber(
            data.preparationMinutes, "", 0, 100000
        );

        const cookTime = validNumber(
            data.cookingMinutes, "", 0, 100000
        );


        // Format the response to match RecipeModal.jsx.
        const recipe = {
            title: cleanText(data.title).slice(0, 255),
            category: getCategory(
                Array.isArray(data.dishTypes) ? data.dishTypes : []
            ),
            image: getImageUrl(data.image),

            servings: validNumber(data.servings, "", 1, 1000),

            prepTime,
            cookTime,

            totalTime: validNumber(
                data.readyInMinutes, null, 0, 100000
            ),

            instructions: instructions.slice(0, 30000),
            sourceUrl: recipeUrl.href,
            ingredients
        };


        // Return the imported recipe to React.
        // Nothing is saved to MySQL yet.
        return res.status(200).json(recipe);

    } catch (error) {

        // Never log the complete API request URL or API key.
        console.error("Recipe import error:", error.name);

        if (
            error.name === "TimeoutError" ||
            error.name === "AbortError"
        ) {
            return res.status(504).json({
                message: "Recipe importing timed out. Please try again."
            });
        }

        return res.status(502).json({
            message: "Unable to import recipe. Please try another link."
        });
    }
};
