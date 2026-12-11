import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CooksyColors, CooksyRadius, CooksySpacing } from '@/constants/cooksyTheme';
import { ShoppingListItem } from '@/types/ShoppingList';

interface ShoppingItemProps {
  item: ShoppingListItem;
  onToggle: () => void;
  onDelete: () => void;
}

export function ShoppingItem({ item, onToggle, onDelete }: ShoppingItemProps) {
  return (
    <Pressable style={styles.card} onPress={onToggle}>
      <Ionicons
        name={item.isChecked ? 'checkbox' : 'square-outline'}
        size={24}
        color={item.isChecked ? CooksyColors.secondary : CooksyColors.textMuted}
      />

      <View style={styles.info}>
        <Text style={[styles.name, item.isChecked && styles.checkedText]}>
          {item.name}
        </Text>
        <Text style={styles.meta}>
          {item.quantity} {item.unit} {item.isManual ? '• Manual' : '• Auto'}
        </Text>
      </View>

      <Pressable
        onPress={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        hitSlop={8}
        style={styles.deleteBtn}
      >
        <Ionicons name="close-circle-outline" size={20} color={CooksyColors.danger} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CooksyColors.surface,
    borderWidth: 1,
    borderColor: CooksyColors.border,
    borderRadius: CooksyRadius.md,
    padding: CooksySpacing.md,
    marginBottom: CooksySpacing.sm,
    gap: CooksySpacing.md,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: CooksyColors.text,
  },
  checkedText: {
    textDecorationLine: 'line-through',
    color: CooksyColors.textMuted,
  },
  meta: {
    fontSize: 12,
    color: CooksyColors.textMuted,
    marginTop: 2,
  },
  deleteBtn: {
    padding: 4,
  },
});
