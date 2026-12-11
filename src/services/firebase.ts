import AsyncStorage from '@react-native-async-storage/async-storage';
import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
import { Auth, Persistence, getAuth, initializeAuth } from 'firebase/auth';
import { Firestore, getFirestore } from 'firebase/firestore';
import { FirebaseStorage, getStorage } from 'firebase/storage';
import { Platform } from 'react-native';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? '',
};

/**
 * True when all required EXPO_PUBLIC_FIREBASE_* variables are configured in .env.
 */
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.appId &&
    !firebaseConfig.apiKey.includes('your_api_key')
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;

if (isFirebaseConfigured) {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

  // Persist auth sessions across app restarts using AsyncStorage on native platforms.
  if (Platform.OS === 'web') {
    auth = getAuth(app);
  } else {
    try {
      const getRNPersistence = (
        firebaseAuth as unknown as {
          getReactNativePersistence?: (storage: typeof AsyncStorage) => Persistence;
        }
      ).getReactNativePersistence;

      auth = getRNPersistence
        ? initializeAuth(app, { persistence: getRNPersistence(AsyncStorage) })
        : getAuth(app);
    } catch {
      // Fallback if auth was already initialized during Fast Refresh
      auth = getAuth(app);
    }
  }

  db = getFirestore(app);
  storage = getStorage(app);
}

export { app, auth, db, storage };
