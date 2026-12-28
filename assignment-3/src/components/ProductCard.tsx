import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';
import { useCart } from '@/context/CartContext';
import type { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, getProductCount } = useCart();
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
        <Text style={styles.quantity}>{product.quantity}</Text>

        <View style={styles.footer}>
          <Text style={styles.price}>₹{product.price}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.name}`}
            onPress={() => addToCart(product)}
            style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}>
            <Text style={styles.addText}>ADD</Text>
          </Pressable>
        </View>
        {/* A11 temporary check: the count read back from the shared cart context. */}
        {count > 0 && <Text style={styles.inCart}>In cart: {count}</Text>}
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
    marginTop: 8,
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
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addButtonPressed: {
    opacity: 0.7,
  },
  inCart: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.navySoft,
    marginTop: 6,
  },
  addText: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.navy,
  },
});
