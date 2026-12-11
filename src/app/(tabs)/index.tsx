import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RecipeCard } from '@/components/RecipeCard';
import { SearchBar } from '@/components/SearchBar';
import { CooksyColors, CooksyRadius, CooksySpacing } from '@/constants/cooksyTheme';
import { useAppData } from '@/hooks/useAppData';
import { useAuth } from '@/hooks/useAuth';
import { usePantry } from '@/hooks/usePantry';

export default function HomeScreen() {
  const router = useRouter();
  const { userProfile } = useAuth();
  const { pantryItems } = usePantry();
  const { rankedRecipes, favoriteIds, toggleFavorite } = useAppData();
  const [searchQuery, setSearchQuery] = useState('');

  const firstName = userProfile?.displayName?.split(' ')[0] || 'Chef';

  const filtered = rankedRecipes.filter((item) =>
    item.recipe.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const recommended = filtered.slice(0, 4);
  const popular = filtered.filter((item) => item.recipe.isPopular);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>Cooksy</Text>
            <Text style={styles.welcome}>Hello, {firstName}</Text>
            <Text style={styles.subtitle}>Your ingredients. Your recipes. Your way.</Text>
          </View>

          <View style={styles.headerActions}>
            <Pressable style={styles.iconCircle} onPress={() => router.push('/favorites')}>
              <Ionicons name="heart-outline" size={22} color={CooksyColors.primary} />
            </Pressable>
            <Pressable style={styles.iconCircle} onPress={() => router.push('/profile')}>
              <Ionicons name="person-outline" size={22} color={CooksyColors.text} />
            </Pressable>
          </View>
        </View>

        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search recipes by name..."
        />

        <View style={styles.quickGrid}>
          <Pressable
            style={[styles.quickCard, { backgroundColor: CooksyColors.primaryLight }]}
            onPress={() => router.push('/(tabs)/ingredients')}
          >
            <Ionicons name="nutrition" size={22} color={CooksyColors.primary} />
            <Text style={styles.quickTitle}>My Pantry</Text>
            <Text style={styles.quickSub}>{pantryItems.length} item(s) saved</Text>
          </Pressable>

          <Pressable
            style={[styles.quickCard, { backgroundColor: CooksyColors.secondaryLight }]}
            onPress={() => router.push('/(tabs)/recipes')}
          >
            <Ionicons name="sparkles" size={22} color={CooksyColors.secondary} />
            <Text style={styles.quickTitle}>Match Recipes</Text>
            <Text style={styles.quickSub}>Sorted by match %</Text>
          </Pressable>

          <Pressable
            style={[styles.quickCard, { backgroundColor: CooksyColors.surfaceMuted }]}
            onPress={() => router.push('/(tabs)/planner')}
          >
            <Ionicons name="calendar" size={22} color={CooksyColors.text} />
            <Text style={styles.quickTitle}>Meal Plan</Text>
            <Text style={styles.quickSub}>Weekly schedule</Text>
          </Pressable>

          <Pressable
            style={[styles.quickCard, { backgroundColor: CooksyColors.surfaceMuted }]}
            onPress={() => router.push('/(tabs)/shopping')}
          >
            <Ionicons name="cart" size={22} color={CooksyColors.text} />
            <Text style={styles.quickTitle}>Shopping</Text>
            <Text style={styles.quickSub}>Missing items</Text>
          </Pressable>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Best Pantry Matches</Text>
          <Pressable onPress={() => router.push('/(tabs)/recipes')}>
            <Text style={styles.seeAll}>See all</Text>
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalList}>
          {recommended.map(({ recipe, matchPercentage, missingIngredients }) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              matchPercentage={matchPercentage}
              missingCount={missingIngredients.length}
              isFavorite={favoriteIds.includes(recipe.id)}
              onToggleFavorite={() => toggleFavorite(recipe.id)}
              compact
              onPress={() => router.push(`/recipe/${recipe.id}`)}
            />
          ))}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Popular Recipes</Text>
        </View>

        {popular.length === 0 ? (
          <Text style={styles.emptyText}>No popular recipes match your search.</Text>
        ) : (
          popular.map(({ recipe, matchPercentage, missingIngredients }) => (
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: CooksyColors.background },
  content: { padding: CooksySpacing.md, paddingBottom: CooksySpacing.xl },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: CooksySpacing.md,
  },
  brand: {
    fontSize: 13,
    fontWeight: '800',
    color: CooksyColors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  welcome: { fontSize: 26, fontWeight: '800', color: CooksyColors.text, marginTop: 2 },
  subtitle: { fontSize: 13, color: CooksyColors.textMuted, marginTop: 2 },
  headerActions: { flexDirection: 'row', gap: CooksySpacing.sm },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: CooksyRadius.pill,
    backgroundColor: CooksyColors.surface,
    borderWidth: 1,
    borderColor: CooksyColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CooksySpacing.sm,
    marginTop: CooksySpacing.md,
    marginBottom: CooksySpacing.lg,
  },
  quickCard: {
    width: '48.5%',
    borderRadius: CooksyRadius.md,
    padding: CooksySpacing.md,
    gap: 4,
  },
  quickTitle: { fontSize: 15, fontWeight: '700', color: CooksyColors.text, marginTop: 4 },
  quickSub: { fontSize: 12, color: CooksyColors.textMuted },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: CooksySpacing.sm,
  },
  sectionTitle: { fontSize: 19, fontWeight: '700', color: CooksyColors.text },
  seeAll: { fontSize: 14, fontWeight: '600', color: CooksyColors.primary },
  horizontalList: { marginBottom: CooksySpacing.lg },
  emptyText: {
    color: CooksyColors.textMuted,
    fontSize: 14,
    textAlign: 'center',
    marginTop: CooksySpacing.md,
  },
});
