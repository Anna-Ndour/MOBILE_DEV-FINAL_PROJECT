import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import React, { createContext, useEffect, useMemo, useState } from 'react';

import { SAMPLE_RECIPES } from '@/constants/sampleRecipes';
import { useAuth } from '@/hooks/useAuth';
import { usePantry } from '@/hooks/usePantry';
import { db, isFirebaseConfigured } from '@/services/firebase';
import { rankRecipesByPantry } from '@/services/matchingService';
import { sendRemoteTestNotification } from '@/services/notificationService';
import { fetchRecipes } from '@/services/recipeService';
import { generateShoppingItems } from '@/services/shoppingService';
import { MeasurementUnit } from '@/types/Ingredient';
import { DayOfWeek, MealPlan, MealType } from '@/types/MealPlan';
import { Recipe, RecipeMatchResult } from '@/types/Recipe';
import { ShoppingListItem } from '@/types/ShoppingList';

interface AppContextValue {
  recipes: Recipe[];
  rankedRecipes: RecipeMatchResult[];
  favoriteIds: string[];
  mealPlans: MealPlan[];
  shoppingItems: ShoppingListItem[];
  isLoadingData: boolean;
  toggleFavorite: (recipeId: string) => Promise<void>;
  assignMealPlan: (
    dayOfWeek: DayOfWeek,
    mealType: MealType,
    recipeId: string,
    recipeName: string
  ) => Promise<void>;
  removeMealPlan: (dayOfWeek: DayOfWeek, mealType: MealType) => Promise<void>;
  generateShoppingListFromPlanner: () => Promise<number>;
  addManualShoppingItem: (
    name: string,
    quantity: number,
    unit: MeasurementUnit
  ) => Promise<void>;
  toggleShoppingItem: (id: string) => Promise<void>;
  deleteShoppingItem: (id: string) => Promise<void>;
}

