import { useState, useEffect } from "react";
import { X, Plus, Trash2, ImagePlus, Link, BookOpen, Pencil } from "lucide-react";
const API_URL = import.meta.env.VITE_API_URL;
// Default values for a new recipe.
const initialForm = {
    title: "",
    category: "Breakfast",
    servings: 1,
    prepTime: 0,
    cookTime: 0,
    instructions: "",
    sourceUrl: "",
    image: ""
};
// Reusable styling for all inputs.
const inputStyle = `

    w-full min-w-0 bg-lightc text-darkbr

    rounded-md px-4 py-3

    border border-darkbr/40

    font-bold

    focus:outline-none

    focus:ring-2 focus:ring-borange

    placeholder:font-normal

`;
// Reusable styling for field labels.
const labelStyle = `

    font-impact text-xl text-darkbr

`;
export default function RecipeModal({ isOpen, onClose, categories, onRecipeCreated, editingRecipe }) {
    // Recipe information.
    const [form, setForm] = useState(initialForm);
    // Ingredient information.
    const [ingredients, setIngredients] = useState([]);
    const [ingredientName, setIngredientName] = useState("");
    const [measurement, setMeasurement] = useState("");
    // Loading and error states.
    const [error, setError] = useState("");
    const [importMessage, setImportMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [imageLoading, setImageLoading] = useState(false);
    // Tracks whether Spoonacular is importing a recipe.
    const [isImporting, setIsImporting] = useState(false);
    // True when an existing recipe is being edited.
    const isEditing = editingRecipe !== null &&
        editingRecipe !== undefined;
    // Populate the form whenever the modal opens.
    useEffect(() => {
        if (!isOpen)
            return;
        // Reset error messages and unfinished ingredient fields.
        setError("");
        setImportMessage("");
        setIngredientName("");
        setMeasurement("");
        setEditingIngredientId(null);
        if (editingRecipe) {
            // Populate the form with the existing recipe.
            setForm({
                title: editingRecipe.title || "",
                category: editingRecipe.category || "Breakfast",
                image: editingRecipe.image || "",
                servings: editingRecipe.servings ?? 1,
                prepTime: editingRecipe.prep_time ?? 0,
                cookTime: editingRecipe.cook_time ?? 0,
                instructions: editingRecipe.instructions || "",
                sourceUrl: editingRecipe.source_url || ""
            });
            // Populate the ingredients list.
            setIngredients((editingRecipe.ingredients || []).map(ingredient => ({
                id: ingredient.ingredient_id ?? crypto.randomUUID(),
                name: ingredient.name,
                measurement: ingredient.measurement
            })));
        }
        else {
            // Open a blank form when creating a new recipe.
            setForm({ ...initialForm });
            setIngredients([]);
        }
    }, [isOpen, editingRecipe]);
    const [editingIngredientId, setEditingIngredientId] = useState(null);
    // Update a specific property inside the form object.
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };
    // Add a new ingredient or update an existing ingredient.
    const addIngredient = () => {
        if (!ingredientName.trim() || !measurement.trim()) {
            setError("Enter an ingredient and its measurement.");
            return;
        }
        if (editingIngredientId !== null) {
            // Update the selected ingredient.
            setIngredients(previous => previous.map(ingredient => ingredient.id === editingIngredientId
                ? {
                    ...ingredient,
                    name: ingredientName.trim(),
                    measurement: measurement.trim()
                }
                : ingredient));
        }
        else {
            if (ingredients.length >= 100) {
                setError("You can add up to 100 ingredients.");
                return;
            }
            // Add a new ingredient.
            setIngredients(previous => [
                ...previous,
                {
                    id: crypto.randomUUID(),
                    name: ingredientName.trim(),
                    measurement: measurement.trim()
                }
            ]);
        }
        // Reset the ingredient form.
        setIngredientName("");
        setMeasurement("");
        setEditingIngredientId(null);
        setError("");
    };
    // Populate the ingredient inputs with the selected ingredient.
    const editIngredient = (ingredient) => {
        setIngredientName(ingredient.name);
        setMeasurement(ingredient.measurement);
        setEditingIngredientId(ingredient.id);
        setError("");
    };
    const removeIngredient = (id) => {
        setIngredients(previous => previous.filter(ingredient => ingredient.id !== id));
        // Clear the fields if the ingredient being edited is removed.
        if (editingIngredientId === id) {
            setEditingIngredientId(null);
            setIngredientName("");
            setMeasurement("");
        }
    };
    // Process an uploaded recipe image.
    const handleImage = (e) => {
        const file = e.target.files[0];
        // Allow the same image to be selected again.
        e.target.value = "";
        if (!file)
            return;
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];
        if (!allowedTypes.includes(file.type)) {
            setError("Please select a JPG, PNG or WebP image.");
            return;
        }
        if (file.size > 2 * 1024 * 1024) {
            setError("Your image must be smaller than 2 MB.");
            return;
        }
        setImageLoading(true);
        setError("");
        const reader = new FileReader();
        // Convert the image into a data URL.
        reader.onload = () => {
            setForm(previous => ({
                ...previous,
                image: reader.result
            }));
            setImageLoading(false);
        };
        reader.onerror = () => {
            setImageLoading(false);
            setError("Unable to read the selected image.");
        };
        reader.readAsDataURL(file);
    };
    // Import a recipe using our Spoonacular backend endpoint.
    const handleImport = async () => {
        if (isImporting || isLoading || imageLoading)
            return;
        setImportMessage("");
        setError("");
        const sourceUrl = form.sourceUrl.trim();
        // Make sure the user entered a URL.
        if (!sourceUrl) {
            setImportMessage("Please enter a recipe URL.");
            return;
        }
        // Validate the URL before sending a request.
        try {
            const url = new URL(sourceUrl);
            if (!["http:", "https:"].includes(url.protocol)) {
                throw new Error("Invalid URL");
            }
        }
        catch {
            setImportMessage("Please enter a valid recipe URL.");
            return;
        }
        // Avoid accidentally replacing manually entered information.
        if (form.title.trim() ||
            form.image ||
            ingredients.length > 0 ||
            form.instructions.trim() ||
            ingredientName.trim() ||
            measurement.trim()) {
            const confirmed = window.confirm("Importing will replace your current recipe information. Continue?");
            if (!confirmed)
                return;
        }
        setIsImporting(true);
        try {
            // Send the recipe URL to our Express backend.
            const response = await fetch(`${API_URL}/recipes/import`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    url: sourceUrl
                })
            });
            const data = await response.json();
            // Handle unsuccessful imports.
            if (!response.ok) {
                throw new Error(data.message || "Unable to import recipe.");
            }
            // Populate all the recipe form fields.
            setForm(previous => ({
                ...previous,
                title: data.title || "",
                category: categories.includes(data.category)
                    ? data.category
                    : "Dinner",
                image: data.image || "",
                servings: data.servings ?? "",
                prepTime: data.prepTime ?? "",
                cookTime: data.cookTime ?? "",
                instructions: data.instructions || "",
                sourceUrl: data.sourceUrl || sourceUrl
            }));
            // Populate the existing ingredients list.
            setIngredients((data.ingredients || []).map(ingredient => ({
                id: crypto.randomUUID(),
                name: ingredient.name,
                measurement: ingredient.measurement
            })));
            // Clear any unfinished ingredient fields.
            setIngredientName("");
            setMeasurement("");
            setEditingIngredientId(null);
            // Inform the user that they can review and edit the recipe.
            const totalTimeMessage = data.totalTime !== null
                && data.totalTime !== undefined
                ? ` Reported total time: ${data.totalTime} minutes.`
                : "";
            setImportMessage("Recipe imported successfully! Review the ingredients, " +
                "category, instructions and any missing fields before saving." +
                totalTimeMessage);
        }
        catch (error) {
            setImportMessage(error.message || "Unable to import recipe.");
        }
        finally {
            setIsImporting(false);
        }
    };
    // Create or update a recipe.
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isLoading || imageLoading || isImporting)
            return;
        setError("");
        // Validate numerical fields.
        if (form.servings === "" ||
            form.prepTime === "" ||
            form.cookTime === "") {
            setError("Please complete the servings, prep time and cook time.");
            return;
        }
        // Prevent unfinished ingredient changes.
        if (ingredientName.trim() ||
            measurement.trim() ||
            editingIngredientId !== null) {
            setError("Please finish adding or updating your ingredient.");
            return;
        }
        if (ingredients.length === 0) {
            setError("Please add at least one ingredient.");
            return;
        }
        setIsLoading(true);
        try {
            // Choose the endpoint based on the current mode.
            const endpoint = isEditing
                ? `${API_URL}/recipes/${editingRecipe.recipe_id}`
                : `${API_URL}/recipes`;
            // PUT updates a recipe.
            // POST creates a recipe.
            const method = isEditing ? "PUT" : "POST";
            const response = await fetch(endpoint, {
                method,
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ...form,
                    ingredients
                })
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || "Unable to save recipe.");
            }
            // Clear the form after a successful save.
            setForm({ ...initialForm });
            setIngredients([]);
            setIngredientName("");
            setMeasurement("");
            setEditingIngredientId(null);
            setImportMessage("");
            // Refresh the cookbook.
            onRecipeCreated();
            // Close the modal.
            onClose();
        }
        catch (error) {
            setError(error.message || "Unable to save recipe.");
        }
        finally {
            setIsLoading(false);
        }
    };
    return (<div inert={!isOpen} role="dialog" aria-modal={isOpen ? true : undefined} aria-label="Create new recipe" className={`

                fixed inset-0 z-50

                bg-darkb/60 backdrop-blur-sm

                flex justify-center items-center

                p-2 md:p-5

                transition-transform duration-500 ease-in-out

                motion-reduce:transition-none

                ${isOpen ? "translate-y-0" : "translate-y-full"}

            `}>

            {/* Large brown outer container */}

            <div className="

                relative bg-darkbr rounded-3xl

                w-full lg:w-[95%] max-w-[1600px]

                h-[96dvh]

                p-3 md:p-5

                flex flex-col shadow-2xl

            ">

                {/* Close button */}

                <div className="flex justify-end pb-3">

                    <button type="button" onClick={onClose} disabled={isLoading || isImporting || imageLoading} aria-label="Close recipe form" className="

                            text-lightc cursor-pointer

                            disabled:opacity-50

                        ">

                        <X size={30}/>

                    </button>

                </div>

                {/* Cream inner container */}

                <div className="

                    bg-lightc rounded-2xl

                    flex-1 min-h-0 overflow-y-auto

                    p-5 md:p-8 lg:p-10

                    text-darkbr

                ">

                   <h1 className="

                        font-impact text-borange

                        text-center text-4xl md:text-6xl

                    ">

                        {isEditing ? "Edit Recipe" : "Create New Recipe"}

                    </h1>

                    <p className="font-bold text-center mt-3 mb-8">

                        {isEditing
            ? "Make changes to your saved recipe."
            : "Add something delicious to your cookbook."}

                    </p>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-6">

                        <fieldset disabled={isImporting || isLoading} className="flex flex-col gap-6 min-w-0 border-0 p-0">

                        {/* Recipe import section */}

                        <section className="

                            border border-darkbr/30

                            rounded-xl p-4 md:p-5

                        ">

                            <h2 className="

                                font-impact text-2xl

                                flex items-center gap-2 mb-3

                            ">

                                <Link size={22}/>

                                Import Recipe

                            </h2>

                            <div className="

                                flex flex-col sm:flex-row gap-3

                            ">

                                <input type="url" name="sourceUrl" value={form.sourceUrl} onChange={handleChange} placeholder="Paste a recipe URL..." aria-label="Recipe source URL" maxLength={2048} className={inputStyle}/>

                               <button type="button" onClick={handleImport} disabled={isImporting || isLoading || imageLoading} className="

                                        bg-borange text-lightc

                                        font-bold rounded-md

                                        px-8 py-3 cursor-pointer

                                        hover:bg-darkbr

                                        transition-colors

                                        disabled:opacity-50

                                        disabled:cursor-not-allowed

                                    ">

                                    {isImporting ? "Importing..." : "Import"}

                                </button>

                            </div>

                            {importMessage && (<p className="font-bold text-sm mt-3">

                                    {importMessage}

                                </p>)}

                        </section>

                        {/* Recipe name */}

                        <div className="flex flex-col gap-2">

                            <label htmlFor="recipeTitle" className="font-impact text-2xl">

                                Recipe Name

                            </label>

                            <input id="recipeTitle" name="title" type="text" value={form.title} onChange={handleChange} placeholder="Enter your recipe name" maxLength={255} required className={inputStyle}/>

                        </div>

                        {/* Responsive two-column layout */}

                        <div className="

                            grid grid-cols-1 lg:grid-cols-2

                            gap-8 lg:gap-10 items-stretch

                        ">

                            {/* LEFT COLUMN */}

                            <div className="

                                flex flex-col gap-6 min-w-0

                            ">

                                {/* Recipe image upload */}

                                <section>

                                    <h2 className="

                                        font-impact text-2xl mb-3

                                    ">

                                        Recipe Image

                                    </h2>

                                    <label className="

                                        flex flex-col items-center

                                        justify-center gap-3

                                        border-2 border-dashed

                                        border-darkbr/40

                                        rounded-xl p-5

                                        min-h-48 cursor-pointer

                                        hover:bg-darkbr/5

                                        transition-colors

                                    ">

                                        {form.image ? (<img src={form.image} alt="Recipe preview" className="

                                                    w-full h-56

                                                    object-cover

                                                    rounded-lg

                                                "/>) : (<ImagePlus size={45}/>)}

                                        <p className="font-bold">

                                            {form.image
            ? "Change Image"
            : "Upload Recipe Image"}

                                        </p>

                                        <p className="

                                            text-xs font-bold

                                            opacity-60 text-center

                                        ">

                                            JPG, PNG or WebP — Maximum 2 MB

                                        </p>

                                        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImage} disabled={imageLoading || isLoading} className="sr-only"/>

                                    </label>

                                    {form.image && (<button type="button" disabled={imageLoading} onClick={() => setForm(previous => ({
                ...previous,
                image: ""
            }))} className="

                                                text-borange font-bold

                                                mt-2 cursor-pointer

                                                underline

                                            ">

                                            Remove Image

                                        </button>)}

                                </section>

                                {/* Recipe details */}

                                <section className="

                                    grid grid-cols-1

                                    sm:grid-cols-2 gap-5

                                ">

                                    {/* Category */}

                                    <div className="flex flex-col gap-2">

                                        <label htmlFor="recipeCategory" className={labelStyle}>

                                            Category

                                        </label>

                                        <select id="recipeCategory" name="category" value={form.category} onChange={handleChange} className={inputStyle}>

                                            {categories.map(category => (<option key={category} value={category}>

                                                    {category}

                                                </option>))}

                                        </select>

                                    </div>

                                    {/* Yields / servings */}

                                    <div className="flex flex-col gap-2">

                                        <label htmlFor="servings" className={labelStyle}>

                                            Yields / Servings

                                        </label>

                                        <input id="servings" name="servings" type="number" min="1" max="1000" value={form.servings} onChange={handleChange} required className={inputStyle}/>

                                    </div>

                                    {/* Preparation time */}

                                    <div className="flex flex-col gap-2">

                                        <label htmlFor="prepTime" className={labelStyle}>

                                            Prep Time

                                        </label>

                                        <input id="prepTime" name="prepTime" type="number" min="0" max="100000" value={form.prepTime} onChange={handleChange} required className={inputStyle}/>

                                        <p className="

                                            text-xs font-bold opacity-60

                                        ">

                                            Minutes

                                        </p>

                                    </div>

                                    {/* Cooking time */}

                                    <div className="flex flex-col gap-2">

                                        <label htmlFor="cookTime" className={labelStyle}>

                                            Cook Time

                                        </label>

                                        <input id="cookTime" name="cookTime" type="number" min="0" max="100000" value={form.cookTime} onChange={handleChange} required className={inputStyle}/>

                                        <p className="

                                            text-xs font-bold opacity-60

                                        ">

                                            Minutes

                                        </p>

                                    </div>

                                </section>

                                {/* Ingredients section */}

                                <section className="

                                    border-t border-darkbr/20 pt-6

                                ">

                                    <h2 className="

                                        font-impact text-3xl text-borange

                                    ">

                                        Ingredients

                                    </h2>

                                    <p className="

                                        font-bold text-sm mt-2 mb-4

                                    ">

                                        Add each ingredient and its measurement.

                                    </p>

                                    <div className="

                                        grid grid-cols-1

                                        sm:grid-cols-2 gap-3

                                    ">

                                        {/* Ingredient name */}

                                        <div className="flex flex-col gap-2">

                                            <label htmlFor="ingredientName" className={labelStyle}>

                                                Ingredient

                                            </label>

                                            <input id="ingredientName" type="text" value={ingredientName} onChange={e => setIngredientName(e.target.value)} placeholder="e.g. Rice" maxLength={255} className={inputStyle}/>

                                        </div>

                                        {/* Measurement */}

                                        <div className="flex flex-col gap-2">

                                            <label htmlFor="measurement" className={labelStyle}>

                                                Measurement

                                            </label>

                                            <input id="measurement" type="text" value={measurement} onChange={e => setMeasurement(e.target.value)} placeholder="e.g. 2 cups" maxLength={100} className={inputStyle}/>

                                        </div>

                                    </div>

                                                                        <button type="button" onClick={addIngredient} className="

                                            w-full bg-darkbr text-lightc

                                            font-bold rounded-md

                                            py-3 mt-3

                                            flex justify-center items-center gap-2

                                            cursor-pointer hover:bg-borange

                                            transition-colors

                                        ">

                                        {editingIngredientId !== null
            ? <Pencil size={20}/>
            : <Plus size={20}/>}

                                        {editingIngredientId !== null
            ? "Update Ingredient"
            : "Add Ingredient"}

                                    </button>

                                    {editingIngredientId !== null && (<button type="button" onClick={() => {
                setEditingIngredientId(null);
                setIngredientName("");
                setMeasurement("");
            }} className="

                                                w-full text-borange font-bold

                                                mt-2 cursor-pointer

                                            ">

                                            Cancel Edit

                                        </button>)}

                                    {/* Ingredient list */}

                                    <div className="

                                        mt-4 flex flex-col gap-2

                                    ">

                                        {ingredients.length === 0 && (<p className="

                                                font-bold text-sm

                                                opacity-60

                                                text-center py-4

                                            ">

                                                No ingredients added yet.

                                            </p>)}

                                    {ingredients.map(ingredient => (<div key={ingredient.id} className={`

                                                flex justify-between items-center gap-3

                                                rounded-lg p-3

                                                ${editingIngredientId === ingredient.id
                ? "bg-borange/10 border border-borange"
                : "bg-darkbr/5"}

                                            `}>

                                            <p className="font-bold break-words min-w-0">

                                                {ingredient.measurement}

                                                {" — "}

                                                {ingredient.name}

                                            </p>

                                            <div className="flex items-center gap-3 shrink-0">

                                                {/* Edit ingredient */}

                                                <button type="button" onClick={() => editIngredient(ingredient)} aria-label={`Edit ${ingredient.name}`} className="text-darkbr cursor-pointer">

                                                    <Pencil size={18}/>

                                                </button>

                                                {/* Delete ingredient */}

                                                <button type="button" onClick={() => removeIngredient(ingredient.id)} aria-label={`Remove ${ingredient.name}`} className="text-borange cursor-pointer">

                                                    <Trash2 size={19}/>

                                                </button>

                                            </div>

                                        </div>))}

                                    </div>

                                </section>

                            </div>

                            {/* RIGHT COLUMN */}

                            {/* Cooking instructions */}

                            <section className="

                                flex flex-col min-w-0

                                border-t lg:border-t-0

                                lg:border-l border-darkbr/20

                                pt-6 lg:pt-0 lg:pl-8

                            ">

                                <label htmlFor="instructions" className="

                                        font-impact text-3xl text-borange

                                    ">

                                    Instructions

                                </label>

                                <p className="

                                    font-bold text-sm mt-2 mb-4

                                ">

                                    Add your cooking instructions.

                                </p>

                                <textarea id="instructions" name="instructions" value={form.instructions} onChange={handleChange} placeholder="Write your cooking instructions here..." maxLength={30000} required className={`

                                        ${inputStyle}

                                        flex-1

                                        min-h-[300px]

                                        lg:min-h-[600px]

                                        resize-y leading-relaxed

                                    `}/>

                            </section>

                        </div>

                        {/* Display form errors */}

                        {error && (<p role="alert" className="text-red-600 font-bold">

                                {error}

                            </p>)}

                        <button type="submit" disabled={isLoading || imageLoading || isImporting} className="

                                w-full bg-borange text-lightc

                                font-bold text-lg

                                rounded-xl py-4 mt-4

                                flex justify-center items-center gap-2

                                cursor-pointer hover:bg-darkbr

                                transition-colors

                                disabled:opacity-50

                                disabled:cursor-not-allowed

                            ">

                            {isEditing
            ? <Pencil size={23}/>
            : <BookOpen size={23}/>}

                            {isImporting
            ? "Importing Recipe..."
            : imageLoading
                ? "Processing Image..."
                : isLoading
                    ? isEditing
                        ? "Updating Recipe..."
                        : "Saving Recipe..."
                    : isEditing
                        ? "Update Recipe"
                        : "Save Recipe"}

                        </button>

                        </fieldset>

                    </form>

                </div>

            </div>

        </div>);
}
