import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CooksyColors, CooksyRadius, CooksySpacing } from '@/constants/cooksyTheme';
import { useAppData } from '@/hooks/useAppData';
import { DAYS_OF_WEEK, DayOfWeek, MealType } from '@/types/MealPlan';

const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner'];

export default function MealPlannerScreen() {
  const router = useRouter();
  const {
    recipes,
    mealPlans,
    assignMealPlan,
    removeMealPlan,
    generateShoppingListFromPlanner,
  } = useAppData();

  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('Monday');
  const [pickerMealType, setPickerMealType] = useState<MealType | null>(null);

  const handleAssign = async (recipeId: string, recipeName: string) => {
    if (!pickerMealType) return;
    await assignMealPlan(selectedDay, pickerMealType, recipeId, recipeName);
    setPickerMealType(null);
  };

  const handleGenerateList = async () => {
    if (mealPlans.length === 0) {
      Alert.alert('No Meals Planned', 'Assign at least one recipe to your weekly planner first.');
      return;
    }
    const count = await generateShoppingListFromPlanner();
    Alert.alert(
      'Shopping List Updated',
      count === 0
        ? 'Your pantry already covers all planned recipes!'
        : `Generated ${count} missing item(s) in your shopping list.`,
      [{ text: 'View List', onPress: () => router.push('/(tabs)/shopping') }, { text: 'OK' }]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Weekly Meal Planner</Text>
            <Text style={styles.subtitle}>{mealPlans.length} meal(s) scheduled</Text>
          </View>
          <Pressable style={styles.generateBtn} onPress={handleGenerateList}>
            <Ionicons name="cart-outline" size={18} color={CooksyColors.surface} />
            <Text style={styles.generateBtnText}>Sync List</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.dayStrip}
          contentContainerStyle={styles.dayStripContent}
        >
          {DAYS_OF_WEEK.map((day) => (
            <Pressable
              key={day}
              style={[styles.dayChip, selectedDay === day && styles.dayChipActive]}
              onPress={() => setSelectedDay(day)}
            >
              <Text style={[styles.dayText, selectedDay === day && styles.dayTextActive]}>
                {day.slice(0, 3)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <ScrollView contentContainerStyle={styles.slotsList}>
          {MEAL_TYPES.map((mealType) => {
            const assigned = mealPlans.find(
              (p) => p.dayOfWeek === selectedDay && p.mealType === mealType
            );

            return (
              <View key={mealType} style={styles.slotCard}>
                <View style={styles.slotHeader}>
                  <Text style={styles.slotLabel}>{mealType.toUpperCase()}</Text>
                  {assigned && (
                    <Pressable onPress={() => removeMealPlan(selectedDay, mealType)}>
                      <Ionicons name="trash-outline" size={18} color={CooksyColors.danger} />
                    </Pressable>
                  )}
                </View>

                {assigned ? (
                  <View style={styles.assignedRow}>
                    <Text style={styles.assignedName}>{assigned.recipeName}</Text>
                    <Pressable onPress={() => setPickerMealType(mealType)}>
                      <Text style={styles.changeLink}>Replace</Text>
                    </Pressable>
                  </View>
                ) : (
                  <Pressable
                    style={styles.emptySlotBtn}
                    onPress={() => setPickerMealType(mealType)}
                  >
                    <Ionicons name="add-circle-outline" size={20} color={CooksyColors.primary} />
                    <Text style={styles.emptySlotText}>Assign a recipe</Text>
                  </Pressable>
                )}
              </View>
            );
          })}
        </ScrollView>
      </View>

      <Modal visible={pickerMealType !== null} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              Choose {pickerMealType} for {selectedDay}
            </Text>
            <ScrollView style={styles.modalList}>
              {recipes.map((recipe) => (
                <Pressable
                  key={recipe.id}
                  style={styles.recipeOption}
                  onPress={() => handleAssign(recipe.id, recipe.name)}
                >
                  <Text style={styles.recipeOptionTitle}>{recipe.name}</Text>
                  <Text style={styles.recipeOptionMeta}>{recipe.category}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <Pressable style={styles.closeBtn} onPress={() => setPickerMealType(null)}>
              <Text style={styles.closeBtnText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: CooksyColors.background },
  container: { flex: 1, padding: CooksySpacing.md },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { fontSize: 24, fontWeight: '800', color: CooksyColors.text },
  subtitle: { fontSize: 13, color: CooksyColors.textMuted, marginTop: 2 },
  generateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: CooksyColors.secondary,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: CooksyRadius.md,
  },
  generateBtnText: { color: CooksyColors.surface, fontWeight: '700', fontSize: 13 },
  dayStrip: { flexGrow: 0, marginVertical: CooksySpacing.md },
  dayStripContent: { gap: 8 },
  dayChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: CooksyRadius.md,
    backgroundColor: CooksyColors.surface,
    borderWidth: 1,
    borderColor: CooksyColors.border,
  },
  dayChipActive: {
    backgroundColor: CooksyColors.primary,
    borderColor: CooksyColors.primary,
  },
  dayText: { fontSize: 14, fontWeight: '700', color: CooksyColors.text },
  dayTextActive: { color: CooksyColors.surface },
  slotsList: { gap: CooksySpacing.md, paddingBottom: CooksySpacing.xl },
  slotCard: {
    backgroundColor: CooksyColors.surface,
    borderRadius: CooksyRadius.lg,
    borderWidth: 1,
    borderColor: CooksyColors.border,
    padding: CooksySpacing.md,
  },
  slotHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  slotLabel: { fontSize: 12, fontWeight: '800', color: CooksyColors.secondary, letterSpacing: 0.8 },
  assignedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  assignedName: { fontSize: 16, fontWeight: '700', color: CooksyColors.text, flex: 1 },
  changeLink: { fontSize: 14, fontWeight: '700', color: CooksyColors.primary },
  emptySlotBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  emptySlotText: { fontSize: 14, fontWeight: '600', color: CooksyColors.primary },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: CooksyColors.surface,
    borderTopLeftRadius: CooksyRadius.lg,
    borderTopRightRadius: CooksyRadius.lg,
    padding: CooksySpacing.lg,
    maxHeight: '70%',
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: CooksyColors.text, marginBottom: 12 },
  modalList: { marginBottom: 12 },
  recipeOption: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: CooksyColors.border,
  },
  recipeOptionTitle: { fontSize: 15, fontWeight: '600', color: CooksyColors.text },
  recipeOptionMeta: { fontSize: 12, color: CooksyColors.textMuted, marginTop: 2 },
  closeBtn: {
    backgroundColor: CooksyColors.surfaceMuted,
    paddingVertical: 12,
    borderRadius: CooksyRadius.md,
    alignItems: 'center',
  },
  closeBtnText: { fontWeight: '700', color: CooksyColors.text },
});
