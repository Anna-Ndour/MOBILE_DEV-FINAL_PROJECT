import * as admin from 'firebase-admin';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';

admin.initializeApp();
const db = admin.firestore();

const EXPO_PUSH_ENDPOINT = 'https://exp.push.service/api/v2/push/send';

interface ExpoPushTicket {
  status: 'ok' | 'error';
  details?: {
    error?: string;
  };
}

/**
 * Sends a push notification to all registered Expo push tokens for a given user
 * and automatically removes invalid/expired tokens (DeviceNotRegistered).
 */
async function dispatchPushToUser(
  userId: string,
  title: string,
  body: string,
  data: Record<string, string> = {}
): Promise<{ sent: number; removedInvalid: number }> {
  const tokensSnap = await db
    .collection('users')
    .doc(userId)
    .collection('pushTokens')
    .get();

  if (tokensSnap.empty) {
    return { sent: 0, removedInvalid: 0 };
  }

  const tokenDocs = tokensSnap.docs.filter((doc) => {
    const token = doc.data().expoPushToken;
    return typeof token === 'string' && token.startsWith('ExponentPushToken[');
  });

  if (tokenDocs.length === 0) {
    return { sent: 0, removedInvalid: 0 };
  }

  const messages = tokenDocs.map((doc) => ({
    to: doc.data().expoPushToken as string,
    sound: 'default',
    title,
    body,
    data,
  }));

  const response = await fetch(EXPO_PUSH_ENDPOINT, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Accept-encoding': 'gzip, deflate',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(messages),
  });

  if (!response.ok) {
    throw new Error(`Expo Push Service returned HTTP ${response.status}`);
  }

  const result = (await response.json()) as { data?: ExpoPushTicket[] };
  const tickets = result.data ?? [];

  let removedInvalid = 0;
  const batch = db.batch();

  tickets.forEach((ticket, index) => {
    if (
      ticket.status === 'error' &&
      ticket.details?.error === 'DeviceNotRegistered' &&
      tokenDocs[index]
    ) {
      batch.delete(tokenDocs[index].ref);
      removedInvalid += 1;
    }
  });

  if (removedInvalid > 0) {
    await batch.commit();
  }

  return { sent: messages.length - removedInvalid, removedInvalid };
}

/**
 * Callable Cloud Function: lets an authenticated user trigger a remote test
 * or reminder notification from the backend (never exposing admin credentials).
 */
export const sendCooksyNotification = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'You must be signed in.');
  }

  const title =
    typeof request.data?.title === 'string' && request.data.title.trim()
      ? request.data.title.trim()
      : 'Cooksy Reminder';
  const body =
    typeof request.data?.body === 'string' && request.data.body.trim()
      ? request.data.body.trim()
      : 'Check your pantry and planned meals for today!';

  const stats = await dispatchPushToUser(request.auth.uid, title, body, {
    screen: '/(tabs)/planner',
  });

  return stats;
});

/**
 * Firestore Trigger: sends a remote push notification whenever a user schedules
 * a new meal in their Weekly Meal Planner (respecting mealReminders preference).
 */
export const onMealPlanCreated = onDocumentCreated(
  'users/{userId}/mealPlans/{planId}',
  async (event) => {
    const userId = event.params.userId;
    const planData = event.data?.data();
    if (!planData) return;

    const userDoc = await db.collection('users').doc(userId).get();
    const prefs = userDoc.data()?.notificationPreferences;
    if (prefs && prefs.mealReminders === false) {
      return;
    }

    const recipeName = String(planData.recipeName ?? 'a recipe');
    const dayOfWeek = String(planData.dayOfWeek ?? 'this week');
    const mealType = String(planData.mealType ?? 'meal');

    await dispatchPushToUser(
      userId,
      'Meal Planned in Cooksy',
      `${recipeName} is scheduled for ${dayOfWeek} (${mealType}).`,
      { screen: '/(tabs)/planner' }
    );
  }
);
