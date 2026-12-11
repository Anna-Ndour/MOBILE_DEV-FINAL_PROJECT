import type { MeasurementUnit, PantryItem } from '../types/Ingredient';
import type { Recipe, RecipeIngredient, RecipeMatchResult } from '../types/Recipe';

/**
 * Normalizes compatible units to a shared base unit (g for weight, ml for volume)
 * so quantities like 1 kg and 500 g can be compared accurately.
 * Incompatible units return null and are never combined.
 */
export function convertToBaseUnit(
  quantity: number,
  unit: MeasurementUnit
): { quantity: number; baseUnit: string } | null {
  switch (unit) {
    case 'g':
      return { quantity, baseUnit: 'g' };
    case 'kg':
      return { quantity: quantity * 1000, baseUnit: 'g' };
    case 'ml':
      return { quantity, baseUnit: 'ml' };
    case 'l':
      return { quantity: quantity * 1000, baseUnit: 'ml' };
    default:
      return { quantity, baseUnit: unit };
  }
}

export function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

/**
 * Evaluates a single recipe against the user's pantry items.
 * An ingredient is considered available ONLY if the pantry contains
 * a compatible unit AND sufficient quantity (pantry >= required).
 */
export function matchRecipeWithPantry(
  recipe: Recipe,
  pantryItems: PantryItem[]
): RecipeMatchResult {
  const availableIngredients: RecipeIngredient[] = [];
  const missingIngredients: RecipeMatchResult['missingIngredients'] = [];

  for (const req of recipe.ingredients) {
    const reqName = normalizeName(req.name);
    const reqBase = convertToBaseUnit(req.quantity, req.unit);

    // Sum all pantry entries matching this ingredient name and compatible unit
    let availableInReqUnit = 0;

    for (const pantry of pantryItems) {
      if (normalizeName(pantry.name) !== reqName) continue;
      const pantryBase = convertToBaseUnit(pantry.quantity, pantry.unit);
      if (!reqBase || !pantryBase || reqBase.baseUnit !== pantryBase.baseUnit) continue;

      const factor = req.unit === 'kg' || req.unit === 'l' ? 1000 : 1;
      availableInReqUnit += pantryBase.quantity / factor;
    }

    if (availableInReqUnit >= req.quantity) {
      availableIngredients.push(req);
    } else {
      const missingQty = Number((req.quantity - availableInReqUnit).toFixed(2));
      missingIngredients.push({
        name: req.name,
        requiredQuantity: req.quantity,
        availableQuantity: Number(availableInReqUnit.toFixed(2)),
        missingQuantity: missingQty,
        unit: req.unit,
      });
    }
  }

  const total = recipe.ingredients.length;
  const matchPercentage =
    total === 0 ? 0 : Math.round((availableIngredients.length / total) * 100);

  return {
    recipe,
    matchPercentage,
    availableIngredients,
    missingIngredients,
  };
}

/**
 * Ranks all recipes from highest ingredient match percentage to lowest.
 */
export function rankRecipesByPantry(
  recipes: Recipe[],
  pantryItems: PantryItem[]
): RecipeMatchResult[] {
  return recipes
    .map((recipe) => matchRecipeWithPantry(recipe, pantryItems))
    .sort((a, b) => b.matchPercentage - a.matchPercentage);
}
