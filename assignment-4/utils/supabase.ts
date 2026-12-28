import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

// Expo inlines EXPO_PUBLIC_* variables from .env at build time.
// Only the PUBLISHABLE key belongs here: it ships inside the app bundle and is limited by
// the database grants + RLS policies (database/permissions.sql). Never a secret/service-role key.
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY ?? '';

export const supabaseConfigError: string | null =
  !supabaseUrl || !supabaseKey
    ? 'Supabase is not configured. Copy .env.example to .env, add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY, then restart Expo.'
    : null;

const isWeb = Platform.OS === 'web';
// During static web rendering there is no window; skip storage there.
const hasWindow = typeof window !== 'undefined';

export const supabase: SupabaseClient | null = supabaseConfigError
  ? null
  : createClient(supabaseUrl, supabaseKey, {
      auth: {
        // Native: the SDK's storage adapter is AsyncStorage. Web: the SDK's default (localStorage).
        // The SDK alone reads/writes the session; the app never stores tokens itself.
        storage: isWeb ? undefined : AsyncStorage,
        persistSession: !isWeb || hasWindow,
        autoRefreshToken: !isWeb || hasWindow,
        detectSessionInUrl: false,
      },
    });
