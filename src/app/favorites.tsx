import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RecipeCard } from '@/components/RecipeCard';
import { CooksyColors, CooksySpacing } from '@/constants/cooksyTheme';
import { useAppData } from '@/hooks/useAppData';

export default function FavoritesScreen() {
  const router = useRouter();
  const { rankedRecipes, favoriteIds, toggleFavorite } = useAppData();

  const favoriteRecipes = rankedRecipes.filter((item) =>
    favoriteIds.includes(item.recipe.id)
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <Pressable onPress={() => router.back()} hitSlop={8}>
            <Ionicons name="arrow-back" size={24} color={CooksyColors.text} />
          </Pressable>
          <Text style={styles.title}>Favorite Recipes</Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
          {favoriteRecipes.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="heart-outline" size={40} color={CooksyColors.textMuted} />
              <Text style={styles.emptyText}>
                No favorite recipes saved yet. Tap the heart icon on any recipe to save it.
              </Text>
            </View>
          ) : (
            favoriteRecipes.map(({ recipe, matchPercentage, missingIngredients }) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                matchPercentage={matchPercentage}
                missingCount={missingIngredients.length}
                isFavorite
                onToggleFavorite={() => toggleFavorite(recipe.id)}
                onPress={() => router.push(`/recipe/${recipe.id}`)}
              />
            ))
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: CooksyColors.background },
  container: { flex: 1, padding: CooksySpacing.md },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: CooksySpacing.md,
    marginBottom: CooksySpacing.md,
  },
  title: { fontSize: 22, fontWeight: '800', color: CooksyColors.text },
  list: { paddingBottom: CooksySpacing.xl },
  emptyBox: { alignItems: 'center', paddingVertical: 48, gap: 10 },
  emptyText: { textAlign: 'center', color: CooksyColors.textMuted, fontSize: 14 },
});
