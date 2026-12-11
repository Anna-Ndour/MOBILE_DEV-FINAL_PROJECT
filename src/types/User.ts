export interface NotificationPreferences {
  mealReminders: boolean;
  shoppingReminders: boolean;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  notificationPreferences: NotificationPreferences;
  createdAt: string;
}
