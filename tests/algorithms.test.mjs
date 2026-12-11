import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const {
  matchRecipeWithPantry,
  rankRecipesByPantry,
} = require('../.expo/test-build/services/matchingService.js');
const {
  generateShoppingItems,
} = require('../.expo/test-build/services/shoppingService.js');

test('Prompt.txt example: 3 of 4 ingredients available yields 75% match and rice missing', () => {
  const recipe = {
    id: 'test-1',
    name: 'Test Meal',
    description: '',
    imageUrl: '',
    prepTime: 5,
    cookTime: 10,
    category: 'Dinner',
    isPopular: false,
    ingredients: [
      { name: 'Eggs', quantity: 2, unit: 'pcs' },
      { name: 'Tomatoes', quantity: 3, unit: 'pcs' },
      { name: 'Onion', quantity: 1, unit: 'pcs' },
      { name: 'Rice', quantity: 200, unit: 'g' },
    ],
    instructions: [],
  };

  const pantry = [
    { id: '1', name: 'eggs', quantity: 2, unit: 'pcs', updatedAt: '' },
    { id: '2', name: 'Tomatoes', quantity: 3, unit: 'pcs', updatedAt: '' },
    { id: '3', name: 'Onion', quantity: 1, unit: 'pcs', updatedAt: '' },
  ];

  const result = matchRecipeWithPantry(recipe, pantry);
  assert.equal(result.matchPercentage, 75);
  assert.equal(result.availableIngredients.length, 3);
  assert.equal(result.missingIngredients.length, 1);
  assert.equal(result.missingIngredients[0].name, 'Rice');
  assert.equal(result.missingIngredients[0].missingQuantity, 200);
});

test('Insufficient quantity is NOT counted as available', () => {
  const recipe = {
    id: 'test-2',
    name: 'Omelette',
    description: '',
    imageUrl: '',
    prepTime: 5,
    cookTime: 5,
    category: 'Breakfast',
    isPopular: false,
    ingredients: [{ name: 'Eggs', quantity: 2, unit: 'pcs' }],
    instructions: [],
  };

  const pantry = [{ id: '1', name: 'Eggs', quantity: 1, unit: 'pcs', updatedAt: '' }];

  const result = matchRecipeWithPantry(recipe, pantry);
  assert.equal(result.matchPercentage, 0);
  assert.equal(result.missingIngredients[0].availableQuantity, 1);
  assert.equal(result.missingIngredients[0].missingQuantity, 1);
});

test('Compatible units (kg -> g) match properly, incompatible units (ml vs g) do not', () => {
  const recipe = {
    id: 'test-3',
    name: 'Rice Bowl',
    description: '',
    imageUrl: '',
    prepTime: 5,
    cookTime: 10,
    category: 'Lunch',
    isPopular: false,
    ingredients: [
      { name: 'Rice', quantity: 500, unit: 'g' },
      { name: 'Flour', quantity: 200, unit: 'g' },
    ],
    instructions: [],
  };

  const pantry = [
    { id: '1', name: 'Rice', quantity: 1, unit: 'kg', updatedAt: '' },
    { id: '2', name: 'Flour', quantity: 200, unit: 'ml', updatedAt: '' },
  ];

  const result = matchRecipeWithPantry(recipe, pantry);
  assert.equal(result.matchPercentage, 50);
  assert.equal(result.availableIngredients[0].name, 'Rice');
  assert.equal(result.missingIngredients[0].name, 'Flour');
});

test('rankRecipesByPantry sorts descending by matchPercentage', () => {
  const r1 = {
    id: 'r1',
    name: 'Low',
    description: '',
    imageUrl: '',
    prepTime: 5,
    cookTime: 5,
    category: 'Dinner',
    isPopular: false,
    ingredients: [{ name: 'Rice', quantity: 200, unit: 'g' }],
    instructions: [],
  };
  const r2 = {
    id: 'r2',
    name: 'High',
    description: '',
    imageUrl: '',
    prepTime: 5,
    cookTime: 5,
    category: 'Dinner',
    isPopular: false,
    ingredients: [{ name: 'Eggs', quantity: 2, unit: 'pcs' }],
    instructions: [],
  };

  const pantry = [{ id: '1', name: 'Eggs', quantity: 2, unit: 'pcs', updatedAt: '' }];

  const ranked = rankRecipesByPantry([r1, r2], pantry);
  assert.equal(ranked[0].recipe.id, 'r2');
  assert.equal(ranked[0].matchPercentage, 100);
  assert.equal(ranked[1].recipe.id, 'r1');
  assert.equal(ranked[1].matchPercentage, 0);
});

test('Shopping list combines compatible duplicates, subtracts pantry, and keeps incompatible units separate', () => {
  const recipes = [
    {
      id: 'a',
      name: 'A',
      description: '',
      imageUrl: '',
      prepTime: 5,
      cookTime: 5,
      category: 'Lunch',
      isPopular: false,
      ingredients: [
        { name: 'Rice', quantity: 600, unit: 'g' },
        { name: 'Tomatoes', quantity: 2, unit: 'pcs' },
      ],
      instructions: [],
    },
    {
      id: 'b',
      name: 'B',
      description: '',
      imageUrl: '',
      prepTime: 5,
      cookTime: 5,
      category: 'Dinner',
      isPopular: false,
      ingredients: [
        { name: 'Rice', quantity: 600, unit: 'g' },
        { name: 'Tomatoes', quantity: 300, unit: 'g' },
      ],
      instructions: [],
    },
  ];

  const pantry = [
    { id: '1', name: 'Rice', quantity: 200, unit: 'g', updatedAt: '' },
    { id: '2', name: 'Tomatoes', quantity: 2, unit: 'pcs', updatedAt: '' },
  ];

  const shopping = generateShoppingItems(recipes, pantry);
  assert.equal(shopping.length, 2);
  const rice = shopping.find((i) => i.name === 'Rice');
  const tomatoesG = shopping.find((i) => i.name === 'Tomatoes');
  assert.deepEqual(rice, { name: 'Rice', quantity: 1, unit: 'kg' });
  assert.deepEqual(tomatoesG, { name: 'Tomatoes', quantity: 300, unit: 'g' });
});
