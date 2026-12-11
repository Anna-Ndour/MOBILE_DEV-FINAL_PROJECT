import React, { createContext, useEffect, useState } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

import { auth, db, isFirebaseConfigured } from '@/services/firebase';
import { UserProfile } from '@/types/User';

interface AuthContextValue {
  user: User | null;
  userProfile: UserProfile | null;
  isLoading: boolean;
  isConfigured: boolean;
  authError: string | null;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (email: string, password: string, displayName: string) => Promise<boolean>;
  signOutUser: () => Promise<void>;
  clearError: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please try again later.';
    default:
      return 'Authentication failed. Please try again.';
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setIsLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser && db) {
        try {
          const userRef = doc(db, 'users', firebaseUser.uid);
          const snapshot = await getDoc(userRef);

          if (snapshot.exists()) {
            setUserProfile(snapshot.data() as UserProfile);
          } else {
            const fallbackProfile: UserProfile = {
              uid: firebaseUser.uid,
              email: firebaseUser.email ?? '',
              displayName: firebaseUser.displayName ?? 'Cooksy Chef',
              notificationPreferences: {
                mealReminders: true,
                shoppingReminders: true,
              },
              createdAt: new Date().toISOString(),
            };
            await setDoc(userRef, fallbackProfile);
            setUserProfile(fallbackProfile);
          }
        } catch {
          // Keep authenticated state even if profile fetch fails temporarily
          setUserProfile({
            uid: firebaseUser.uid,
            email: firebaseUser.email ?? '',
            displayName: firebaseUser.displayName ?? 'Cooksy Chef',
            notificationPreferences: {
              mealReminders: true,
              shoppingReminders: true,
            },
            createdAt: new Date().toISOString(),
          });
        }
      } else {
        setUserProfile(null);
      }

      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  const signIn = async (email: string, password: string): Promise<boolean> => {
    setAuthError(null);
    if (!auth) {
      setAuthError('Firebase is not configured yet. Add your keys to .env.');
      return false;
    }

    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      return true;
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error));
      return false;
    }
  };

  const signUp = async (
    email: string,
    password: string,
    displayName: string
  ): Promise<boolean> => {
    setAuthError(null);
    if (!auth || !db) {
      setAuthError('Firebase is not configured yet. Add your keys to .env.');
      return false;
    }

    try {
      const cleanName = displayName.trim() || 'Cooksy Chef';
      const credential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      await updateProfile(credential.user, { displayName: cleanName });

      const profile: UserProfile = {
        uid: credential.user.uid,
        email: credential.user.email ?? email.trim(),
        displayName: cleanName,
        notificationPreferences: {
          mealReminders: true,
          shoppingReminders: true,
        },
        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(db, 'users', credential.user.uid), profile);
      setUserProfile(profile);
      return true;
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error));
      return false;
    }
  };

  const signOutUser = async (): Promise<void> => {
    setAuthError(null);
    if (!auth) return;
    await signOut(auth);
    setUserProfile(null);
  };

  const clearError = () => setAuthError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        isLoading,
        isConfigured: isFirebaseConfigured,
        authError,
        signIn,
        signUp,
        signOutUser,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
