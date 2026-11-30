
import { useState } from "react";

import {
    Clock,
    Users,
    Trash2,
    Utensils,
    X,
    Pencil
} from "lucide-react";

export default function RecipeCard({
    recipe,
    onDelete,
    onEdit
}) {

    // Controls the recipe details overlay.
    const [isOpen, setIsOpen] = useState(false);

    // Calculate the total preparation and cooking time.
    const totalTime =
        Number(recipe.prep_time) + Number(recipe.cook_time);


    // Ask for confirmation before deleting.
    const handleDelete = () => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${recipe.title}"?`
        );

        if (confirmed) {
            onDelete(recipe.recipe_id);
        }
    };


    return (
        <>
            {/* Individual recipe card */}
            <article className="
                bg-lightc rounded-2xl overflow-hidden
                border border-darkbr/20 shadow-md
                hover:shadow-xl transition-shadow
                flex flex-col
            ">

                {/* Recipe image */}
                <div className="relative h-52">

                    {recipe.image ? (
                        <img
                            src={recipe.image}
                            alt={recipe.title}
                            loading="lazy"
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="
                            w-full h-full bg-darkbr/10
                            flex items-center justify-center
                            text-darkbr
                        ">
                            <Utensils size={50} />
                        </div>
                    )}

                    {/* Delete button */}
                    <button
                        type="button"
                        onClick={handleDelete}
                        aria-label={`Delete ${recipe.title}`}
                        className="
                            absolute top-3 right-3
                            bg-lightc text-borange
                            rounded-full p-2
                            shadow-md cursor-pointer
                        "
                    >
                        <Trash2 size={18} />
                    </button>
                </div>


                {/* Recipe information */}
                <div className="p-5 flex flex-col gap-3 flex-1">

                    <p className="text-borange text-sm font-bold">
                        {recipe.category}
                    </p>

                    <h2 className="
                        font-impact text-2xl
                        text-darkbr break-words
                    ">
                        {recipe.title}
                    </h2>

                    <div className="
                        flex flex-wrap gap-4
                        text-sm font-bold text-darkbr
                    ">
                        <span className="flex items-center gap-1">
                            <Clock size={17} />
                            {totalTime} min
                        </span>

                        <span className="flex items-center gap-1">
                            <Users size={17} />
                            {recipe.servings} servings
                        </span>
                    </div>


                {/* Recipe action buttons */}
                <div className="grid grid-cols-2 gap-2 mt-auto">

                    {/* View recipe */}
                    <button
                        type="button"
                        onClick={() => setIsOpen(true)}
                        className="
                            bg-darkbr text-lightc
                            rounded-lg px-2 py-3
                            font-bold cursor-pointer
                            hover:bg-borange transition-colors
                        "
                    >
                        View Recipe
                    </button>

                    {/* Edit recipe */}
                    <button
                        type="button"
                        onClick={() => onEdit(recipe)}
                        className="
                            bg-borange text-lightc
                            rounded-lg px-2 py-3
                            font-bold cursor-pointer
                            flex justify-center items-center gap-2
                            hover:bg-darkbr transition-colors
                        "
                    >
                        <Pencil size={16} />
                        Edit
                    </button>

                </div>

                </div>
            </article>


            {/* Recipe details overlay */}
            {isOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={recipe.title}
                    className="
                        fixed inset-0 z-50
                        bg-darkb/60 backdrop-blur-sm
                        flex items-center justify-center
                        p-3 md:p-6
                    "
                >
                    <div className="
                        bg-lightc text-darkbr
                        rounded-2xl w-full max-w-5xl
                        max-h-[94dvh] overflow-y-auto
                        p-5 md:p-8 shadow-2xl
                    ">

                        {/* Close button */}
                        <div className="flex justify-end mb-4">
                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                aria-label="Close recipe"
                                className="cursor-pointer"
                            >
                                <X size={28} />
                            </button>
                        </div>


                        {/* Recipe image */}
                        {recipe.image && (
                            <img
                                src={recipe.image}
                                alt={recipe.title}
                                className="
                                    w-full h-64 object-cover
                                    rounded-xl mb-5
                                "
                            />
                        )}

                        <p className="text-borange font-bold">
                            {recipe.category}
                        </p>

                        <h1 className="
                            font-impact text-4xl md:text-5xl
                            text-borange mt-2 break-words
                        ">
                            {recipe.title}
                        </h1>


                        {/* Recipe statistics */}
                        <div className="
                            grid grid-cols-3 gap-3
                            my-6 text-center
                        ">
                            {[
                                ["Prep Time", `${recipe.prep_time} min`],
                                ["Cook Time", `${recipe.cook_time} min`],
                                ["Servings", recipe.servings]
                            ].map(([label, value]) => (
                                <div
                                    key={label}
                                    className="bg-darkbr/10 rounded-lg p-3"
                                >
                                    <h3 className="
                                        font-impact text-base md:text-xl
                                    ">
                                        {label}
                                    </h3>

                                    <p className="font-bold mt-1">
                                        {value}
                                    </p>
                                </div>
                            ))}
                        </div>


                        {/* Ingredients and instructions */}
                        <div className="
                            grid grid-cols-1 md:grid-cols-2 gap-8
                        ">

                            {/* Ingredients */}
                            <section>
                                <h2 className="
                                    font-impact text-3xl
                                    text-borange mb-4
                                ">
                                    Ingredients
                                </h2>

                                <ul className="flex flex-col gap-2">
                                    {recipe.ingredients.map(ingredient => (
                                        <li
                                            key={ingredient.ingredient_id}
                                            className="
                                                bg-darkbr/5 rounded-lg
                                                p-3 font-bold break-words
                                            "
                                        >
                                            {ingredient.measurement}
                                            {" — "}
                                            {ingredient.name}
                                        </li>
                                    ))}
                                </ul>
                            </section>


                            {/* Instructions */}
                            <section className="
                                border-t md:border-t-0
                                md:border-l border-darkbr/20
                                pt-6 md:pt-0 md:pl-6
                                min-w-0
                            ">
                                <h2 className="
                                    font-impact text-3xl
                                    text-borange mb-4
                                ">
                                    Instructions
                                </h2>

                                <p className="
                                    font-bold leading-relaxed
                                    whitespace-pre-wrap break-words
                                ">
                                    {recipe.instructions}
                                </p>
                            </section>
                        </div>


                        {/* Original recipe link */}
                        {recipe.source_url &&
                            /^https?:\/\//i.test(recipe.source_url) && (
                            <a
                                href={recipe.source_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="
                                    inline-block mt-6 underline
                                    text-borange font-bold
                                "
                            >
                                View Original Recipe
                            </a>
                        )}
                        <button
                        type="button"
                        onClick={() => {
                            setIsOpen(false);
                            onEdit(recipe);
                        }}
                        className="
                            w-full bg-borange text-lightc
                            rounded-lg py-3 mt-6
                            font-bold cursor-pointer
                            flex justify-center items-center gap-2
                            hover:bg-darkbr transition-colors
                        "
                    >
                        <Pencil size={20} />
                        Edit Recipe
                    </button>
                    </div>
                </div>
            )}
        </>
    );
}
