import { Stack } from 'expo-router';

import { Colors } from '@/constants/colors';
import { CartProvider } from '@/context/CartContext';

export default function RootLayout() {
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
