import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { collection, deleteDoc, doc, getDocs, setDoc, updateDoc } from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { Platform } from 'react-native';

import { app, db, isFirebaseConfigured } from '@/services/firebase';
import { NotificationPreferences } from '@/types/User';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export interface PushRegistrationResult {
  token: string | null;
  status: 'granted' | 'denied' | 'simulator' | 'error';
  message?: string;
}

const SUPABASE_PUSH_URL = process.env.EXPO_PUBLIC_SUPABASE_PUSH_URL ?? '';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

/**
 * Requests notification permissions, obtains an Expo Push Token on a physical device,
 * and saves it to Firestore under users/{userId}/pushTokens.
 */
export async function registerForPushNotificationsAsync(
  userId: string
): Promise<PushRegistrationResult> {
  if (!Device.isDevice) {
    return {
      token: null,
      status: 'simulator',
      message: 'Remote push notifications require a physical Android or iOS device.',
    };
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Cooksy Notifications',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    return {
      token: null,
      status: 'denied',
      message: 'Notification permission was denied.',
    };
  }

  try {
    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ??
      Constants?.easConfig?.projectId;

    const tokenResponse = projectId
      ? await Notifications.getExpoPushTokenAsync({ projectId })
      : await Notifications.getExpoPushTokenAsync();

    const expoPushToken = tokenResponse.data;

    if (isFirebaseConfigured && db) {
      const safeDocId = expoPushToken.replace(/[^a-zA-Z0-9_-]/g, '_');
      await setDoc(doc(db, 'users', userId, 'pushTokens', safeDocId), {
        expoPushToken,
        platform: Platform.OS,
        updatedAt: new Date().toISOString(),
      });
    }

    return { token: expoPushToken, status: 'granted' };
  } catch (error) {
    return {
      token: null,
      status: 'error',
      message:
        error instanceof Error
          ? error.message
          : 'Failed to obtain Expo push token (requires a development/preview build with EAS projectId).',
    };
  }
}

/**
 * Persists the user's notification preference toggles in Firestore.
 */
export async function updateNotificationPreferences(
  userId: string,
  preferences: NotificationPreferences
): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  await updateDoc(doc(db, 'users', userId), {
    notificationPreferences: preferences,
  });
}

/**
 * Dispatches a real remote push notification through the Supabase Edge Function
 * (or Firebase Cloud Function fallback) using the user's Firestore push tokens,
 * and cleans up any DeviceNotRegistered tokens.
 */
export async function sendRemoteTestNotification(
  userId: string,
  title = 'Cooksy Kitchen Reminder',
  body = 'Time to check your pantry and plan tonight’s meal!'
): Promise<{ sent: number; removedInvalid: number }> {
  if (SUPABASE_PUSH_URL && !SUPABASE_PUSH_URL.includes('your-project-ref')) {
    const tokens: string[] = [];
    const tokenDocMap = new Map<string, string>();

    if (isFirebaseConfigured && db) {
      const snap = await getDocs(collection(db, 'users', userId, 'pushTokens'));
      for (const docSnap of snap.docs) {
        const token = docSnap.data().expoPushToken;
        if (typeof token === 'string' && token.startsWith('ExponentPushToken[')) {
          tokens.push(token);
          tokenDocMap.set(token, docSnap.id);
        }
      }
    }

    if (tokens.length === 0) {
      return { sent: 0, removedInvalid: 0 };
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (SUPABASE_ANON_KEY) {
      headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
      headers.apikey = SUPABASE_ANON_KEY;
    }

    const response = await fetch(SUPABASE_PUSH_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        tokens,
        title,
        body,
        data: { screen: '/(tabs)/planner' },
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Push backend error (${response.status}): ${text}`);
    }

    const result = (await response.json()) as {
      sent?: number;
      invalidTokens?: string[];
    };

    const invalidTokens = result.invalidTokens ?? [];
    if (isFirebaseConfigured && db && invalidTokens.length > 0) {
      for (const invalid of invalidTokens) {
        const docId = tokenDocMap.get(invalid);
        if (docId) {
          await deleteDoc(doc(db, 'users', userId, 'pushTokens', docId));
        }
      }
    }

    return {
      sent: result.sent ?? 0,
      removedInvalid: invalidTokens.length,
    };
  }

  if (!isFirebaseConfigured || !app) {
    throw new Error('Remote push backend is not configured.');
  }

  const functions = getFunctions(app);
  const callable = httpsCallable<
    { title: string; body: string },
    { sent: number; removedInvalid: number }
  >(functions, 'sendCooksyNotification');

  const result = await callable({ title, body });
  return result.data;
}
