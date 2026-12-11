import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ShoppingItem } from '@/components/ShoppingItem';
import { CooksyColors, CooksyRadius, CooksySpacing } from '@/constants/cooksyTheme';
import { useAppData } from '@/hooks/useAppData';

export default function ShoppingListScreen() {
  const {
    shoppingItems,
    mealPlans,
    generateShoppingListFromPlanner,
    addManualShoppingItem,
    toggleShoppingItem,
    deleteShoppingItem,
  } = useAppData();

  const [newName, setNewName] = useState('');
  const [newQty, setNewQty] = useState('1');

  const handleAddManual = async () => {
    const qty = Number(newQty);
    if (!newName.trim() || Number.isNaN(qty) || qty <= 0) {
      Alert.alert('Invalid Item', 'Enter an item name and a positive quantity.');
      return;
    }

    await addManualShoppingItem(newName, qty, 'pcs');
    setNewName('');
    setNewQty('1');
  };

  const handleGenerate = async () => {
    if (mealPlans.length === 0) {
      Alert.alert(
        'No Planned Meals',
        'Assign recipes in your Weekly Meal Planner first to auto-generate missing ingredients.'
      );
      return;
    }
    const count = await generateShoppingListFromPlanner();
    Alert.alert(
      'Shopping List Generated',
      count === 0
        ? 'Your pantry already has all required ingredients!'
        : `Added ${count} missing item(s) from your meal plan.`
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Shopping List</Text>
            <Text style={styles.subtitle}>{shoppingItems.length} item(s)</Text>
          </View>
          <Pressable style={styles.generateBtn} onPress={handleGenerate}>
            <Ionicons name="sparkles-outline" size={16} color={CooksyColors.surface} />
            <Text style={styles.generateBtnText}>From Planner</Text>
          </Pressable>
        </View>

        <View style={styles.addRow}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="Add manual item (e.g., Milk)"
            placeholderTextColor={CooksyColors.textMuted}
            value={newName}
            onChangeText={setNewName}
          />
          <TextInput
            style={[styles.input, { width: 64, textAlign: 'center' }]}
            placeholder="Qty"
            placeholderTextColor={CooksyColors.textMuted}
            keyboardType="numeric"
            value={newQty}
            onChangeText={setNewQty}
          />
          <Pressable style={styles.addBtn} onPress={handleAddManual}>
            <Ionicons name="add" size={22} color={CooksyColors.surface} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          {shoppingItems.length === 0 ? (
            <Text style={styles.emptyText}>
              Your shopping list is empty. Generate from your Meal Planner or add items manually.
            </Text>
          ) : (
            shoppingItems.map((item) => (
              <ShoppingItem
                key={item.id}
                item={item}
                onToggle={() => toggleShoppingItem(item.id)}
                onDelete={() => deleteShoppingItem(item.id)}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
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
  addRow: { flexDirection: 'row', gap: 8, marginBottom: CooksySpacing.md },
  input: {
    backgroundColor: CooksyColors.surface,
    borderWidth: 1,
    borderColor: CooksyColors.border,
    borderRadius: CooksyRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: CooksyColors.text,
  },
  addBtn: {
    width: 46,
    borderRadius: CooksyRadius.md,
    backgroundColor: CooksyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: { paddingBottom: CooksySpacing.xl },
  emptyText: {
    textAlign: 'center',
    color: CooksyColors.textMuted,
    marginTop: CooksySpacing.xl,
    fontSize: 14,
  },
});
