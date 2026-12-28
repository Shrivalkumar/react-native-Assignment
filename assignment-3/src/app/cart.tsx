import { useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CartRow from '@/components/CartRow';
import { Colors } from '@/constants/colors';
import { useCart } from '@/context/CartContext';
import { confirmDestructive } from '@/lib/confirm';
import { formatRupees } from '@/lib/format';
import type { CartItem } from '@/types/cart';

export default function CartScreen() {
  const router = useRouter();
  // Everything on this screen comes from the one cart context, so the rows, footer, cards and
  // floating bar can never disagree.
  const { cartItems, addToCart, decrementQuantity, removeFromCart, clearCart, totalItems, totalAmount } =
    useCart();

  const startShopping = () => {
    // Return to Home, closing any category screens on top of it.
    if (router.canDismiss()) router.dismissTo('/');
    else router.replace('/');
  };

  const handleClear = () =>
    confirmDestructive({
      title: 'Clear cart?',
      message: `Remove all ${totalItems} ${totalItems === 1 ? 'item' : 'items'} from your cart?`,
      confirmText: 'Clear',
      onConfirm: clearCart,
    });

  if (cartItems.length === 0) {
    // No stale totals and no footer: the empty state replaces the whole screen.
    return (
      <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji} accessibilityElementsHidden importantForAccessibility="no">
            🧺
          </Text>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptyText}>
            Pick up notebooks, snacks and study gear from the catalogue. They&apos;ll show up here.
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Start shopping"
            onPress={startShopping}
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
            <Text style={styles.primaryButtonText}>Start Shopping</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <FlatList
        data={cartItems}
        keyExtractor={(item) => item.product.id} // one row per product id
        renderItem={({ item }) => (
          <CartRow
            item={item}
            onIncrease={(row: CartItem) => addToCart(row.product)}
            onDecrease={decrementQuantity}
            onRemove={removeFromCart}
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerText}>
              {cartItems.length} {cartItems.length === 1 ? 'product' : 'products'}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear cart"
              hitSlop={8}
              onPress={handleClear}
              style={({ pressed }) => pressed && styles.pressed}>
              <Text style={styles.clearText}>Clear cart</Text>
            </Pressable>
          </View>
        }
      />

      <View style={styles.footer}>
        <View>
          <Text style={styles.footerLabel} accessibilityLabel={`Total items ${totalItems}`}>
            {totalItems} {totalItems === 1 ? 'item' : 'items'}
          </Text>
          <Text style={styles.footerTotal} accessibilityLabel={`Cart total ${formatRupees(totalAmount)}`}>
            {formatRupees(totalAmount)}
          </Text>
        </View>
        <Text style={styles.footerNote}>Pay at the campus store counter</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.paper },
  listContent: { padding: 16, paddingBottom: 24 },
  separator: { height: 12 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerText: { fontSize: 14, fontWeight: '700', color: Colors.muted },
  clearText: { fontSize: 14, fontWeight: '700', color: Colors.danger },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.navy,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  footerLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#AFC0E6',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  footerTotal: { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  footerNote: { flexShrink: 1, fontSize: 12, color: '#DDE3F0', textAlign: 'right' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 10 },
  emptyEmoji: { fontSize: 56 },
  emptyTitle: { fontSize: 22, fontWeight: '800', color: Colors.navy },
  emptyText: { fontSize: 15, lineHeight: 22, color: Colors.muted, textAlign: 'center' },
  primaryButton: {
    marginTop: 8,
    backgroundColor: Colors.highlighter,
    borderWidth: 1.5,
    borderColor: Colors.navy,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 12,
  },
  primaryButtonText: { fontSize: 15, fontWeight: '800', color: Colors.navy },
  pressed: { opacity: 0.7 },
});
