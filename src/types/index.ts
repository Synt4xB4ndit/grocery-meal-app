export type GroceryItem = {
    id: string;
    name: string;
    category?: string;
    quantity?: number;
    unit?: string;
};

export type Recipe = {
    id: string;
    title: string;
    ingredients: string[];
    instructions: string[];
    imageUrl?: string;
    source?: string;
    tags?: string[]; 
};

export type UnifiedRecipe = {
    id: string;
    title: string;
    image: string;
    source: "mealdb" | "spoonacular";
    //optional fields
    readyInMinutes?: number;
    usedIngredientCount?: number;
}

export type MealDBFullRecipe = {
    idMeal: string;
    strMeal: string;
    strCategory: string;
    strArea: string;
    strInstructions: string;
    strMealThumb: string;
    strYoutube?: string;
}
