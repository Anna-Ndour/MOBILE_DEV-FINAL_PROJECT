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

export default function LoginScreen() {
  const { signIn, authError, clearError, isConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    setLocalError(null);
    clearError();

    if (!email.trim() || !password) {
      setLocalError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    await signIn(email, password);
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
            <Ionicons name="restaurant" size={34} color={CooksyColors.surface} />
          </View>
          <Text style={styles.title}>Cooksy</Text>
          <Text style={styles.tagline}>Your ingredients. Your recipes. Your way.</Text>
        </View>

        {!isConfigured && (
          <View style={styles.warningBanner}>
            <Ionicons name="warning-outline" size={18} color={CooksyColors.warning} />
            <Text style={styles.warningText}>
              Firebase is not configured yet. Copy .env.example to .env and add your
              Firebase project keys.
            </Text>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Welcome back</Text>
          <Text style={styles.cardSubtitle}>Sign in to access your pantry and meal plans</Text>

          {displayError && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={CooksyColors.danger} />
              <Text style={styles.errorText}>{displayError}</Text>
            </View>
          )}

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
            placeholder="Enter your password"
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

          <Pressable
            style={[styles.primaryButton, submitting && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color={CooksyColors.surface} />
            ) : (
              <Text style={styles.primaryButtonText}>Sign In</Text>
            )}
          </Pressable>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Don&apos;t have an account? </Text>
            <Link href="/(auth)/register" asChild>
              <Pressable>
                <Text style={styles.linkText}>Create one</Text>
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
    width: 68,
    height: 68,
    borderRadius: CooksyRadius.lg,
    backgroundColor: CooksyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: CooksySpacing.sm,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: CooksyColors.text,
  },
  tagline: {
    fontSize: 14,
    color: CooksyColors.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: CooksyColors.warningLight,
    padding: CooksySpacing.md,
    borderRadius: CooksyRadius.md,
    marginBottom: CooksySpacing.md,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    color: CooksyColors.text,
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
