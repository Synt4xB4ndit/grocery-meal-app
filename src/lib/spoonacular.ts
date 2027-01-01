import { UnifiedRecipe } from "@/types";

export async function searchSpoonacularByIngredients(
  ingredients: string[]
): Promise<UnifiedRecipe[]> {
  if (ingredients.length === 0) return [];

  try {
    const res = await fetch(
      `/api/spoonacular?ingredients=${encodeURIComponent(ingredients.join(","))}`
    );

    if (!res.ok) {
      console.error("Spoonacular proxy error:", res.status);
      return [];
    }

    const data = await res.json();

    return (data || []).map((item: any) => ({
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