import { useRouter } from 'expo-router';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '@/constants/colors';
import { useCart } from '@/context/CartContext';
import { formatRupees } from '@/lib/format';

// Height of the bar plus its gap. Screens add this to their scroll padding while the bar is
// visible, so the last product can still scroll above it.
export const FLOATING_BAR_SPACE = 88;

type FloatingCartBarProps = {
  // true on screens inside the tab navigator: the bar must sit above the bottom tab bar.
  aboveTabBar?: boolean;
};

// Approximate native bottom tab bar heights (excluding the safe-area inset). On web the
// tabs render at the top, so nothing extra is needed there.
const TAB_BAR_HEIGHT = Platform.select({ ios: 56, android: 80, default: 0 });

export default function FloatingCartBar({ aboveTabBar = false }: FloatingCartBarProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { totalItems, totalAmount } = useCart();

  // Hidden when the basket is empty.
  if (totalItems === 0) return null;

  const bottom = insets.bottom + 12 + (aboveTabBar ? TAB_BAR_HEIGHT : 0);
  const itemsLabel = `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`;

  return (
    <View style={[styles.wrapper, { bottom }]} pointerEvents="box-none">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View cart, ${itemsLabel}, total ${formatRupees(totalAmount)}`}
        onPress={() => router.push('/cart')}
        style={({ pressed }) => [styles.bar, pressed && styles.pressed]}>
        <View>
          <Text style={styles.items}>{itemsLabel}</Text>
          <Text style={styles.amount}>{formatRupees(totalAmount)}</Text>
        </View>
        <View style={styles.cta}>
          <Text style={styles.ctaText}>View Cart</Text>
          <Text style={styles.ctaArrow}>›</Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
  },
  bar: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.navy,
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  pressed: {
    opacity: 0.85,
  },
  items: {
    fontSize: 12,
    fontWeight: '700',
    color: '#AFC0E6',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  amount: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.highlighter,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  ctaText: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.navy,
  },
  ctaArrow: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.navy,
    marginTop: -2,
  },
});
