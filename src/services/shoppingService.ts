import { convertToBaseUnit, normalizeName } from './matchingService';
import type { MeasurementUnit, PantryItem } from '../types/Ingredient';
import type { Recipe } from '../types/Recipe';

export interface GeneratedShoppingItem {
  name: string;
  quantity: number;
  unit: MeasurementUnit;
}

interface AggregatedBucket {
  displayName: string;
  baseUnit: string;
  displayUnit: MeasurementUnit;
  baseQuantity: number;
}

/**
 * Generates a shopping list from selected recipes by:
 * 1. Combining duplicate ingredients ONLY when units are compatible.
 * 2. Subtracting available pantry quantities (when units are compatible).
 * 3. Returning only items with remaining quantity > 0.
 */
export function generateShoppingItems(
  recipes: Recipe[],
  pantryItems: PantryItem[]
): GeneratedShoppingItem[] {
  const buckets = new Map<string, AggregatedBucket>();

  for (const recipe of recipes) {
    for (const ing of recipe.ingredients) {
      const converted = convertToBaseUnit(ing.quantity, ing.unit);
      if (!converted) continue;

      const key = `${normalizeName(ing.name)}__${converted.baseUnit}`;
      const existing = buckets.get(key);

      if (existing) {
        existing.baseQuantity += converted.quantity;
      } else {
        buckets.set(key, {
          displayName: ing.name,
          baseUnit: converted.baseUnit,
          displayUnit:
            converted.baseUnit === 'g'
              ? 'g'
              : converted.baseUnit === 'ml'
                ? 'ml'
                : ing.unit,
          baseQuantity: converted.quantity,
        });
      }
    }
  }

  // Subtract pantry quantities from matching ingredient + compatible baseUnit
  for (const pantry of pantryItems) {
    const converted = convertToBaseUnit(pantry.quantity, pantry.unit);
    if (!converted) continue;

    const key = `${normalizeName(pantry.name)}__${converted.baseUnit}`;
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.baseQuantity = Math.max(0, bucket.baseQuantity - converted.quantity);
    }
  }

  const result: GeneratedShoppingItem[] = [];
  for (const bucket of buckets.values()) {
    if (bucket.baseQuantity <= 0) continue;

    let finalQty = bucket.baseQuantity;
    let finalUnit = bucket.displayUnit;

    if (bucket.baseUnit === 'g' && finalQty >= 1000) {
      finalQty = Number((finalQty / 1000).toFixed(2));
      finalUnit = 'kg';
    } else if (bucket.baseUnit === 'ml' && finalQty >= 1000) {
      finalQty = Number((finalQty / 1000).toFixed(2));
      finalUnit = 'l';
    } else {
      finalQty = Number(finalQty.toFixed(2));
    }

    result.push({
      name: bucket.displayName,
      quantity: finalQty,
      unit: finalUnit,
    });
  }

  return result;
}
