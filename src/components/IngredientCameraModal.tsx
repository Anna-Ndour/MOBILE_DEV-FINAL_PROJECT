import { Ionicons } from '@expo/vector-icons';
import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { CooksyColors, CooksyRadius, CooksySpacing } from '@/constants/cooksyTheme';

interface IngredientCameraModalProps {
  visible: boolean;
  ingredientName: string;
  onClose: () => void;
  onConfirmPhoto: (localUri: string) => Promise<void>;
}

export function IngredientCameraModal({
  visible,
  ingredientName,
  onClose,
  onConfirmPhoto,
}: IngredientCameraModalProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [capturedUri, setCapturedUri] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  const handleClose = () => {
    setCapturedUri(null);
    setUploading(false);
    onClose();
  };

  const handleTakePicture = async () => {
    if (!cameraRef.current) return;
    const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
    if (photo?.uri) {
      setCapturedUri(photo.uri);
    }
  };

  const handleUsePhoto = async () => {
    if (!capturedUri) return;
    setUploading(true);
    try {
      await onConfirmPhoto(capturedUri);
      handleClose();
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={handleClose}>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <Pressable onPress={handleClose} style={styles.topBtn}>
            <Ionicons name="close" size={24} color={CooksyColors.surface} />
          </Pressable>
          <Text style={styles.headerTitle} numberOfLines={1}>
            Photo: {ingredientName}
          </Text>
          <View style={styles.topBtn} />
        </View>

        {!permission ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={CooksyColors.primary} />
          </View>
        ) : !permission.granted ? (
          <View style={styles.centerBox}>
            <Ionicons name="camera-outline" size={52} color={CooksyColors.primary} />
            <Text style={styles.permTitle}>Camera Access Needed</Text>
            <Text style={styles.permText}>
              Cooksy needs camera permission to take photos of your pantry ingredients.
            </Text>

            {permission.canAskAgain ? (
              <Pressable style={styles.primaryBtn} onPress={requestPermission}>
                <Text style={styles.primaryBtnText}>Allow Camera</Text>
              </Pressable>
            ) : (
              <Pressable style={styles.primaryBtn} onPress={() => Linking.openSettings()}>
                <Text style={styles.primaryBtnText}>Open Device Settings</Text>
              </Pressable>
            )}
          </View>
        ) : capturedUri ? (
          <View style={styles.previewWrapper}>
            <Image source={{ uri: capturedUri }} style={styles.camera} contentFit="cover" />
            <View style={styles.previewActions}>
              <Pressable
                style={[styles.actionBtn, styles.retakeBtn]}
                onPress={() => setCapturedUri(null)}
                disabled={uploading}
              >
                <Ionicons name="refresh" size={20} color={CooksyColors.text} />
                <Text style={styles.retakeText}>Retake</Text>
              </Pressable>

              <Pressable
                style={[styles.actionBtn, styles.confirmBtn]}
                onPress={handleUsePhoto}
                disabled={uploading}
              >
                {uploading ? (
                  <ActivityIndicator color={CooksyColors.surface} />
                ) : (
                  <>
                    <Ionicons name="checkmark" size={20} color={CooksyColors.surface} />
                    <Text style={styles.confirmText}>Use Photo</Text>
                  </>
                )}
              </Pressable>
            </View>
          </View>
        ) : (
          <View style={styles.cameraWrapper}>
            <CameraView ref={cameraRef} style={styles.camera} facing={facing} />
            <View style={styles.controlsBar}>
              <Pressable
                style={styles.flipBtn}
                onPress={() => setFacing((prev) => (prev === 'back' ? 'front' : 'back'))}
              >
                <Ionicons name="camera-reverse-outline" size={26} color={CooksyColors.surface} />
              </Pressable>

              <Pressable style={styles.shutterOuter} onPress={handleTakePicture}>
                <View style={styles.shutterInner} />
              </Pressable>

              <View style={styles.flipBtn} />
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 48,
    paddingHorizontal: CooksySpacing.md,
    paddingBottom: CooksySpacing.md,
    backgroundColor: '#111',
  },
  topBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    color: CooksyColors.surface,
    fontSize: 16,
    fontWeight: '700',
  },
  centerBox: {
    flex: 1,
    backgroundColor: CooksyColors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: CooksySpacing.xl,
    gap: 12,
  },
  permTitle: { fontSize: 20, fontWeight: '700', color: CooksyColors.text },
  permText: { fontSize: 14, color: CooksyColors.textMuted, textAlign: 'center' },
  primaryBtn: {
    backgroundColor: CooksyColors.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: CooksyRadius.md,
    marginTop: 8,
  },
  primaryBtnText: { color: CooksyColors.surface, fontWeight: '700', fontSize: 15 },
  cameraWrapper: { flex: 1 },
  camera: { flex: 1 },
  controlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 26,
    backgroundColor: '#111',
  },
  flipBtn: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  shutterOuter: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 4,
    borderColor: CooksyColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: CooksyColors.surface,
  },
  previewWrapper: { flex: 1 },
  previewActions: {
    flexDirection: 'row',
    gap: 12,
    padding: CooksySpacing.lg,
    backgroundColor: '#111',
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: CooksyRadius.md,
  },
  retakeBtn: { backgroundColor: CooksyColors.surfaceMuted },
  retakeText: { color: CooksyColors.text, fontWeight: '700', fontSize: 15 },
  confirmBtn: { backgroundColor: CooksyColors.secondary },
  confirmText: { color: CooksyColors.surface, fontWeight: '700', fontSize: 15 },
});
