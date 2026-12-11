import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CooksyColors, CooksyRadius, CooksySpacing } from '@/constants/cooksyTheme';
import { Recipe } from '@/types/Recipe';

interface RecipeCardProps {
  recipe: Recipe;
  matchPercentage?: number;
  missingCount?: number;
  isFavorite?: boolean;
  onPress: () => void;
  onToggleFavorite?: () => void;
  compact?: boolean;
}

export function RecipeCard({
  recipe,
  matchPercentage,
  missingCount,
  isFavorite = false,
  onPress,
  onToggleFavorite,
  compact = false,
}: RecipeCardProps) {
  const totalTime = recipe.prepTime + recipe.cookTime;

  const badgeColor =
    matchPercentage === undefined
      ? CooksyColors.primary
      : matchPercentage >= 75
        ? CooksyColors.secondary
        : matchPercentage >= 40
          ? CooksyColors.warning
          : CooksyColors.danger;

  return (
    <Pressable
      style={[styles.card, compact && styles.compactCard]}
      onPress={onPress}
    >
      <View style={[styles.imageWrapper, compact && styles.compactImageWrapper]}>
        <Image
          source={{ uri: recipe.imageUrl }}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />

        {matchPercentage !== undefined && (
          <View style={[styles.matchBadge, { backgroundColor: badgeColor }]}>
            <Text style={styles.matchBadgeText}>{matchPercentage}% match</Text>
          </View>
        )}

        {onToggleFavorite && (
          <Pressable
            style={styles.favoriteButton}
            onPress={(e) => {
              e.stopPropagation();
              onToggleFavorite();
            }}
            hitSlop={8}
          >
            <Ionicons
              name={isFavorite ? 'heart' : 'heart-outline'}
              size={20}
              color={isFavorite ? CooksyColors.primary : CooksyColors.text}
            />
          </Pressable>
        )}
      </View>

      <View style={styles.body}>
        <View style={styles.metaRow}>
          <Text style={styles.category}>{recipe.category}</Text>
          <View style={styles.timeRow}>
            <Ionicons name="time-outline" size={14} color={CooksyColors.textMuted} />
            <Text style={styles.timeText}>{totalTime} min</Text>
          </View>
        </View>

        <Text style={styles.title} numberOfLines={1}>
          {recipe.name}
        </Text>

        {!compact && (
          <Text style={styles.description} numberOfLines={2}>
            {recipe.description}
          </Text>
        )}

        {missingCount !== undefined && (
          <Text
            style={[
              styles.missingText,
              missingCount === 0 && styles.readyText,
            ]}
          >
            {missingCount === 0
              ? 'All ingredients ready'
              : `${missingCount} missing ingredient${missingCount > 1 ? 's' : ''}`}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: CooksyColors.surface,
    borderRadius: CooksyRadius.lg,
    borderWidth: 1,
    borderColor: CooksyColors.border,
    overflow: 'hidden',
    marginBottom: CooksySpacing.md,
  },
  compactCard: {
    width: 230,
    marginRight: CooksySpacing.md,
    marginBottom: 0,
  },
  imageWrapper: {
    height: 160,
    backgroundColor: CooksyColors.surfaceMuted,
  },
  compactImageWrapper: {
    height: 130,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  matchBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: CooksyRadius.pill,
  },
  matchBadgeText: {
    color: CooksyColors.surface,
    fontSize: 12,
    fontWeight: '700',
  },
  favoriteButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 34,
    height: 34,
    borderRadius: CooksyRadius.pill,
    backgroundColor: 'rgba(255, 253, 248, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: CooksySpacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  category: {
    fontSize: 12,
    fontWeight: '700',
    color: CooksyColors.primary,
    textTransform: 'uppercase',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeText: {
    fontSize: 12,
    color: CooksyColors.textMuted,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: CooksyColors.text,
  },
  description: {
    fontSize: 13,
    color: CooksyColors.textMuted,
    marginTop: 4,
    lineHeight: 18,
  },
  missingText: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: '600',
    color: CooksyColors.warning,
  },
  readyText: {
    color: CooksyColors.secondary,
  },
});
