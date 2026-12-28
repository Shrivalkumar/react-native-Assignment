import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';
import { lineTotal as lineTotalOf } from '@/context/cartUpdates';
import { formatRupees } from '@/lib/format';
import type { CartItem } from '@/types/cart';

type CartRowProps = {
  item: CartItem;
  onIncrease: (item: CartItem) => void;
  onDecrease: (productId: string) => void;
  onRemove: (productId: string) => void;
};

// Presentational only: it receives a CartItem plus callbacks. All cart logic stays in the provider.
export default function CartRow({ item, onIncrease, onDecrease, onRemove }: CartRowProps) {
  const { product, count } = item;
  const lineTotal = lineTotalOf(item);

  return (
    <View style={styles.row}>
      <View style={styles.imageWrap}>
        <Image source={{ uri: product.image }} style={styles.image} accessibilityLabel={`${product.name} photo`} />
      </View>

      <View style={styles.info}>
        <View style={styles.titleRow}>
          <Text style={styles.name} numberOfLines={2}>
            {product.name}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove ${product.name} from cart`}
            hitSlop={8}
            onPress={() => onRemove(product.id)}
            style={({ pressed }) => [styles.remove, pressed && styles.pressed]}>
            <Text style={styles.removeText}>Remove</Text>
          </Pressable>
        </View>

        {/* Package size (from the catalogue) is separate from the selected count. */}
        <Text style={styles.meta}>
          {product.quantity} · {formatRupees(product.price)} each
        </Text>

        <View style={styles.bottomRow}>
          <View style={styles.stepper}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Decrease ${product.name}`}
              hitSlop={6}
              onPress={() => onDecrease(product.id)}
              style={({ pressed }) => [styles.stepButton, pressed && styles.pressed]}>
              <Text style={styles.stepText}>−</Text>
            </Pressable>
            <Text style={styles.count} accessibilityLabel={`${count} ${product.name} in cart`}>
              {count}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Increase ${product.name}`}
              hitSlop={6}
              onPress={() => onIncrease(item)}
              style={({ pressed }) => [styles.stepButton, pressed && styles.pressed]}>
              <Text style={styles.stepText}>+</Text>
            </Pressable>
          </View>
          <Text style={styles.lineTotal} accessibilityLabel={`Line total ${formatRupees(lineTotal)}`}>
            {formatRupees(lineTotal)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    backgroundColor: Colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  imageWrap: {
    width: 76,
    height: 76,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#E9E4D6',
  },
  image: { width: '100%', height: '100%' },
  info: { flex: 1, gap: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  name: { flex: 1, fontSize: 15, fontWeight: '700', color: Colors.ink },
  remove: { paddingVertical: 2 },
  removeText: { fontSize: 13, fontWeight: '700', color: Colors.danger },
  meta: { fontSize: 13, color: Colors.muted },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.navy,
    overflow: 'hidden',
  },
  stepButton: { width: 30, height: '100%', alignItems: 'center', justifyContent: 'center' },
  stepText: { fontSize: 18, fontWeight: '800', color: Colors.highlighter },
  count: { minWidth: 26, textAlign: 'center', fontSize: 14, fontWeight: '800', color: '#FFFFFF' },
  lineTotal: { fontSize: 16, fontWeight: '800', color: Colors.navy },
  pressed: { opacity: 0.7 },
});
