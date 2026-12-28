import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';
import { useCart } from '@/context/CartContext';
import type { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, decrementQuantity, getProductCount } = useCart();
  // Read straight from the shared cart; there is no local count state to drift out of sync.
  const count = getProductCount(product.id);

  return (
    <View style={styles.card}>
      <View style={styles.imageWrap}>
        <Image
          source={{ uri: product.image }}
          style={styles.image}
          accessibilityLabel={`${product.name} photo`}
        />
      </View>

      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        {/* Package size from the catalogue, not the selected count. */}
        <Text style={styles.quantity}>{product.quantity}</Text>

        <View style={styles.footer}>
          <Text style={styles.price}>₹{product.price}</Text>

          {count === 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Add ${product.name}`}
              hitSlop={6}
              onPress={() => addToCart(product)}
              style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}>
              <Text style={styles.addText}>ADD</Text>
            </Pressable>
          ) : (
            <View style={styles.stepper}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Decrease ${product.name}`}
                hitSlop={6}
                onPress={() => decrementQuantity(product.id)}
                style={({ pressed }) => [styles.stepButton, pressed && styles.pressed]}>
                <Text style={styles.stepText}>−</Text>
              </Pressable>
              <Text
                style={styles.count}
                accessibilityLabel={`${count} ${product.name} in cart`}
                accessibilityLiveRegion="polite">
                {count}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Increase ${product.name}`}
                hitSlop={6}
                onPress={() => addToCart(product)}
                style={({ pressed }) => [styles.stepButton, pressed && styles.pressed]}>
                <Text style={styles.stepText}>+</Text>
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  imageWrap: {
    height: 120,
    backgroundColor: '#E9E4D6',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  body: {
    padding: 12,
    gap: 4,
    flex: 1,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.ink,
    minHeight: 38, // reserve two lines so cards in a row line up
  },
  quantity: {
    fontSize: 12,
    color: Colors.muted,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap', // on a very narrow card the controls drop below the price instead of overflowing
    rowGap: 6,
    marginTop: 'auto',
    paddingTop: 8,
  },
  price: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.navy,
  },
  addButton: {
    borderWidth: 1.5,
    borderColor: Colors.navy,
    backgroundColor: Colors.highlighter,
    minWidth: 76,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  pressed: {
    opacity: 0.7,
  },
  addText: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.navy,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 76,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.navy,
    overflow: 'hidden',
  },
  stepButton: {
    width: 26,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.highlighter,
  },
  count: {
    minWidth: 24,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
