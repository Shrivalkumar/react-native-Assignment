import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/colors';
import { validateAuthForm, type AuthErrors, type AuthForm, type AuthMode } from '@/lib/authValidation';

const EMPTY_FORM: AuthForm = { fullName: '', email: '', password: '', confirmPassword: '' };

export default function SignupScreen() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('signup');
  const [form, setForm] = useState<AuthForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<AuthErrors>({});
  const [notice, setNotice] = useState<string | null>(null);

  const isSignup = mode === 'signup';

  const update = (field: keyof AuthForm) => (value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    // Clear that field's error as soon as the user edits it.
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  const switchMode = (next: AuthMode) => {
    if (next === mode) return;
    setMode(next);
    // Passwords, errors and notices never carry across modes; name/email are kept for convenience.
    setForm((prev) => ({ ...prev, password: '', confirmPassword: '' }));
    setErrors({});
    setNotice(null);
  };

  const handleSubmit = () => {
    setNotice(null);
    const found = validateAuthForm(mode, form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // A16: validation only. This is NOT authentication; nobody is signed in yet.
    setNotice(
      isSignup
        ? `Form looks good, ${form.fullName.trim()}. Account creation is connected in the next update.`
        : 'Form looks good. Signing in is connected in the next update.'
    );
  };

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive">
          <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={goBack} hitSlop={8}>
            <Text style={styles.back}>‹ Back</Text>
          </Pressable>

          <Text style={styles.title}>{isSignup ? 'Create your account' : 'Welcome back'}</Text>
          <Text style={styles.subtitle}>
            {isSignup
              ? 'Save your details for faster campus pickups.'
              : 'Sign in with your CampusStore email and password.'}
          </Text>

          <View style={styles.segment} accessibilityRole="tablist">
            {(['signup', 'signin'] as const).map((m) => (
              <Pressable
                key={m}
                accessibilityRole="tab"
                accessibilityState={{ selected: mode === m }}
                accessibilityLabel={m === 'signup' ? 'Sign up mode' : 'Sign in mode'}
                onPress={() => switchMode(m)}
                style={[styles.segmentItem, mode === m && styles.segmentActive]}>
                <Text style={[styles.segmentText, mode === m && styles.segmentTextActive]}>
                  {m === 'signup' ? 'Sign up' : 'Sign in'}
                </Text>
              </Pressable>
            ))}
          </View>

          {isSignup && (
            <Field
              label="Full name"
              value={form.fullName}
              onChangeText={update('fullName')}
              error={errors.fullName}
              autoCapitalize="words"
              autoComplete="name"
              textContentType="name"
            />
          )}
          <Field
            label="Email"
            value={form.email}
            onChangeText={update('email')}
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
          />
          <Field
            label="Password"
            value={form.password}
            onChangeText={update('password')}
            error={errors.password}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            textContentType={isSignup ? 'newPassword' : 'password'}
            hint={isSignup ? 'At least 8 characters.' : undefined}
          />
          {isSignup && (
            <Field
              label="Confirm password"
              value={form.confirmPassword}
              onChangeText={update('confirmPassword')}
              error={errors.confirmPassword}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
            />
          )}

          {notice && (
            <Text style={styles.notice} accessibilityLiveRegion="polite">
              {notice}
            </Text>
          )}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isSignup ? 'Create account' : 'Sign in'}
            onPress={handleSubmit}
            style={({ pressed }) => [styles.submit, pressed && styles.pressed]}>
            <Text style={styles.submitText}>{isSignup ? 'Create account' : 'Sign in'}</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => switchMode(isSignup ? 'signin' : 'signup')}
            style={styles.switchLink}>
            <Text style={styles.switchText}>
              {isSignup ? 'Already have an account? Sign in' : 'New to CampusStore? Create an account'}
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

type FieldProps = TextInputProps & { label: string; error?: string; hint?: string };

function Field({ label, error, hint, ...inputProps }: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...inputProps}
        accessibilityLabel={label}
        accessibilityHint={error ?? hint}
        placeholderTextColor={Colors.muted}
        style={[styles.input, error && styles.inputError]}
      />
      {error ? (
        <Text style={styles.error} accessibilityRole="alert" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.paper },
  flex: { flex: 1 },
  content: { padding: 20, paddingBottom: 40, gap: 14 },
  back: { fontSize: 16, fontWeight: '700', color: Colors.navy },
  title: { fontSize: 28, fontWeight: '800', color: Colors.navy, marginTop: 4 },
  subtitle: { fontSize: 15, color: Colors.muted, marginTop: -6 },
  segment: {
    flexDirection: 'row',
    backgroundColor: Colors.border,
    borderRadius: 12,
    padding: 4,
  },
  segmentItem: { flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: 'center' },
  segmentActive: { backgroundColor: Colors.navy },
  segmentText: { fontSize: 15, fontWeight: '700', color: Colors.navy },
  segmentTextActive: { color: Colors.highlighter },
  field: { gap: 6 },
  label: { fontSize: 14, fontWeight: '700', color: Colors.ink },
  input: {
    backgroundColor: Colors.card,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.ink,
  },
  inputError: { borderColor: Colors.danger },
  error: { fontSize: 13, fontWeight: '600', color: Colors.danger },
  hint: { fontSize: 13, color: Colors.muted },
  notice: {
    fontSize: 14,
    lineHeight: 20,
    color: Colors.navy,
    backgroundColor: '#FFF4D1',
    borderWidth: 1,
    borderColor: Colors.highlighter,
    borderRadius: 12,
    padding: 12,
  },
  submit: {
    backgroundColor: Colors.navy,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  submitText: { fontSize: 16, fontWeight: '800', color: Colors.highlighter },
  pressed: { opacity: 0.75 },
  switchLink: { alignItems: 'center', paddingVertical: 6 },
  switchText: { fontSize: 14, fontWeight: '700', color: Colors.navySoft },
});
