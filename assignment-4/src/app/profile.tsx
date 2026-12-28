import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/colors';
import { useCart } from '@/context/CartContext';
import { isNetworkAuthError, toProfileView, type ProfileView } from '@/lib/profile';
import { supabase, supabaseConfigError } from '@utils/supabase';

type Status =
  | { kind: 'checking' }
  | { kind: 'ready'; profile: ProfileView }
  | { kind: 'config-error'; message: string }
  | { kind: 'network-error' }
  | { kind: 'session-invalid' };

export default function ProfileScreen() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>({ kind: 'checking' });
  const [attempt, setAttempt] = useState(0);
  const { clearCart } = useCart();
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  // Runs every time the screen gains focus (first open, Back navigation, deep link), not just on
  // mount, so a session that ended elsewhere can never leave old details on screen.
  useFocusEffect(
    useCallback(() => {
      let isActive = true; // cleared on unmount: late responses never update this screen
      // Never keep a previous user's details on screen while re-checking.
      setStatus({ kind: 'checking' });

      const check = async () => {
        if (!supabase) {
          setStatus({ kind: 'config-error', message: supabaseConfigError ?? 'Supabase is not configured.' });
          return;
        }

        try {
          // 1) Local session: no session → this is a guest.
          const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
          if (!isActive) return;
          if (sessionError || !sessionData.session) {
            router.replace('/signup');
            return;
          }

          // 2) Server-confirmed user: getUser validates the access token with Supabase Auth.
          const { data: userData, error: userError } = await supabase.auth.getUser();
          if (!isActive) return;

          if (userError || !userData.user) {
            if (userError && isNetworkAuthError(userError)) setStatus({ kind: 'network-error' });
            else setStatus({ kind: 'session-invalid' });
            return;
          }

          setStatus({ kind: 'ready', profile: toProfileView(userData.user) });
        } catch (e) {
          if (!isActive) return;
          setStatus(
            e instanceof Error && isNetworkAuthError(e)
              ? { kind: 'network-error' }
              : { kind: 'session-invalid' }
          );
        }
      };

      check();
      return () => {
        isActive = false;
      };
    }, [attempt, router])
  );

  const handleLogout = async () => {
    if (!supabase || signingOut) return;
    setSigningOut(true);
    setLogoutError(null);

    const finishLogout = () => {
      clearCart(); // also cleared by the provider's SIGNED_OUT listener; kept explicit here
      setStatus({ kind: 'checking' }); // drop the profile from memory before leaving
      router.replace('/signup');
    };

    try {
      // Local scope: ends this device's session and removes it from storage.
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (!error) return finishLogout();

      // The SDK may already have removed the local session even though the server call failed
      // (e.g. offline). Report what is actually true on this device rather than guessing.
      const { data } = await supabase.auth.getSession();
      if (!data.session) return finishLogout();
      setLogoutError(`Couldn't sign out: ${error.message}. You are still signed in.`);
    } catch (e) {
      setLogoutError(
        `Couldn't sign out (${e instanceof Error ? e.message : 'unknown error'}). You are still signed in.`
      );
    } finally {
      setSigningOut(false);
    }
  };

  const goHome = () => router.replace('/');

  if (status.kind === 'checking') {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={Colors.navy} size="large" />
        <Text style={styles.muted}>Checking your session…</Text>
      </View>
    );
  }

  if (status.kind !== 'ready') {
    const content = {
      'config-error': {
        title: 'App not configured',
        body: status.kind === 'config-error' ? status.message : '',
      },
      'network-error': {
        title: "Couldn't reach CampusStore",
        body: 'You appear to be offline. Check your connection and try again.',
      },
      'session-invalid': {
        title: 'Please sign in again',
        body: 'Your session has expired or is no longer valid.',
      },
    }[status.kind];

    return (
      <View style={styles.centered}>
        <Text style={styles.errorTitle}>{content.title}</Text>
        <Text style={styles.muted}>{content.body}</Text>
        <View style={styles.actions}>
          {status.kind === 'network-error' && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Retry loading profile"
              onPress={() => setAttempt((n) => n + 1)}
              style={styles.primary}>
              <Text style={styles.primaryText}>Retry</Text>
            </Pressable>
          )}
          {status.kind === 'session-invalid' && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Sign in"
              onPress={() => router.replace('/signup')}
              style={styles.primary}>
              <Text style={styles.primaryText}>Sign In</Text>
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to Home"
            onPress={goHome}
            style={styles.secondary}>
            <Text style={styles.secondaryText}>Home</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const { profile } = status;
  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.avatar} accessibilityLabel={`Initials ${profile.initials}`}>
            <Text style={styles.avatarText}>{profile.initials}</Text>
          </View>
          <Text style={styles.name}>{profile.fullName}</Text>
          <Text style={styles.email}>{profile.email}</Text>
        </View>

        <View style={styles.detail}>
          <Text style={styles.detailLabel}>Member since</Text>
          <Text style={styles.detailValue}>{profile.memberSince}</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to Home"
          onPress={goHome}
          style={styles.primary}>
          <Text style={styles.primaryText}>Back to shopping</Text>
        </Pressable>

        {logoutError && (
          <Text style={styles.logoutError} accessibilityRole="alert">
            {logoutError}
          </Text>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Log out"
          accessibilityState={{ disabled: signingOut, busy: signingOut }}
          disabled={signingOut}
          onPress={handleLogout}
          style={[styles.secondary, styles.logout, signingOut && { opacity: 0.6 }]}>
          {signingOut ? (
            <ActivityIndicator color={Colors.danger} />
          ) : (
            <Text style={[styles.secondaryText, { color: Colors.danger }]}>Log out</Text>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.paper },
  content: { padding: 20, gap: 16 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10 },
  muted: { fontSize: 14, lineHeight: 20, color: Colors.muted, textAlign: 'center' },
  errorTitle: { fontSize: 20, fontWeight: '800', color: Colors.danger, textAlign: 'center' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 6 },
  card: {
    alignItems: 'center',
    gap: 6,
    padding: 24,
    backgroundColor: Colors.navy,
    borderRadius: 20,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: Colors.highlighter,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  avatarText: { fontSize: 28, fontWeight: '900', color: Colors.navy },
  name: { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  email: { fontSize: 15, color: '#DDE3F0' },
  detail: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: Colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  detailLabel: { fontSize: 14, color: Colors.muted },
  detailValue: { fontSize: 14, fontWeight: '700', color: Colors.ink },
  primary: {
    backgroundColor: Colors.navy,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryText: { color: Colors.highlighter, fontWeight: '800', fontSize: 15 },
  secondary: {
    borderWidth: 1.5,
    borderColor: Colors.navy,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
  },
  logout: { borderColor: Colors.danger, alignItems: 'center' },
  logoutError: {
    fontSize: 14,
    color: Colors.danger,
    backgroundColor: '#FDECEA',
    borderRadius: 12,
    padding: 12,
  },
  secondaryText: { color: Colors.navy, fontWeight: '800', fontSize: 15 },
});
