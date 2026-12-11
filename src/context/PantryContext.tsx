import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import React, { createContext, useEffect, useState } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { db, isFirebaseConfigured } from '@/services/firebase';
import { MeasurementUnit, PantryItem } from '@/types/Ingredient';

interface PantryContextValue {
  pantryItems: PantryItem[];
  isLoading: boolean;
  error: string | null;
  addPantryItem: (
    name: string,
    quantity: number,
    unit: MeasurementUnit,
    imageUrl?: string
  ) => Promise<void>;
  updatePantryItem: (
    id: string,
    updates: Partial<Pick<PantryItem, 'name' | 'quantity' | 'unit' | 'imageUrl'>>
  ) => Promise<void>;
  deletePantryItem: (id: string) => Promise<void>;
}

export const PantryContext = createContext<PantryContextValue | undefined>(undefined);

export function PantryProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !isFirebaseConfigured || !db) {
      setPantryItems([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const pantryRef = collection(db, 'users', user.uid, 'pantryItems');
    const q = query(pantryRef, orderBy('updatedAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: PantryItem[] = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...(docSnap.data() as Omit<PantryItem, 'id'>),
        }));
        setPantryItems(items);
        setError(null);
        setIsLoading(false);
      },
      () => {
        setError('Unable to load pantry items from Firestore.');
        setIsLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  const addPantryItem = async (
    name: string,
    quantity: number,
    unit: MeasurementUnit,
    imageUrl?: string
  ) => {
    const updatedAt = new Date().toISOString();
    const payload: Omit<PantryItem, 'id'> = {
      name: name.trim(),
      quantity,
      unit,
      updatedAt,
      ...(imageUrl ? { imageUrl } : {}),
    };

    if (user && isFirebaseConfigured && db) {
      await addDoc(collection(db, 'users', user.uid, 'pantryItems'), payload);
    } else {
      setPantryItems((prev) => [{ id: Date.now().toString(), ...payload }, ...prev]);
    }
  };

  const updatePantryItem = async (
    id: string,
    updates: Partial<Pick<PantryItem, 'name' | 'quantity' | 'unit' | 'imageUrl'>>
  ) => {
    const updatedAt = new Date().toISOString();
    if (user && isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'users', user.uid, 'pantryItems', id), {
        ...updates,
        updatedAt,
      });
    } else {
      setPantryItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updates, updatedAt } : item))
      );
    }
  };

  const deletePantryItem = async (id: string) => {
    if (user && isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'users', user.uid, 'pantryItems', id));
    } else {
      setPantryItems((prev) => prev.filter((item) => item.id !== id));
    }
  };

  return (
    <PantryContext.Provider
      value={{
        pantryItems,
        isLoading,
        error,
        addPantryItem,
        updatePantryItem,
        deletePantryItem,
      }}
    >
      {children}
    </PantryContext.Provider>
  );
}
