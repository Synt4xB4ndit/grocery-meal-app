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

export type MealDBRecipe = {
    idMeal: string;
    strMeal: string;
    strMealThumb: string;
};

