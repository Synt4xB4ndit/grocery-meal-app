// for the useState client-side
"use client"


// Uses an array (selectedIngredients) for rendering
// and a Set (selectedIds) for O(1) lookups
// keeping both in sync adding/removing

import { useState } from "react";
import { GroceryItem, UnifiedRecipe, MealDBFullRecipe} from "@/types";
import { ingredientMap } from "@/lib/ingredientMap";
import { searchSpoonacularByIngredients } from "@/lib/spoonacular";
import Image from 'next/image';


export default function Home() {
  // ========= STATE ==========

  // 1. The list of selected ingredients (easy to render) 

  // Stores the list in array/vector to display
  const [selectedIngredients, setSelectedIngredients] = useState<GroceryItem[]>([]);

  // 2. A set of IDs for O(1) "is this already selcted?" checks

  // Store just the IDs hash set
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Additional state
  const [recipes, setRecipes] = useState<UnifiedRecipe[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<MealDBFullRecipe | null>(null);
  const [isRecipeLoading, setIsRecipeLoading] = useState(false);



  // 3. Handlers 

  // Adds to both structures only if not already present, prevents
  // duplicates

  const handleAddIngredient = (item: GroceryItem) => {
    // Only add if it's not already selected
    if (selectedIds.has(item.id)) return;

    setSelectedIngredients((prev) => [...prev, item]);
    setSelectedIds((prev) => new Set(prev).add(item.id));
  }


  // Removes from both structures keeping them in sync

  const handleRemoveIngredient = (id: string) => {
    // update state immutably with prev + new Set
    setSelectedIngredients((prev) => prev.filter((item) => item.id !== id ));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }

  const handleGenerateIdeas = async () => {
    if (selectedIngredients.length === 0) return;

    setIsLoading(true);
    setError(null);
    setRecipes([]);
    setSelectedRecipe(null);
    setSelectedRecipeId(null);


    try {
      //
      // Prepare the ingredient names
      //

      // Get all selected ingredients to lowecase
      const rawNames = selectedIngredients.map((item) => 
      item.name.toLowerCase()
    );

      // For the MealDB we still use only the first ingredient
      // free tier only offers one at a time
      const firstRawName = rawNames[0];
      const mealDbIngredient = ingredientMap[firstRawName] || firstRawName;

      // Call both APIs in parallel
      const [mealDbResults, spoonResults] = await Promise.all([
        // The MealDB
        fetch(
          `https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(
            mealDbIngredient
        )}`
        )
        .then((res) => {
          if (!res.ok) throw new Error("The MealDB request failed");
          return res.json();
        })
        .then ((data) => 
          //Convert MealDB format -> our UnifiedRecipe format
          (data.meals || []).map((meal: {
            idMeal: string,
            strMeal: string,
            strMealThumb: string;
          }) => ({
            id: `mealdb-${meal.idMeal}`,
            title: meal.strMeal,
            image: meal.strMealThumb,
            source: "mealdb" as const,
          }))
        )
        .catch ((err) => {
          console.error("TheMealDB error:", err);
          return []; // return empty array so the other API can still work
        }),

        // Spoonacular
        // This one supports multiple ingredients
        searchSpoonacularByIngredients(rawNames),
      ]);

      //
      // Merge the results
      //
      // Simple concatenation for now, later duplicate if necessary
      const combined = [...mealDbResults, ...spoonResults];

      setRecipes(combined);
    } catch (err) {
      console.error(err);
      setError("Something went wrong while fetching recipes.");
    } finally {
      setIsLoading(false);
    }
  };
      


  const handleSelectRecipe = async (recipeId: string) => {
    setSelectedRecipeId(recipeId);
    setIsRecipeLoading(true);
    setSelectedRecipe(null);

    try {
      // MealDB recipe
      if (recipeId.startsWith("mealdb-")) {
        const realId = recipeId.replace("mealdb-", "");

        const response = await fetch(
          `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${realId}`
        );

        if (!response.ok) throw new Error("Failed to fetch MealDB recipe");

        const data = await response.json();
        const meal = data.meals?.[0];

        if (meal) {
          setSelectedRecipe({
            idMeal: meal.idMeal,
            strMeal: meal.strMeal,
            strCategory: meal.strCategory,
            strArea: meal.strArea,
            strInstructions: meal.strInstructions,
            strMealThumb: meal.strMealThumb,
            strYoutube: meal.strYoutube
          });
        }
      }


      // Spoonacular recipe
      else if (recipeId.startsWith("spoon-")) {
        const realId = recipeId.replace("spoon-", "");

        const response = await fetch(`/api/spoonacular/${realId}`);
        

        if (!response.ok) throw new Error("Failed to fetch Spoonacular recipe");

        const data = await response.json();

        setSelectedRecipe ({
          idMeal: String(data.id),
          strMeal: data.title,
          strCategory: data.dishTypes?.[0] || "Spoonacular",
          strArea: data.cuisines?.[0] || "",
          strInstructions: data.instructions || data.summary || "No instructions available.",
          strMealThumb: data.image,
          strYoutube: undefined,
        });
      }
    } catch (err) {
      console.error(err);
      setError("Could not load the recipe details");
    } finally {
      setIsRecipeLoading(false);
    }
  }
  




  // temp list of available ingredients
  const availableIngredients: GroceryItem[] = [
    {id: "1", name: "Chicken", category: "Protein"},
    {id: "2", name: "Meat", category: "Protein"},
    {id: "3", name: "Eggs", category: "Protein"},
    {id: "4", name: "Fries", category: "Starch"},
    {id: "5", name: "Green beans", category: "Vegtable"},
    {id: "6", name: "Pasta", category: "Starch"},
    {id: "7", name: "Cheese", category: "Dairy"},
    {id: "8", name: "Pancake/Cookie Mix", category: "Protein"},
  ]

// The JSX
  return (
      <main className="p-6">
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font bold text gray 900 mb-2">
            What can I cook?
          </h1>
          <p className="text-gray-500 text-base">
            Select an Ingredient you have at home
          </p>
        </div>

        {/* Build the ingredient selector an the selected list here */}
        
        {/* Available Ingredients */}
        <section className="mb-10">
          <h2>Available ingredients</h2>
          <div className="flex flex-wrap gap-2">
            {/* map availableIngredients */}
            {availableIngredients.map((item) => {
              const isSelected = selectedIds.has(item.id);

              return (
                <button
                  key={item.id}
                  onClick={() => handleAddIngredient(item)}
                  disabled={isSelected}
                  className={`px-3 py-1.5 rounded-full text-sm border transition
                    ${isSelected ? "bg-blue-200 text-black cursor-not-allowed" : 
                      "bg-black hover:bg-green-50 border-gray-300 hover:border-green-400"
                    }`}
                >
                  {item.name}
                  {item.category && (
                    <span className="ml-1 text-xs text-red-500">
                      ({item.category})
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section> 



        <section className="mb-8">
          <h2 className="text-xl font-semibold text-green-300 mb-4">
            Selected Ingredients ({selectedIngredients.length})
          </h2>




          <div className="flex flex-wrap gap-2 min-h-10.5">
            {selectedIngredients.length === 0 ? (
              <p className="text-gray-500 text-sm">No Ingredients selected yet.</p>
            ) : (
              selectedIngredients.map((item) => (
                <button 
                  key={item.id}
                  onClick={() => handleRemoveIngredient(item.id)}
                  className="px-3 py-1.5 rounded-full text-sm bg-green-50 text-green-800 border border-green-200 
                  flex items-center gap-2 hover:bg-green-100 transition">
                    {item.name}
                    <span className="font-bold text-green-600">x</span>
                  </button>
              ))
            )}
          </div>
        </section>

        {/* Generate Button */}

        <div className="mt-8">
          <button
            onClick={handleGenerateIdeas}
            disabled={selectedIngredients.length === 0 || isLoading}
            className="px-6 py-3 bg-green-600 text-white font-medium rounded-xl hover:bg-green-700
            disabled:bg-red-300 disabled:cursor-not-allowed transition"
          >
            {isLoading ? "Generating..." : "Generate Meal Ideas"}
          </button>
        </div>

        {/* Error Message */}
        {error && <p className="mt-4 text-red-600">{error}</p>}

        {/* Results */}
        <section className="mt-10">
          <h2 className="text-xl font-semibold mb-4">Meal Ideas</h2>

          {recipes.length === 0 && !isLoading && (
            <p className="text-gray-500 text-sm">
              No ideas yet. Select ingredients and generate.
            </p>
          )}

          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {recipes.map((recipe) => (
              <div 
                key={recipe.id} 
                onClick={() => handleSelectRecipe(recipe.id)}
                className="border rounded-lg overflow-hidden shadow-sm">
                <Image
                  src={recipe.image}
                  alt={recipe.title}
                  width={400}
                  height={300}
                  className="w-full h-40 object-cover"
                  />
                  <div className="p-3">
                    <h3 className="font-medium">{recipe.title}</h3>
                    <p className="text-xs text-gray-500 mt-1 capitalize">{recipe.source}
                    </p>
                  </div>
                </div>
            ))}
          </div>


        </section>


        {/* Recipe Detail Modal */}
        {selectedRecipeId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */} 
            <div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => {
                setSelectedRecipeId(null);
                setSelectedRecipe(null);
              }}
            />

          {/* Modal panel */}
          <div className="relative bg-slate-900 text-white
           rounded-2xl shadow-xl max-w-2xl w-full max-h-[85vh] 
           overflow-y-auto border-slate-700">
            {/* Close Button */}
            <button
              onClick={() => {
                setSelectedRecipeId(null);
                setSelectedRecipe(null);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white text-2xl leading-none"
              >x</button>


            <div className="p-6">
              {isRecipeLoading ? (
                <p className="text-center py-12 text-slate-400">Loading recipe...</p>
              ) : selectedRecipe ? ( 
                <>
                  <h2 className="text-2xl font-bold text-green-400 mb-2">
                    {selectedRecipe.strMeal}
                  </h2>

                  <p className="text-sm text-slate-400 mb-6">
                    {selectedRecipe.strCategory}
                    {selectedRecipe.strArea ? ` • ${selectedRecipe.strArea}` : ""}
                  </p>

                  <h3 className="font-semibold text-green-300 mb-2">Instructions</h3>
                  <p className="text-sm leading-relaxed text-slate-200 whitespace-preline">
                    {selectedRecipe.strInstructions 
                      ?.replace(/<[^>]*>/g, "")
                      .replace(/&nbsp;/g, " ")
                      .trim()}
                  </p>
                </>
              ) : (
                <p className="text-center py-12 text-slate-400">
                  Could not load recipe details.
                </p>
              )}
            </div>
           </div>
        </div>
        )}
      </main>
  );
}
