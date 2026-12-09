import { Stack } from 'expo-router';

import { Colors } from '@/constants/colors';

export default function RootLayout() {
  return (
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
    </Stack>
  );
}
