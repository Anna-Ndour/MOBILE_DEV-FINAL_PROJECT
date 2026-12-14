import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CooksyColors, CooksyRadius, CooksySpacing } from '@/constants/cooksyTheme';
import { useAuth } from '@/hooks/useAuth';
import { useNotifications } from '@/hooks/useNotifications';
import { updateNotificationPreferences } from '@/services/notificationService';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, userProfile, signOutUser } = useAuth();
  const { expoPushToken, notificationStatus, statusMessage, sendRemoteTestNotification } =
    useNotifications();

  const [mealReminders, setMealReminders] = useState(
    userProfile?.notificationPreferences?.mealReminders ?? true
  );
  const [shoppingReminders, setShoppingReminders] = useState(
    userProfile?.notificationPreferences?.shoppingReminders ?? true
  );
  const [sendingTest, setSendingTest] = useState(false);

  const handleToggleMealReminders = async (value: boolean) => {
    setMealReminders(value);
    if (user) {
      await updateNotificationPreferences(user.uid, {
        mealReminders: value,
        shoppingReminders,
      });
    }
  };

  const handleToggleShoppingReminders = async (value: boolean) => {
    setShoppingReminders(value);
    if (user) {
      await updateNotificationPreferences(user.uid, {
        mealReminders,
        shoppingReminders: value,
      });
    }
  };

  const handleSendTest = async () => {
    if (!user) return;
    setSendingTest(true);
    try {
      const result = await sendRemoteTestNotification(user.uid);
      Alert.alert(
        'Remote Push Sent',
        `Backend dispatched notification to ${result.sent} device(s).`
      );
    } catch (error) {
      Alert.alert(
        'Remote Push Error',
        error instanceof Error
          ? error.message
          : 'Configure EXPO_PUBLIC_SUPABASE_PUSH_URL and run on a physical device.'
      );
    } finally {
      setSendingTest(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.headerRow}>
          <Pressable onPress={() => router.back()} hitSlop={8}>
            <Ionicons name="arrow-back" size={24} color={CooksyColors.text} />
          </Pressable>
          <Text style={styles.title}>Profile & Settings</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={28} color={CooksyColors.surface} />
          </View>
          <Text style={styles.name}>{userProfile?.displayName ?? 'Cooksy Chef'}</Text>
          <Text style={styles.email}>{userProfile?.email ?? ''}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Notification Preferences</Text>

          <View style={styles.prefRow}>
            <View style={styles.prefInfo}>
              <Text style={styles.prefLabel}>Meal Plan Reminders</Text>
              <Text style={styles.prefSub}>Remote alerts for planned meals</Text>
            </View>
            <Switch
              value={mealReminders}
              onValueChange={handleToggleMealReminders}
              trackColor={{ true: CooksyColors.secondary, false: CooksyColors.border }}
            />
          </View>

          <View style={styles.prefRow}>
            <View style={styles.prefInfo}>
              <Text style={styles.prefLabel}>Shopping Reminders</Text>
              <Text style={styles.prefSub}>Reminders for missing ingredients</Text>
            </View>
            <Switch
              value={shoppingReminders}
              onValueChange={handleToggleShoppingReminders}
              trackColor={{ true: CooksyColors.secondary, false: CooksyColors.border }}
            />
          </View>

          <View style={styles.tokenBox}>
            <Text style={styles.tokenLabel}>
              Push Status: <Text style={styles.tokenValue}>{notificationStatus}</Text>
            </Text>
            {expoPushToken ? (
              <Text style={styles.tokenText} numberOfLines={1}>
                Token: {expoPushToken}
              </Text>
            ) : (
              statusMessage && <Text style={styles.tokenHint}>{statusMessage}</Text>
            )}
          </View>

          <Pressable
            style={[styles.testPushBtn, sendingTest && { opacity: 0.7 }]}
            onPress={handleSendTest}
            disabled={sendingTest}
          >
            <Ionicons name="notifications-outline" size={18} color={CooksyColors.surface} />
            <Text style={styles.testPushText}>
              {sendingTest ? 'Sending via Backend...' : 'Send Remote Test Notification'}
            </Text>
          </Pressable>
        </View>

        <Pressable style={styles.logoutBtn} onPress={signOutUser}>
          <Ionicons name="log-out-outline" size={20} color={CooksyColors.surface} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: CooksyColors.background },
  container: { padding: CooksySpacing.md, gap: CooksySpacing.md },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: CooksySpacing.md },
  title: { fontSize: 22, fontWeight: '800', color: CooksyColors.text },
  card: {
    backgroundColor: CooksyColors.surface,
    borderRadius: CooksyRadius.lg,
    borderWidth: 1,
    borderColor: CooksyColors.border,
    padding: CooksySpacing.lg,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: CooksyRadius.pill,
    backgroundColor: CooksyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  name: { fontSize: 20, fontWeight: '700', color: CooksyColors.text },
  email: { fontSize: 14, color: CooksyColors.textMuted, marginTop: 2 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: CooksyColors.text, marginBottom: 12 },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  prefInfo: { flex: 1, paddingRight: 12 },
  prefLabel: { fontSize: 15, fontWeight: '600', color: CooksyColors.text },
  prefSub: { fontSize: 12, color: CooksyColors.textMuted, marginTop: 2 },
  tokenBox: {
    backgroundColor: CooksyColors.background,
    borderRadius: CooksyRadius.sm,
    padding: 10,
    marginTop: 8,
    marginBottom: 12,
  },
  tokenLabel: { fontSize: 12, fontWeight: '700', color: CooksyColors.text },
  tokenValue: { color: CooksyColors.secondary, textTransform: 'uppercase' },
  tokenText: { fontSize: 11, color: CooksyColors.textMuted, marginTop: 4 },
  tokenHint: { fontSize: 11, color: CooksyColors.textMuted, marginTop: 4 },
  testPushBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: CooksyColors.secondary,
    borderRadius: CooksyRadius.md,
    paddingVertical: 12,
  },
  testPushText: { color: CooksyColors.surface, fontSize: 14, fontWeight: '700' },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: CooksyColors.danger,
    borderRadius: CooksyRadius.md,
    paddingVertical: 14,
  },
  logoutText: { color: CooksyColors.surface, fontSize: 16, fontWeight: '700' },
});
