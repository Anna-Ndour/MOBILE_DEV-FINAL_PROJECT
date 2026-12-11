import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RecipeCard } from '@/components/RecipeCard';
import { SearchBar } from '@/components/SearchBar';
import { CooksyColors, CooksyRadius, CooksySpacing } from '@/constants/cooksyTheme';
import { useAppData } from '@/hooks/useAppData';
import { RecipeCategory } from '@/types/Recipe';

const CATEGORIES: ('All' | RecipeCategory)[] = [
  'All',
  'Breakfast',
  'Lunch',
  'Dinner',
  'Quick & Easy',
  'Healthy',
];

export default function DiscoverRecipesScreen() {
  const router = useRouter();
  const { rankedRecipes, favoriteIds, toggleFavorite } = useAppData();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | RecipeCategory>('All');
  const [maxPrepOnly, setMaxPrepOnly] = useState(false);

  const filteredRecipes = rankedRecipes.filter(({ recipe }) => {
    const matchesSearch = recipe.name
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());
    const matchesCategory =
      selectedCategory === 'All' || recipe.category === selectedCategory;
    const matchesTime = !maxPrepOnly || recipe.prepTime + recipe.cookTime <= 20;
    return matchesSearch && matchesCategory && matchesTime;
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <Text style={styles.title}>Discover Recipes</Text>
        <Text style={styles.subtitle}>
          Ranked by ingredient match percentage from your pantry
        </Text>

        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search recipes..."
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterRow}
          contentContainerStyle={styles.filterContent}
        >
          <Pressable
            style={[styles.chip, maxPrepOnly && styles.chipActive]}
            onPress={() => setMaxPrepOnly((prev) => !prev)}
          >
            <Text style={[styles.chipText, maxPrepOnly && styles.chipTextActive]}>
              Under 20 min
            </Text>
          </Pressable>

          {CATEGORIES.map((category) => (
            <Pressable
              key={category}
              style={[styles.chip, selectedCategory === category && styles.chipActive]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text
                style={[
                  styles.chipText,
                  selectedCategory === category && styles.chipTextActive,
                ]}
              >
                {category}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContent}>
          {filteredRecipes.length === 0 ? (
            <Text style={styles.emptyText}>No recipes match your current filters.</Text>
          ) : (
            filteredRecipes.map(({ recipe, matchPercentage, missingIngredients }) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                matchPercentage={matchPercentage}
                missingCount={missingIngredients.length}
                isFavorite={favoriteIds.includes(recipe.id)}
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
  title: { fontSize: 24, fontWeight: '800', color: CooksyColors.text },
  subtitle: { fontSize: 13, color: CooksyColors.textMuted, marginTop: 2, marginBottom: 12 },
  filterRow: { flexGrow: 0, marginVertical: CooksySpacing.md },
  filterContent: { gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: CooksyRadius.pill,
    backgroundColor: CooksyColors.surface,
    borderWidth: 1,
    borderColor: CooksyColors.border,
  },
  chipActive: {
    backgroundColor: CooksyColors.primary,
    borderColor: CooksyColors.primary,
  },
  chipText: { fontSize: 13, fontWeight: '600', color: CooksyColors.text },
  chipTextActive: { color: CooksyColors.surface },
  listContent: { paddingBottom: CooksySpacing.xl },
  emptyText: {
    textAlign: 'center',
    color: CooksyColors.textMuted,
    marginTop: CooksySpacing.xl,
    fontSize: 14,
  },
});
