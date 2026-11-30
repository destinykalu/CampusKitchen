
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import RecipeModal from "../components/RecipeModal";
import RecipeCard from "../components/RecipeCard";

import {
    Plus,
    CalendarDays,
    ShoppingCart,
    Wallet,
    Search,
    BookOpen,
    Menu,
    X,
    LogOut
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

// Default recipe categories.
const DEFAULT_CATEGORIES = [
    "Breakfast",
    "Lunch",
    "Dinner",
    "Dessert"
];

export default function Dashboard() {

    // Access the logged-in user and logout function.
    const { user, logout } = useAuth();

    const navigate = useNavigate();


    // Cookbook state.
    const [recipes, setRecipes] = useState([]);
    const [categories, setCategories] = useState(DEFAULT_CATEGORIES);


    // Search and filter state.
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("");


    // Overlay state.
    const [recipeModalOpen, setRecipeModalOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);


    // Custom category state.
    const [showCategoryForm, setShowCategoryForm] = useState(false);
    const [newCategory, setNewCategory] = useState("");
    const [categoryLoading, setCategoryLoading] = useState(false);


    // Loading and error state.
    const [isLoading, setIsLoading] = useState(true);
    const [logoutLoading, setLogoutLoading] = useState(false);
    const [recipeLoadError, setRecipeLoadError] = useState("");
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    // Stores the recipe currently being edited.
    const [editingRecipe, setEditingRecipe] = useState(null);


    // Retrieve recipes from the backend.
    const fetchRecipes = async () => {
        setIsLoading(true);
        setRecipeLoadError("");

        try {
            const response = await fetch(`${API_URL}/recipes`, {
                credentials: "include"
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setRecipes(data);

        } catch (error) {
            setRecipeLoadError(
                error.message || "Unable to load recipes."
            );

        } finally {
            setIsLoading(false);
        }
    };


    // Retrieve default and custom categories.
    const fetchCategories = async () => {
        try {
            const response = await fetch(
                `${API_URL}/recipes/categories`,
                {
                    credentials: "include"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setCategories(data);

        } catch (error) {
            setError(
                error.message || "Unable to load categories."
            );
        }
    };


    // Load recipes and categories when the dashboard opens.
    useEffect(() => {
        fetchRecipes();
        fetchCategories();
    }, []);


    // Create a custom category.
    const handleAddCategory = async (e) => {
        e.preventDefault();

        if (categoryLoading || !newCategory.trim()) return;

        setError("");
        setCategoryLoading(true);

        try {
            const response = await fetch(
                `${API_URL}/recipes/categories`,
                {
                    method: "POST",
                    credentials: "include",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        name: newCategory.trim()
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            // Add the new category to the existing list.
            setCategories(previous => [
                ...previous,
                data.name
            ]);

            setNewCategory("");
            setShowCategoryForm(false);

        } catch (error) {
            setError(error.message);

        } finally {
            setCategoryLoading(false);
        }
    };


    // Delete a recipe from MySQL.
    const handleDeleteRecipe = async (recipeId) => {
        setError("");

        try {
            const response = await fetch(
                `${API_URL}/recipes/${recipeId}`,
                {
                    method: "DELETE",
                    credentials: "include"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            // Remove the deleted recipe from the dashboard.
            setRecipes(previous =>
                previous.filter(
                    recipe => recipe.recipe_id !== recipeId
                )
            );

        } catch (error) {
            setError(
                error.message || "Unable to delete recipe."
            );
        }
    };


    // Log the user out.
    const handleLogout = async () => {
        if (logoutLoading) return;

        setLogoutLoading(true);
        setError("");

        try {
            await logout();

            navigate("/", {
                replace: true
            });

        } catch (error) {
            setError(error.message);
            setMenuOpen(false);

        } finally {
            setLogoutLoading(false);
        }
    };


    // Filter recipes using the search box and category.
    const filteredRecipes = recipes.filter(recipe => {

        const keyword = search.trim().toLowerCase();

        // Combine searchable recipe information.
        const searchableText = [
            recipe.title,
            recipe.category,
            recipe.instructions,

            ...recipe.ingredients.map(ingredient =>
                `${ingredient.name} ${ingredient.measurement}`
            )

        ].join(" ").toLowerCase();

        // Check the search keywords.
        const matchesSearch = keyword
            .split(/\s+/)
            .every(word => searchableText.includes(word));

        // Check the selected category.
        const matchesCategory =
            selectedCategory === "" ||
            recipe.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });
    // Open an empty form for a new recipe.
    const handleNewRecipe = () => {
        setEditingRecipe(null);
        setRecipeModalOpen(true);
    };


    // Open the form with an existing recipe.
    const handleEditRecipe = (recipe) => {
        setEditingRecipe(recipe);
        setRecipeModalOpen(true);
    };


    // Close the recipe overlay.
    const handleCloseRecipeModal = () => {
        setRecipeModalOpen(false);
    };


    // The four main dashboard buttons.
    const actions = [
        {

                title: "New Recipe",
                icon: Plus,
                action: handleNewRecipe

        },
        {
            title: "Meal Planner",
            icon: CalendarDays,
            action: () => setNotice(
                "Meal Planner is coming soon!"
            )
        },
        {
            title: "Grocery List",
            icon: ShoppingCart,
            action: () => setNotice(
                "Grocery List is coming soon!"
            )
        },
        {
            title: "Budgeting",
            icon: Wallet,
            action: () => setNotice(
                "Budgeting is coming soon!"
            )
        }
    ];
    


    return (
        <div className="min-h-screen bg-lightc text-darkbr">

            {/* Sticky navigation header */}
            <header className="
                sticky top-0 z-30
                bg-darkbr text-lightc
                flex justify-between items-center
                px-5 md:px-10 py-5 shadow-md
            ">
                <h1 className="font-impact text-3xl">
                    CampusKitchen
                </h1>

                <button
                    type="button"
                    onClick={() => setMenuOpen(true)}
                    aria-label="Open navigation menu"
                    className="cursor-pointer"
                >
                    <Menu size={30} />
                </button>
            </header>


            {/* Full-screen navigation overlay */}
            <div
                inert={!menuOpen}
                className={`
                    fixed inset-0 z-40
                    bg-darkbr text-lightc
                    flex flex-col
                    transition-transform duration-500
                    motion-reduce:transition-none
                    ${menuOpen
                        ? "translate-y-0"
                        : "-translate-y-full"}
                `}
            >

                {/* Navigation header */}
                <div className="
                    flex justify-between items-center
                    p-6 md:p-10
                ">
                    <h1 className="font-impact text-3xl">
                        CampusKitchen
                    </h1>

                    <button
                        type="button"
                        onClick={() => setMenuOpen(false)}
                        aria-label="Close navigation menu"
                        className="cursor-pointer"
                    >
                        <X size={32} />
                    </button>
                </div>


                {/* Navigation links */}
                <nav className="
                    flex-1 flex flex-col
                    items-center justify-center
                    gap-7 overflow-y-auto
                ">
                    {[
                        "Dashboard",
                        "My Cookbook",
                        "Meal Planner",
                        "Grocery List",
                        "Budgeting",
                        "Profile"
                    ].map(item => (
                        <button
                            key={item}
                            type="button"
                            onClick={() => {
                                setMenuOpen(false);

                                if (item === "Dashboard") {
                                    window.scrollTo({
                                        top: 0,
                                        behavior: "smooth"
                                    });

                                } else if (item === "My Cookbook") {
                                    document
                                        .getElementById("cookbook")
                                        ?.scrollIntoView({
                                            behavior: "smooth"
                                        });

                                } else {
                                    setNotice(
                                        `${item} is coming soon!`
                                    );
                                }
                            }}
                            className="
                                font-impact text-3xl md:text-5xl
                                cursor-pointer
                                hover:text-amber-300
                                transition-colors
                            "
                        >
                            {item}
                        </button>
                    ))}


                    {/* Logout button */}
                    <button
                        type="button"
                        onClick={handleLogout}
                        disabled={logoutLoading}
                        className="
                            flex items-center gap-2
                            font-bold border border-lightc
                            rounded-lg px-8 py-3 mt-4
                            cursor-pointer disabled:opacity-50
                        "
                    >
                        <LogOut size={20} />

                        {logoutLoading
                            ? "Logging Out..."
                            : "Log Out"}
                    </button>
                </nav>
            </div>


            {/* MAIN DASHBOARD */}
            <main className="
                max-w-7xl mx-auto
                px-5 md:px-10 py-10
            ">

                {/* Personalized welcome */}
                <section className="mb-8">
                    <h2 className="
                        font-impact text-borange
                        text-4xl md:text-6xl
                    ">
                        Welcome, {user.fname}!
                    </h2>

                    <p className="font-bold mt-3">
                        Good food. Smart planning. Better living.
                    </p>
                </section>


                {/* Four main action buttons */}
                <section className="
                    grid grid-cols-2 lg:grid-cols-4
                    gap-4 md:gap-6 mb-10
                ">
                    {actions.map(item => {

                        const Icon = item.icon;

                        return (
                            <button
                                key={item.title}
                                type="button"
                                onClick={item.action}
                                className="
                                    bg-darkbr text-lightc
                                    rounded-2xl
                                    flex flex-col
                                    justify-center items-center
                                    gap-4 p-5 md:p-8
                                    min-h-36
                                    shadow-2xl cursor-pointer
                                    hover:bg-borange
                                    hover:-translate-y-1
                                    transition-all duration-300
                                "
                            >
                                <Icon
                                    size={36}
                                    strokeWidth={1.8}
                                />

                                <span className="
                                    font-impact
                                    text-xl md:text-2xl
                                ">
                                    {item.title}
                                </span>
                            </button>
                        );
                    })}
                </section>


                {/* Notifications for future features */}
                {notice && (
                    <div className="
                        bg-darkbr/10 rounded-lg p-4 mb-6
                        flex justify-between items-center gap-3
                    ">
                        <p className="font-bold">
                            {notice}
                        </p>

                        <button
                            type="button"
                            onClick={() => setNotice("")}
                            aria-label="Dismiss notification"
                            className="cursor-pointer"
                        >
                            <X size={20} />
                        </button>
                    </div>
                )}


                {/* COOKBOOK SECTION */}
                <section
                    id="cookbook"
                    className="
                        border-t border-darkbr/20
                        pt-8 scroll-mt-28
                    "
                >

                    {/* Cookbook heading and recipe count */}
                    <div className="
                        flex flex-wrap justify-between
                        items-center gap-3 mb-6
                    ">
                        <h2 className="
                            font-impact text-borange
                            text-4xl md:text-5xl
                        ">
                            My Cookbook
                        </h2>

                        <p className="font-bold">
                            {recipes.length}

                            {recipes.length === 1
                                ? " Recipe"
                                : " Recipes"}
                        </p>
                    </div>


                    {/* Search and category filtering */}
                    <div className="
                        flex flex-col md:flex-row
                        gap-4 mb-4
                    ">

                        {/* Search box */}
                        <div className="relative flex-1">

                            <Search
                                size={21}
                                className="
                                    absolute left-4 top-1/2
                                    -translate-y-1/2
                                "
                            />

                            <input
                                type="search"
                                value={search}
                                onChange={e =>
                                    setSearch(e.target.value)
                                }
                                placeholder="Search your recipes..."
                                aria-label="Search recipes"
                                className="
                                    w-full bg-lightc
                                    border border-darkbr/40
                                    rounded-lg pl-12 pr-4 py-3
                                    font-bold
                                    focus:outline-borange
                                "
                            />
                        </div>


                        {/* Category dropdown */}
                        <select
                            value={selectedCategory}
                            onChange={e =>
                                setSelectedCategory(e.target.value)
                            }
                            aria-label="Filter by category"
                            className="
                                bg-lightc border border-darkbr/40
                                rounded-lg px-4 py-3
                                font-bold md:min-w-52
                            "
                        >
                            <option value="">
                                All Categories
                            </option>

                            {categories.map(category => (
                                <option
                                    key={category}
                                    value={category}
                                >
                                    {category}
                                </option>
                            ))}
                        </select>
                    </div>


                    {/* Add custom category button */}
                    <button
                        type="button"
                        onClick={() =>
                            setShowCategoryForm(previous => !previous)
                        }
                        className="
                            flex items-center gap-2
                            text-borange font-bold
                            cursor-pointer mb-5
                        "
                    >
                        <Plus size={19} />
                        Add Category
                    </button>


                    {/* Custom category form */}
                    {showCategoryForm && (
                        <form
                            onSubmit={handleAddCategory}
                            className="
                                flex flex-col sm:flex-row
                                gap-3 mb-6
                                bg-darkbr/5 rounded-xl p-4
                            "
                        >
                            <input
                                type="text"
                                value={newCategory}
                                onChange={e =>
                                    setNewCategory(e.target.value)
                                }
                                placeholder="e.g. High Protein"
                                aria-label="New category name"
                                maxLength={100}
                                required
                                className="
                                    flex-1 min-w-0 bg-lightc
                                    border border-darkbr/40
                                    rounded-md px-4 py-3
                                    font-bold
                                "
                            />

                            <button
                                type="submit"
                                disabled={categoryLoading}
                                className="
                                    bg-borange text-lightc
                                    rounded-md px-6 py-3
                                    font-bold cursor-pointer
                                    disabled:opacity-50
                                "
                            >
                                {categoryLoading
                                    ? "Saving..."
                                    : "Save Category"}
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    setShowCategoryForm(false)
                                }
                                className="
                                    font-bold px-4 cursor-pointer
                                "
                            >
                                Cancel
                            </button>
                        </form>
                    )}


                    {/* General error messages */}
                    {error && (
                        <p
                            role="alert"
                            className="text-red-600 font-bold mb-5"
                        >
                            {error}
                        </p>
                    )}


                    {/* Recipe container */}
                    <div className="
                        border border-darkbr/20
                        rounded-2xl p-4 md:p-6
                        min-h-80 bg-darkbr/5
                    ">

                        {isLoading ? (

                            /* Loading state */
                            <div className="text-center py-20">
                                <p className="font-bold">
                                    Loading your cookbook...
                                </p>
                            </div>

                        ) : recipeLoadError ? (

                            /* Failed to retrieve recipes */
                            <div className="text-center py-16">
                                <p
                                    role="alert"
                                    className="text-red-600 font-bold"
                                >
                                    {recipeLoadError}
                                </p>

                                <button
                                    type="button"
                                    onClick={fetchRecipes}
                                    className="
                                        mt-4 bg-darkbr text-lightc
                                        rounded-lg px-6 py-3
                                        font-bold cursor-pointer
                                    "
                                >
                                    Try Again
                                </button>
                            </div>

                        ) : recipes.length === 0 ? (

                            /* Empty cookbook */
                            <div className="
                                flex flex-col items-center
                                justify-center text-center
                                gap-4 py-16
                            ">
                                <BookOpen
                                    size={65}
                                    strokeWidth={1.4}
                                />

                                <h3 className="
                                    font-impact text-3xl text-borange
                                ">
                                    Your Cookbook Is Empty!
                                </h3>

                                <p className="font-bold max-w-md">
                                    Create your first recipe and start
                                    building your personal cookbook.
                                </p>

                                <button
                                    type="button"
                                   onClick={handleNewRecipe}
                                    className="
                                        bg-borange text-lightc
                                        rounded-lg px-6 py-3
                                        font-bold
                                        flex items-center gap-2
                                        cursor-pointer mt-2
                                    "
                                >
                                    <Plus size={20} />
                                    Create Recipe
                                </button>
                            </div>

                        ) : filteredRecipes.length === 0 ? (

                            /* No matching search results */
                            <div className="
                                flex flex-col items-center
                                justify-center gap-4 py-16
                                text-center
                            ">
                                <Search size={45} />

                                <h3 className="
                                    font-impact text-3xl text-borange
                                ">
                                    No Recipes Found
                                </h3>

                                <p className="font-bold">
                                    Try a different keyword or category.
                                </p>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearch("");
                                        setSelectedCategory("");
                                    }}
                                    className="
                                        text-borange underline
                                        font-bold cursor-pointer
                                    "
                                >
                                    Clear Filters
                                </button>
                            </div>

                        ) : (

                            /* Display saved recipes */
                            <div className="
                                grid grid-cols-1 sm:grid-cols-2
                                lg:grid-cols-3 xl:grid-cols-4
                                gap-5
                            ">{filteredRecipes.map(recipe => (
                                <RecipeCard
                                    key={recipe.recipe_id}
                                    recipe={recipe}
                                    onDelete={handleDeleteRecipe}
                                    onEdit={handleEditRecipe}
                                />
                            ))}
                            </div>
                        )}
                    </div>
                </section>
            </main>


            {/* Recipe creation overlay */}
            <RecipeModal
                isOpen={recipeModalOpen}
                onClose={handleCloseRecipeModal}
                categories={categories}
                onRecipeCreated={fetchRecipes}
                editingRecipe={editingRecipe}
            />
        </div>
    );
}
