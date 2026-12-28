import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';
import { useCart } from '@/context/CartContext';
import { formatRupees } from '@/lib/format';

// A13 placeholder: proves the route and the shared totals. The full cart list arrives in A14.
export default function CartScreen() {
  const router = useRouter();
  const { totalItems, totalAmount, cartItems } = useCart();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your cart</Text>
      <Text style={styles.body}>
        {totalItems} {totalItems === 1 ? 'item' : 'items'} in {cartItems.length}{' '}
        {cartItems.length === 1 ? 'row' : 'rows'} · {formatRupees(totalAmount)}
      </Text>
      <Text style={styles.note}>The full cart screen is coming in the next update.</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back to shopping"
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        style={styles.button}>
        <Text style={styles.buttonText}>Back to shopping</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 10, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 26, fontWeight: '800', color: Colors.navy },
  body: { fontSize: 16, fontWeight: '700', color: Colors.ink },
  note: { fontSize: 14, color: Colors.muted, textAlign: 'center' },
  button: {
    marginTop: 8,
    backgroundColor: Colors.navy,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  buttonText: { color: Colors.highlighter, fontWeight: '700' },
});
