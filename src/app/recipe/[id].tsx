import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CooksyColors, CooksyRadius, CooksySpacing } from '@/constants/cooksyTheme';
import { useAppData } from '@/hooks/useAppData';
import { usePantry } from '@/hooks/usePantry';
import { matchRecipeWithPantry } from '@/services/matchingService';
import { DAYS_OF_WEEK, DayOfWeek, MealType } from '@/types/MealPlan';

const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner'];

export default function RecipeDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { pantryItems } = usePantry();
  const { recipes, favoriteIds, toggleFavorite, assignMealPlan } = useAppData();

  const [plannerModalVisible, setPlannerModalVisible] = useState(false);
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('Monday');
  const [selectedMeal, setSelectedMeal] = useState<MealType>('dinner');

  const recipe = recipes.find((r) => r.id === id);

  if (!recipe) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.notFoundTitle}>Recipe not found</Text>
        <Pressable style={styles.backPill} onPress={() => router.back()}>
          <Text style={styles.backPillText}>Go Back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const isFavorite = favoriteIds.includes(recipe.id);
  const match = matchRecipeWithPantry(recipe, pantryItems);

  const handleAssignToPlanner = async () => {
    await assignMealPlan(selectedDay, selectedMeal, recipe.id, recipe.name);
    setPlannerModalVisible(false);
    Alert.alert('Added to Meal Plan', `${recipe.name} scheduled for ${selectedDay} (${selectedMeal}).`);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.imageContainer}>
          <Image source={{ uri: recipe.imageUrl }} style={styles.image} contentFit="cover" />
          <Pressable style={styles.topBackBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={CooksyColors.text} />
          </Pressable>
          <Pressable style={styles.topFavBtn} onPress={() => toggleFavorite(recipe.id)}>
            <Ionicons
              name={isFavorite ? 'heart' : 'heart-outline'}
              size={22}
              color={isFavorite ? CooksyColors.primary : CooksyColors.text}
            />
          </Pressable>
        </View>

        <View style={styles.body}>
          <View style={styles.topMetaRow}>
            <Text style={styles.category}>{recipe.category}</Text>
            <View style={styles.matchPill}>
              <Text style={styles.matchPillText}>{match.matchPercentage}% pantry match</Text>
            </View>
          </View>

          <Text style={styles.title}>{recipe.name}</Text>
          <Text style={styles.description}>{recipe.description}</Text>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Ionicons name="cut-outline" size={18} color={CooksyColors.primary} />
              <Text style={styles.statText}>Prep: {recipe.prepTime} min</Text>
            </View>
            <View style={styles.statBox}>
              <Ionicons name="flame-outline" size={18} color={CooksyColors.secondary} />
              <Text style={styles.statText}>Cook: {recipe.cookTime} min</Text>
            </View>
          </View>

          <Pressable style={styles.planBtn} onPress={() => setPlannerModalVisible(true)}>
            <Ionicons name="calendar-outline" size={18} color={CooksyColors.surface} />
            <Text style={styles.planBtnText}>Add to Weekly Meal Planner</Text>
          </Pressable>

          <Text style={styles.sectionTitle}>
            Available Ingredients ({match.availableIngredients.length})
          </Text>
          {match.availableIngredients.length === 0 ? (
            <Text style={styles.mutedLine}>None of the required ingredients are in your pantry yet.</Text>
          ) : (
            match.availableIngredients.map((ing) => (
              <View key={ing.name} style={styles.ingredientRow}>
                <Ionicons name="checkmark-circle" size={18} color={CooksyColors.secondary} />
                <Text style={styles.ingredientText}>
                  {ing.quantity} {ing.unit} {ing.name}
                </Text>
              </View>
            ))
          )}

          <Text style={styles.sectionTitle}>
            Missing / Insufficient Ingredients ({match.missingIngredients.length})
          </Text>
          {match.missingIngredients.length === 0 ? (
            <Text style={styles.readyLine}>You have everything needed to cook this recipe!</Text>
          ) : (
            match.missingIngredients.map((ing) => (
              <View key={ing.name} style={styles.ingredientRow}>
                <Ionicons name="close-circle" size={18} color={CooksyColors.danger} />
                <Text style={styles.ingredientText}>
                  {ing.name}: need {ing.missingQuantity} {ing.unit} more
                  {ing.availableQuantity > 0
                    ? ` (have ${ing.availableQuantity} ${ing.unit})`
                    : ''}
                </Text>
              </View>
            ))
          )}

          <Text style={styles.sectionTitle}>Instructions</Text>
          {recipe.instructions.map((step, index) => (
            <View key={index} style={styles.stepCard}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <Modal visible={plannerModalVisible} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Schedule Meal</Text>

            <Text style={styles.modalLabel}>Day of Week</Text>
            <View style={styles.chipWrap}>
              {DAYS_OF_WEEK.map((day) => (
                <Pressable
                  key={day}
                  style={[styles.chip, selectedDay === day && styles.chipActive]}
                  onPress={() => setSelectedDay(day)}
                >
                  <Text style={[styles.chipText, selectedDay === day && styles.chipTextActive]}>
                    {day.slice(0, 3)}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.modalLabel}>Meal</Text>
            <View style={styles.chipWrap}>
              {MEAL_TYPES.map((meal) => (
                <Pressable
                  key={meal}
                  style={[styles.chip, selectedMeal === meal && styles.chipActive]}
                  onPress={() => setSelectedMeal(meal)}
                >
                  <Text style={[styles.chipText, selectedMeal === meal && styles.chipTextActive]}>
                    {meal.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.modalActions}>
              <Pressable
                style={[styles.modalBtn, styles.cancelBtn]}
                onPress={() => setPlannerModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable style={[styles.modalBtn, styles.saveBtn]} onPress={handleAssignToPlanner}>
                <Text style={styles.saveBtnText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: CooksyColors.background },
  content: { paddingBottom: CooksySpacing.xl },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: CooksyColors.background,
    gap: 12,
  },
  notFoundTitle: { fontSize: 18, fontWeight: '700', color: CooksyColors.text },
  backPill: {
    backgroundColor: CooksyColors.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: CooksyRadius.pill,
  },
  backPillText: { color: CooksyColors.surface, fontWeight: '700' },
  imageContainer: { height: 240, backgroundColor: CooksyColors.surfaceMuted },
  image: { width: '100%', height: '100%' },
  topBackBtn: {
    position: 'absolute',
    top: 14,
    left: 14,
    width: 40,
    height: 40,
    borderRadius: CooksyRadius.pill,
    backgroundColor: 'rgba(255,253,248,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topFavBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 40,
    height: 40,
    borderRadius: CooksyRadius.pill,
    backgroundColor: 'rgba(255,253,248,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { padding: CooksySpacing.md },
  topMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  category: {
    fontSize: 12,
    fontWeight: '800',
    color: CooksyColors.primary,
    textTransform: 'uppercase',
  },
  matchPill: {
    backgroundColor: CooksyColors.secondaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: CooksyRadius.pill,
  },
  matchPillText: { fontSize: 12, fontWeight: '700', color: CooksyColors.secondary },
  title: { fontSize: 26, fontWeight: '800', color: CooksyColors.text, marginTop: 4 },
  description: {
    fontSize: 15,
    color: CooksyColors.textMuted,
    marginTop: 8,
    lineHeight: 22,
  },
  statsRow: { flexDirection: 'row', gap: 12, marginTop: CooksySpacing.md },
  statBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: CooksyColors.surface,
    borderWidth: 1,
    borderColor: CooksyColors.border,
    borderRadius: CooksyRadius.md,
    padding: 12,
  },
  statText: { fontSize: 14, fontWeight: '600', color: CooksyColors.text },
  planBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: CooksyColors.secondary,
    borderRadius: CooksyRadius.md,
    paddingVertical: 14,
    marginTop: CooksySpacing.md,
  },
  planBtnText: { color: CooksyColors.surface, fontSize: 15, fontWeight: '700' },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: CooksyColors.text,
    marginTop: CooksySpacing.lg,
    marginBottom: CooksySpacing.sm,
  },
  mutedLine: { fontSize: 14, color: CooksyColors.textMuted },
  readyLine: { fontSize: 14, fontWeight: '600', color: CooksyColors.secondary },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  ingredientText: { flex: 1, fontSize: 15, color: CooksyColors.text },
  stepCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: CooksyColors.surface,
    borderWidth: 1,
    borderColor: CooksyColors.border,
    borderRadius: CooksyRadius.md,
    padding: CooksySpacing.md,
    marginBottom: CooksySpacing.sm,
  },
  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: CooksyRadius.pill,
    backgroundColor: CooksyColors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: { fontSize: 13, fontWeight: '800', color: CooksyColors.primary },
  stepText: { flex: 1, fontSize: 14, color: CooksyColors.text, lineHeight: 20 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: CooksySpacing.lg,
  },
  modalCard: {
    backgroundColor: CooksyColors.surface,
    borderRadius: CooksyRadius.lg,
    padding: CooksySpacing.lg,
  },
  modalTitle: { fontSize: 20, fontWeight: '700', color: CooksyColors.text, marginBottom: 12 },
  modalLabel: { fontSize: 13, fontWeight: '700', color: CooksyColors.textMuted, marginBottom: 8 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: CooksyRadius.pill,
    borderWidth: 1,
    borderColor: CooksyColors.border,
  },
  chipActive: { backgroundColor: CooksyColors.primary, borderColor: CooksyColors.primary },
  chipText: { fontSize: 12, fontWeight: '700', color: CooksyColors.text },
  chipTextActive: { color: CooksyColors.surface },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 6 },
  modalBtn: { flex: 1, paddingVertical: 12, borderRadius: CooksyRadius.md, alignItems: 'center' },
  cancelBtn: { backgroundColor: CooksyColors.surfaceMuted },
  cancelBtnText: { color: CooksyColors.text, fontWeight: '600' },
  saveBtn: { backgroundColor: CooksyColors.primary },
  saveBtnText: { color: CooksyColors.surface, fontWeight: '700' },
});
