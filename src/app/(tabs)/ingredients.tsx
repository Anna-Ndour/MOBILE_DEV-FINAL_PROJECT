import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IngredientCameraModal } from '@/components/IngredientCameraModal';
import { IngredientItem } from '@/components/IngredientItem';
import { SearchBar } from '@/components/SearchBar';
import { CooksyColors, CooksyRadius, CooksySpacing } from '@/constants/cooksyTheme';
import { useAuth } from '@/hooks/useAuth';
import { usePantry } from '@/hooks/usePantry';
import { uploadIngredientPhoto } from '@/services/storageService';
import { MEASUREMENT_UNITS, MeasurementUnit, PantryItem } from '@/types/Ingredient';

export default function IngredientsScreen() {
  const { user } = useAuth();
  const { pantryItems, isLoading, error, addPantryItem, updatePantryItem, deletePantryItem } =
    usePantry();

  const [searchQuery, setSearchQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [cameraTarget, setCameraTarget] = useState<PantryItem | null>(null);
  const [editingItem, setEditingItem] = useState<PantryItem | null>(null);
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState<MeasurementUnit>('pcs');
  const [saving, setSaving] = useState(false);

  const filteredItems = pantryItems.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const openAddModal = () => {
    setEditingItem(null);
    setName('');
    setQuantity('');
    setUnit('pcs');
    setModalVisible(true);
  };

  const openEditModal = (item: PantryItem) => {
    setEditingItem(item);
    setName(item.name);
    setQuantity(String(item.quantity));
    setUnit(item.unit);
    setModalVisible(true);
  };

  const handleSave = async () => {
    const parsedQty = Number(quantity);
    if (!name.trim() || Number.isNaN(parsedQty) || parsedQty <= 0) {
      Alert.alert('Invalid Input', 'Please enter an ingredient name and a positive quantity.');
      return;
    }

    setSaving(true);
    try {
      if (editingItem) {
        await updatePantryItem(editingItem.id, {
          name: name.trim(),
          quantity: parsedQty,
          unit,
        });
      } else {
        await addPantryItem(name, parsedQty, unit);
      }
      setModalVisible(false);
    } catch {
      Alert.alert('Save Failed', 'Could not save ingredient to Firestore.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>My Ingredients</Text>
            <Text style={styles.subtitle}>{pantryItems.length} item(s) in your pantry</Text>
          </View>
          <Pressable style={styles.addButton} onPress={openAddModal}>
            <Ionicons name="add" size={20} color={CooksyColors.surface} />
            <Text style={styles.addButtonText}>Add</Text>
          </Pressable>
        </View>

        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search pantry ingredients..."
        />

        {error && <Text style={styles.errorText}>{error}</Text>}

        {isLoading ? (
          <ActivityIndicator size="large" color={CooksyColors.primary} style={{ marginTop: 32 }} />
        ) : (
          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            {filteredItems.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="basket-outline" size={40} color={CooksyColors.textMuted} />
                <Text style={styles.emptyTitle}>No ingredients found</Text>
                <Text style={styles.emptyText}>
                  Add what you have at home so Cooksy can match recipes for you.
                </Text>
              </View>
            ) : (
              filteredItems.map((item) => (
                <IngredientItem
                  key={item.id}
                  item={item}
                  onEdit={() => openEditModal(item)}
                  onDelete={() => deletePantryItem(item.id)}
                  onCapturePhoto={() => setCameraTarget(item)}
                />
              ))
            )}
          </ScrollView>
        )}
      </View>

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {editingItem ? 'Edit Ingredient' : 'Add Ingredient'}
            </Text>

            <Text style={styles.label}>Ingredient Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Tomatoes, Rice, Eggs"
              placeholderTextColor={CooksyColors.textMuted}
              value={name}
              onChangeText={setName}
            />

            <Text style={styles.label}>Quantity</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., 200"
              placeholderTextColor={CooksyColors.textMuted}
              keyboardType="numeric"
              value={quantity}
              onChangeText={setQuantity}
            />

            <Text style={styles.label}>Unit</Text>
            <View style={styles.unitRow}>
              {MEASUREMENT_UNITS.map((u) => (
                <Pressable
                  key={u}
                  style={[styles.unitChip, unit === u && styles.unitChipActive]}
                  onPress={() => setUnit(u)}
                >
                  <Text style={[styles.unitChipText, unit === u && styles.unitChipTextActive]}>
                    {u}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.modalActions}>
              <Pressable
                style={[styles.modalBtn, styles.cancelBtn]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalBtn, styles.saveBtn]}
                onPress={handleSave}
                disabled={saving}
              >
                <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <IngredientCameraModal
        visible={cameraTarget !== null}
        ingredientName={cameraTarget?.name ?? ''}
        onClose={() => setCameraTarget(null)}
        onConfirmPhoto={async (localUri) => {
          if (!cameraTarget) return;
          try {
            const uploadedUrl = await uploadIngredientPhoto(
              user?.uid ?? 'local',
              cameraTarget.id,
              localUri
            );
            await updatePantryItem(cameraTarget.id, { imageUrl: uploadedUrl });
          } catch {
            Alert.alert('Upload Failed', 'Could not save ingredient photo. Please try again.');
          }
        }}
      />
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
    marginBottom: CooksySpacing.md,
  },
  title: { fontSize: 24, fontWeight: '800', color: CooksyColors.text },
  subtitle: { fontSize: 13, color: CooksyColors.textMuted, marginTop: 2 },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: CooksyColors.primary,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: CooksyRadius.md,
  },
  addButtonText: { color: CooksyColors.surface, fontWeight: '700', fontSize: 14 },
  errorText: { color: CooksyColors.danger, marginTop: 10, fontSize: 13 },
  list: { marginTop: CooksySpacing.md },
  listContent: { paddingBottom: CooksySpacing.xl },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: CooksySpacing.xl,
    gap: 8,
  },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: CooksyColors.text },
  emptyText: { fontSize: 13, color: CooksyColors.textMuted, textAlign: 'center' },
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
  modalTitle: { fontSize: 20, fontWeight: '700', color: CooksyColors.text, marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', color: CooksyColors.text, marginBottom: 6 },
  input: {
    backgroundColor: CooksyColors.background,
    borderWidth: 1,
    borderColor: CooksyColors.border,
    borderRadius: CooksyRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: CooksyColors.text,
    marginBottom: 12,
  },
  unitRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  unitChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: CooksyRadius.pill,
    borderWidth: 1,
    borderColor: CooksyColors.border,
    backgroundColor: CooksyColors.background,
  },
  unitChipActive: {
    backgroundColor: CooksyColors.primary,
    borderColor: CooksyColors.primary,
  },
  unitChipText: { fontSize: 13, color: CooksyColors.text, fontWeight: '600' },
  unitChipTextActive: { color: CooksyColors.surface },
  modalActions: { flexDirection: 'row', gap: 10 },
  modalBtn: { flex: 1, paddingVertical: 12, borderRadius: CooksyRadius.md, alignItems: 'center' },
  cancelBtn: { backgroundColor: CooksyColors.surfaceMuted },
  cancelBtnText: { color: CooksyColors.text, fontWeight: '600' },
  saveBtn: { backgroundColor: CooksyColors.primary },
  saveBtnText: { color: CooksyColors.surface, fontWeight: '700' },
});
