import { UnifiedRecipe } from "@/types";

const API_KEY = process.env.NEXT_PUBLIC_SPOONACULAR_API_KEY;

/**
 * 
 * Search Spoonacular by a list of ingredients.
 * Free tier endpoint: /recipes/findByIngredients
 * Returns recipes ranked by how many of your ingredients they use.
 * 
 */

export async function searchSpoonacularByIngredients(
    ingredients: string[] 
): Promise<UnifiedRecipe[]> {
    // Temporary debug logs - remove later 
    console.log("API key Loaded?", API_KEY ? "Yes" : "NO");
    console.log("Key starts with:", API_KEY?.substring(0, 6));

    // Safety: no key or no ingredients -> return empty
    if (!API_KEY || ingredients.length === 0) return [];

    // Spoonacular wants a comma separated list
    const ingredientList = ingredients.join(",");

    const url = 
    `https://api.spoonacular.com/recipes/findByIngredients` + 
    `?ingredients=${encodeURIComponent(ingredientList)}` + 
    `&number=12` + // how many results to ask for
    `&ranking=1` +
    `&ignorePantry=true` + 
    `&apiKey=${API_KEY}`;

    try {
        const res = await fetch(url);
        if (!res.ok) {
            console.error("Spoonacular error:", res.status);
            return[];
        }


        const data = await res.json();
        console.log("Spoonacular results:", data);


        // Map spoonacular's shape -> our UnifiedRecipe shape
        return data.map((item: {
            id: number;
            title: string;
            image: string;
            usedIngredientCount: number;
        }) => ({
            id: `spoon-${item.id}`,
            title: item.title, 
            image: item.image,
            source: "spoonacular" as const,
            usedIngredientCount: item.usedIngredientCount,
        }));
    } catch (err) {
        console.error("Spoonacular fetch failed:", err);
        return [];
    }
}