export const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { pantryItems } = usePantry();

  const [recipes, setRecipes] = useState<Recipe[]>(SAMPLE_RECIPES);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [mealPlans, setMealPlans] = useState<MealPlan[]>([]);
  const [shoppingItems, setShoppingItems] = useState<ShoppingListItem[]>([]);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(false);

  useEffect(() => {
    fetchRecipes().then(setRecipes);
  }, []);

  useEffect(() => {
    if (!user || !isFirebaseConfigured || !db) {
      setFavoriteIds([]);
      setMealPlans([]);
      setShoppingItems([]);
      return;
    }

    setIsLoadingData(true);

    const unsubFavs = onSnapshot(
      collection(db, 'users', user.uid, 'favorites'),
      (snap) => {
        setFavoriteIds(snap.docs.map((d) => d.id));
        setIsLoadingData(false);
      }
    );

    const unsubPlans = onSnapshot(
      collection(db, 'users', user.uid, 'mealPlans'),
      (snap) => {
        setMealPlans(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<MealPlan, 'id'>),
          }))
        );
      }
    );

    const unsubShopping = onSnapshot(
      collection(db, 'users', user.uid, 'shoppingLists'),
      (snap) => {
        setShoppingItems(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ShoppingListItem, 'id'>),
          }))
        );
      }
    );

    return () => {
      unsubFavs();
      unsubPlans();
      unsubShopping();
    };
  }, [user]);

  const rankedRecipes = useMemo(
    () => rankRecipesByPantry(recipes, pantryItems),
    [recipes, pantryItems]
  );

  const toggleFavorite = async (recipeId: string) => {
    const exists = favoriteIds.includes(recipeId);
    if (user && isFirebaseConfigured && db) {
      const ref = doc(db, 'users', user.uid, 'favorites', recipeId);
      if (exists) {
        await deleteDoc(ref);
      } else {
        await setDoc(ref, { recipeId, addedAt: new Date().toISOString() });
      }
    } else {
      setFavoriteIds((prev) =>
        exists ? prev.filter((id) => id !== recipeId) : [...prev, recipeId]
      );
    }
  };

  const assignMealPlan = async (
    dayOfWeek: DayOfWeek,
    mealType: MealType,
    recipeId: string,
    recipeName: string
  ) => {
    const id = `${dayOfWeek}_${mealType}`;
    const payload: Omit<MealPlan, 'id'> = {
      dayOfWeek,
      mealType,
      recipeId,
      recipeName,
    };

    if (user && isFirebaseConfigured && db) {
      await setDoc(doc(db, 'users', user.uid, 'mealPlans', id), payload);
      // Trigger a real remote push notification in the background
      sendRemoteTestNotification(
        user.uid,
        'Meal Planned in Cooksy',
        `${recipeName} is scheduled for ${dayOfWeek} (${mealType}).`
      ).catch(() => {});
    } else {
      setMealPlans((prev) => [...prev.filter((p) => p.id !== id), { id, ...payload }]);
    }
  };

  const removeMealPlan = async (dayOfWeek: DayOfWeek, mealType: MealType) => {
    const id = `${dayOfWeek}_${mealType}`;
    if (user && isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'users', user.uid, 'mealPlans', id));
    } else {
      setMealPlans((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const generateShoppingListFromPlanner = async (): Promise<number> => {
    const plannedRecipes = mealPlans
      .map((plan) => recipes.find((r) => r.id === plan.recipeId))
      .filter((r): r is Recipe => Boolean(r));

    const generated = generateShoppingItems(plannedRecipes, pantryItems);
    const now = new Date().toISOString();

    if (user && isFirebaseConfigured && db) {
      const batch = writeBatch(db);
      // Remove previous auto-generated items while preserving manual items
      for (const existing of shoppingItems) {
        if (!existing.isManual) {
          batch.delete(doc(db, 'users', user.uid, 'shoppingLists', existing.id));
        }
      }
      for (const item of generated) {
        const newRef = doc(collection(db, 'users', user.uid, 'shoppingLists'));
        batch.set(newRef, {
          name: item.name,
          quantity: item.quantity,
          unit: item.unit,
          isChecked: false,
          isManual: false,
          updatedAt: now,
        });
      }
      await batch.commit();
    } else {
      const manual = shoppingItems.filter((i) => i.isManual);
      const autoItems: ShoppingListItem[] = generated.map((g, idx) => ({
        id: `auto_${Date.now()}_${idx}`,
        name: g.name,
        quantity: g.quantity,
        unit: g.unit,
        isChecked: false,
        isManual: false,
        updatedAt: now,
      }));
      setShoppingItems([...autoItems, ...manual]);
    }

    return generated.length;
  };

  const addManualShoppingItem = async (
    name: string,
    quantity: number,
    unit: MeasurementUnit
  ) => {
    const payload: Omit<ShoppingListItem, 'id'> = {
      name: name.trim(),
      quantity,
      unit,
      isChecked: false,
      isManual: true,
      updatedAt: new Date().toISOString(),
    };

    if (user && isFirebaseConfigured && db) {
      await addDoc(collection(db, 'users', user.uid, 'shoppingLists'), payload);
    } else {
      setShoppingItems((prev) => [{ id: Date.now().toString(), ...payload }, ...prev]);
    }
  };

  const toggleShoppingItem = async (id: string) => {
    const target = shoppingItems.find((i) => i.id === id);
    if (!target) return;
    const nextChecked = !target.isChecked;

    if (user && isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'users', user.uid, 'shoppingLists', id), {
        isChecked: nextChecked,
        updatedAt: new Date().toISOString(),
      });
    } else {
      setShoppingItems((prev) =>
        prev.map((i) => (i.id === id ? { ...i, isChecked: nextChecked } : i))
      );
    }
  };

  const deleteShoppingItem = async (id: string) => {
    if (user && isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'users', user.uid, 'shoppingLists', id));
    } else {
      setShoppingItems((prev) => prev.filter((i) => i.id !== id));
    }
  };

  return (
    <AppContext.Provider
      value={{
        recipes,
        rankedRecipes,
        favoriteIds,
        mealPlans,
        shoppingItems,
        isLoadingData,
        toggleFavorite,
        assignMealPlan,
        removeMealPlan,
        generateShoppingListFromPlanner,
        addManualShoppingItem,
        toggleShoppingItem,
        deleteShoppingItem,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
