import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { doc, setDoc, updateDoc } from 'firebase/firestore';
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
          : 'Failed to obtain Expo push token (requires a development build with EAS projectId).',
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
 * Calls the Firebase Cloud Function `sendCooksyNotification` to send a real
 * remote push notification from the backend through Expo Push Service.
 */
export async function sendRemoteTestNotification(
  title = 'Cooksy Kitchen Reminder',
  body = 'Time to check your pantry and plan tonight’s meal!'
): Promise<{ sent: number; removedInvalid: number }> {
  if (!isFirebaseConfigured || !app) {
    throw new Error('Firebase is not configured.');
  }
  const functions = getFunctions(app);
  const callable = httpsCallable<
    { title: string; body: string },
    { sent: number; removedInvalid: number }
  >(functions, 'sendCooksyNotification');

  const result = await callable({ title, body });
  return result.data;
}
