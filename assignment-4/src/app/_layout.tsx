import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';

import { Colors } from '@/constants/colors';
import { CartProvider } from '@/context/CartContext';
import { supabase } from '@utils/supabase';

export default function RootLayout() {
  // Native only: refresh the auth token while the app is in the foreground and pause it in the
  // background (Supabase's recommended React Native pattern). The listener is removed on cleanup.
  useEffect(() => {
    if (Platform.OS === 'web' || !supabase) return;
    const client = supabase;
    if (AppState.currentState === 'active') client.auth.startAutoRefresh();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') client.auth.startAutoRefresh();
      else client.auth.stopAutoRefresh();
    });
    return () => {
      subscription.remove();
      client.auth.stopAutoRefresh();
    };
  }, []);

  return (
    // One CartProvider above every route, so the basket survives navigation between
    // Home, categories and (later) the cart screen. Mounting it inside a screen would
    // create a new, empty basket each time that screen mounts.
    <CartProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Colors.navy },
          headerTintColor: Colors.highlighter,
          headerTitleStyle: { fontWeight: '700', color: '#FFFFFF' },
          contentStyle: { backgroundColor: Colors.paper },
        }}>
        {/* Tabs live inside the root Stack; category detail is pushed on top of them. */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Home' }} />
        <Stack.Screen name="category/[id]" options={{ title: 'Category' }} />
        <Stack.Screen name="cart" options={{ title: 'Your Cart' }} />
        <Stack.Screen name="profile" options={{ title: 'Profile' }} />
        <Stack.Screen name="signup" options={{ title: 'Account', headerShown: false }} />
      </Stack>
    </CartProvider>
  );
}
