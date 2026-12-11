import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CooksyColors, CooksyRadius, CooksySpacing } from '@/constants/cooksyTheme';
import { PantryItem } from '@/types/Ingredient';

interface IngredientItemProps {
  item: PantryItem;
  onEdit: () => void;
  onDelete: () => void;
  onCapturePhoto?: () => void;
}

export function IngredientItem({
  item,
  onEdit,
  onDelete,
  onCapturePhoto,
}: IngredientItemProps) {
  return (
    <View style={styles.card}>
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={styles.thumbnail} contentFit="cover" />
      ) : (
        <View style={styles.iconBox}>
          <Ionicons name="nutrition-outline" size={22} color={CooksyColors.secondary} />
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.quantity}>
          {item.quantity} {item.unit}
        </Text>
      </View>

      <View style={styles.actions}>
        {onCapturePhoto && (
          <Pressable style={styles.iconButton} onPress={onCapturePhoto} hitSlop={6}>
            <Ionicons name="camera-outline" size={20} color={CooksyColors.secondary} />
          </Pressable>
        )}
        <Pressable style={styles.iconButton} onPress={onEdit} hitSlop={6}>
          <Ionicons name="create-outline" size={20} color={CooksyColors.primary} />
        </Pressable>
        <Pressable style={styles.iconButton} onPress={onDelete} hitSlop={6}>
          <Ionicons name="trash-outline" size={20} color={CooksyColors.danger} />
        </Pressable>
      </View>
    </View>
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
  thumbnail: {
    width: 46,
    height: 46,
    borderRadius: CooksyRadius.sm,
    backgroundColor: CooksyColors.surfaceMuted,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: CooksyRadius.sm,
    backgroundColor: CooksyColors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: CooksyColors.text,
  },
  quantity: {
    fontSize: 13,
    color: CooksyColors.textMuted,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: CooksySpacing.sm,
  },
  iconButton: {
    padding: 6,
    borderRadius: CooksyRadius.sm,
    backgroundColor: CooksyColors.background,
  },
});
