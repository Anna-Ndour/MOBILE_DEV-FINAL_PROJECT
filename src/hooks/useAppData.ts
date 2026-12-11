import { useContext } from 'react';

import { AppContext } from '@/context/AppContext';

/**
 * Custom hook to access recipes, matching rankings, favorites, meal plans, and shopping list.
 */
export function useAppData() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppData must be used within an AppProvider');
  }
  return context;
}
