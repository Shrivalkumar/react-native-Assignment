import 'react-native-url-polyfill/auto';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Expo inlines EXPO_PUBLIC_* variables from .env at build time.
// Only the PUBLISHABLE key belongs here: it is shipped inside the app bundle and is limited
// by the database grants + RLS policies (see database/permissions.sql).
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY ?? '';

// A readable message instead of a crash when .env is missing or incomplete.
export const supabaseConfigError: string | null =
  !supabaseUrl || !supabaseKey
    ? 'Supabase is not configured. Copy .env.example to .env, add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY, then restart Expo.'
    : null;

// null when configuration is missing; screens check supabaseConfigError before querying.
export const supabase: SupabaseClient | null = supabaseConfigError
  ? null
  : createClient(supabaseUrl, supabaseKey, {
      // No login in this app, so there is no session to store or refresh.
      auth: { persistSession: false, autoRefreshToken: false },
    });
