import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';

// A17 temporary placeholder: only reached after a response that contained a real session.
// The protected, server-verified profile is built in A18.
export default function ProfileScreen() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Signed in</Text>
      <Text style={styles.body}>Your profile is coming in the next update.</Text>
      <Pressable accessibilityRole="button" onPress={() => router.replace('/')} style={styles.button}>
        <Text style={styles.buttonText}>Back to Home</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 24 },
  title: { fontSize: 26, fontWeight: '800', color: Colors.navy },
  body: { fontSize: 15, color: Colors.muted },
  button: { marginTop: 8, backgroundColor: Colors.navy, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10 },
  buttonText: { color: Colors.highlighter, fontWeight: '700' },
});
