// for the useState client-side
"use client"


// Uses an array (selectedIngredients) for rendering
// and a Set (selectedIds) for O(1) lookups
// keeping both in sync adding/removing

import { useState } from "react";
import { GroceryItem, MealDBRecipe } from "@/types";
import { ingredientMap } from "@/lib/ingredientMap";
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
  const [recipes, setRecipes] = useState<MealDBRecipe[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<any | null>(null);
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

    try {
      // Take the first selected ingredient and search by it
      const rawName = selectedIngredients[0].name.toLowerCase();
      const mainIngredient = ingredientMap[rawName] || rawName;

      const response = await fetch(
        `https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(mainIngredient)}`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch recipes")
      }

      const data = await response.json();
      setRecipes(data.meals || []);
    } catch (err) {
      setError("Something went wrong while fetching recipes.")
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };


  const handleSelectRecipe = async (idMeal: string) => {
    setSelectedRecipeId(idMeal);
    setIsRecipeLoading(true);
    setSelectedRecipe(null);

    try {
      const response = await fetch(
        `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${idMeal}`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch recipe details")
      }

      const data = await response.json();
      setSelectedRecipe(data.meals?.[0] || null);
    } catch (err) {
      console.error(err)
      setError("Could not load the recipe details")
    } finally {
      setIsRecipeLoading(false);
    }
  };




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
        <h1 className="text-2xl font-bold mb-6">Grocery Meal App</h1>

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
                      "bg-amber-500 hover:bg-green-50 border-gray-300 hover:border-green-400"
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



        <section>
          <h2 className="text-xl font-semibold mb-3">
            Selected Ingredients ({selectedIngredients.length})
          </h2>




          <div className="flex flex-wrap gap-2">
            {selectedIngredients.length === 0 && (
              <p className="text-gray-500 text-sm">No Ingredients selected yet.</p>
            )}


            {/* map selectedIngredients */}
            {selectedIngredients.map((item) => (
             
                <button
                  key={item.id}
                  onClick={() => handleRemoveIngredient(item.id)}
                  className="px-3 py-1.5 rounded-full text-sm border border-red-300
                     bg-red-500 hover:bg-red-100 transition flex items-center gap-2">
                  {item.name}
                  <span className="font-bold text-red-500">
                    ✕
                  </span>
                </button>
              ))}
          </div>
        </section>

        {/* Generate Button */}

        <div className="mt-8">
          <button
            onClick={handleGenerateIdeas}
            disabled={selectedIngredients.length === 0 || isLoading}
            className="px-5 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700
            disabled:bg-gray-300 disabled:cursor-not-allowed transition"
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

          {/* div class left off at */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {recipes.map((recipe) => (
              <div 
                key={recipe.idMeal} 
                onClick={() => handleSelectRecipe(recipe.idMeal)}
                className="border rounded-lg overflow-hidden shadow-sm">
                <Image
                  src={recipe.strMealThumb}
                  alt={recipe.strMeal}
                  width={400}
                  height={300}
                  className="w-full h-40 object-cover"
                  />
                  <div className="p-3">
                    <h3 className="font-medium">{recipe.strMeal}</h3>
                  </div>
                </div>
            ))}
          </div>


        </section>


        {/* Recipe Detail */}
        {selectedRecipeId && (
          <section className="mt-12 border-t pt-8">
            <h2 className="text-xl font-semibold mb-4">Recipe Details</h2>

            {isRecipeLoading && <p>Loading recipe...</p>}

            {selectedRecipe && (
              <div>
                <h3 className="text-2xl font-bold mb-2">{selectedRecipe.strMeal}</h3>
                <p className="text-gray-600 mb-4">
                  {selectedRecipe.strCategory} - {selectedRecipe.strArea}
                </p>

                <h4 className="font-semibold mb-2">Instructions</h4>
                <p className="whitespace-pre-line text-sm leading-relaxed">
                  {selectedRecipe.strInstructions}
                </p>
              </div>
            )}
          </section>
        )}
      </main>
  );
}
