import type { MeasurementUnit } from './Ingredient';

export interface RecipeIngredient {
  name: string;
  quantity: number;
  unit: MeasurementUnit;
}

export type RecipeCategory = 'Breakfast' | 'Lunch' | 'Dinner' | 'Quick & Easy' | 'Healthy';

export interface Recipe {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  prepTime: number;
  cookTime: number;
  category: RecipeCategory;
  isPopular: boolean;
  ingredients: RecipeIngredient[];
  instructions: string[];
}

export interface RecipeMatchResult {
  recipe: Recipe;
  matchPercentage: number;
  availableIngredients: RecipeIngredient[];
  missingIngredients: {
    name: string;
    requiredQuantity: number;
    availableQuantity: number;
    missingQuantity: number;
    unit: MeasurementUnit;
  }[];
}
