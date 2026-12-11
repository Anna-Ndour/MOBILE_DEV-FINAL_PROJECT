import { collection, getDocs } from 'firebase/firestore';

import { SAMPLE_RECIPES } from '@/constants/sampleRecipes';
import { db, isFirebaseConfigured } from '@/services/firebase';
import { Recipe } from '@/types/Recipe';

/**
 * Fetches curated recipes from Cloud Firestore.
 * Falls back to SAMPLE_RECIPES if Firestore is not yet populated or offline.
 */
export async function fetchRecipes(): Promise<Recipe[]> {
  if (!isFirebaseConfigured || !db) {
    return SAMPLE_RECIPES;
  }

  try {
    const snapshot = await getDocs(collection(db, 'recipes'));
    if (snapshot.empty) {
      return SAMPLE_RECIPES;
    }

    return snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...(docSnap.data() as Omit<Recipe, 'id'>),
    }));
  } catch {
    return SAMPLE_RECIPES;
  }
}
