import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { CooksyColors, CooksyRadius, CooksySpacing } from '@/constants/cooksyTheme';
import { useAuth } from '@/hooks/useAuth';

export default function RegisterScreen() {
  const { signUp, authError, clearError } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async () => {
    setLocalError(null);
    clearError();

    if (!displayName.trim() || !email.trim() || !password) {
      setLocalError('Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    await signUp(email, password, displayName);
    setSubmitting(false);
  };

  const displayError = localError || authError;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brandHeader}>
          <View style={styles.logoBadge}>
            <Ionicons name="leaf" size={30} color={CooksyColors.surface} />
          </View>
          <Text style={styles.title}>Join Cooksy</Text>
          <Text style={styles.tagline}>Cook smarter with what you already have</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Create Account</Text>
          <Text style={styles.cardSubtitle}>Your pantry and meal plans sync securely to the cloud</Text>

          {displayError && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={CooksyColors.danger} />
              <Text style={styles.errorText}>{displayError}</Text>
            </View>
          )}

          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Anna Ndour"
            placeholderTextColor={CooksyColors.textMuted}
            value={displayName}
            onChangeText={(text) => {
              setDisplayName(text);
              if (displayError) {
                setLocalError(null);
                clearError();
              }
            }}
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="you@example.com"
            placeholderTextColor={CooksyColors.textMuted}
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (displayError) {
                setLocalError(null);
                clearError();
              }
            }}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="At least 6 characters"
            placeholderTextColor={CooksyColors.textMuted}
            secureTextEntry
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (displayError) {
                setLocalError(null);
                clearError();
              }
            }}
          />

          <Text style={styles.label}>Confirm Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Re-enter password"
            placeholderTextColor={CooksyColors.textMuted}
            secureTextEntry
            value={confirmPassword}
            onChangeText={(text) => {
              setConfirmPassword(text);
              if (displayError) {
                setLocalError(null);
                clearError();
              }
            }}
          />

          <Pressable
            style={[styles.primaryButton, submitting && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color={CooksyColors.surface} />
            ) : (
              <Text style={styles.primaryButtonText}>Create Account</Text>
            )}
          </Pressable>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Link href="/(auth)/login" asChild>
              <Pressable>
                <Text style={styles.linkText}>Sign In</Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: CooksyColors.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: CooksySpacing.lg,
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: CooksySpacing.lg,
  },
  logoBadge: {
    width: 60,
    height: 60,
    borderRadius: CooksyRadius.lg,
    backgroundColor: CooksyColors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: CooksySpacing.sm,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: CooksyColors.text,
  },
  tagline: {
    fontSize: 14,
    color: CooksyColors.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  card: {
    backgroundColor: CooksyColors.surface,
    borderRadius: CooksyRadius.lg,
    padding: CooksySpacing.lg,
    borderWidth: 1,
    borderColor: CooksyColors.border,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: CooksyColors.text,
  },
  cardSubtitle: {
    fontSize: 14,
    color: CooksyColors.textMuted,
    marginTop: 4,
    marginBottom: CooksySpacing.md,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: CooksyColors.dangerLight,
    padding: CooksySpacing.sm,
    borderRadius: CooksyRadius.sm,
    marginBottom: CooksySpacing.md,
  },
  errorText: {
    flex: 1,
    color: CooksyColors.danger,
    fontSize: 13,
    fontWeight: '500',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: CooksyColors.text,
    marginBottom: 6,
  },
  input: {
    backgroundColor: CooksyColors.background,
    borderWidth: 1,
    borderColor: CooksyColors.border,
    borderRadius: CooksyRadius.md,
    paddingHorizontal: CooksySpacing.md,
    paddingVertical: 12,
    fontSize: 15,
    color: CooksyColors.text,
    marginBottom: CooksySpacing.md,
  },
  primaryButton: {
    backgroundColor: CooksyColors.primary,
    borderRadius: CooksyRadius.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: CooksySpacing.xs,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  primaryButtonText: {
    color: CooksyColors.surface,
    fontSize: 16,
    fontWeight: '700',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: CooksySpacing.lg,
  },
  footerText: {
    color: CooksyColors.textMuted,
    fontSize: 14,
  },
  linkText: {
    color: CooksyColors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
});
