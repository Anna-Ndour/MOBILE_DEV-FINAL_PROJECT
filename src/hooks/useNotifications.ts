import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

import { useAuth } from '@/hooks/useAuth';
import {
  PushRegistrationResult,
  registerForPushNotificationsAsync,
  sendRemoteTestNotification,
} from '@/services/notificationService';

/**
 * Custom hook that registers the device for Expo remote push notifications,
 * listens for notification taps, and exposes a backend test trigger.
 */
export function useNotifications() {
  const { user } = useAuth();
  const router = useRouter();
  const [registration, setRegistration] = useState<PushRegistrationResult>({
    token: null,
    status: 'simulator',
  });

  useEffect(() => {
    if (!user) return;

    let active = true;
    registerForPushNotificationsAsync(user.uid).then((result) => {
      if (active) setRegistration(result);
    });

    const responseSub = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const screen = response.notification.request.content.data?.screen;
        if (typeof screen === 'string') {
          router.push(screen as never);
        }
      }
    );

    return () => {
      active = false;
      responseSub.remove();
    };
  }, [user, router]);

  return {
    expoPushToken: registration.token,
    notificationStatus: registration.status,
    statusMessage: registration.message,
    sendRemoteTestNotification,
  };
}
