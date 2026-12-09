import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import { Colors } from '@/constants/colors';
import { categories } from '@/data/categories';
import { products, type Product } from '@/data/products';

export default function CategoryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  // find -> exactly one category (or undefined); filter -> every product linked to it.
  const category = categories.find((item) => item.id === id);
  const categoryProducts = products.filter((product) => product.categoryId === id);

  const handleAdd = (product: Product) => {
    Alert.alert(
      'Cart coming soon',
      `${product.name} (₹${product.price}) can't be added yet — the cart arrives in a later update.`
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {category ? (
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.title}>{category.name}</Text>
          <Text style={styles.meta}>
            {categoryProducts.length} {categoryProducts.length === 1 ? 'item' : 'items'} on the shelf
          </Text>

          <View style={styles.grid}>
            {categoryProducts.map((product) => (
              <View key={product.id} style={styles.gridCell}>
                <ProductCard product={product} onAdd={handleAdd} />
              </View>
            ))}
          </View>
        </ScrollView>
      ) : (
        <View style={styles.notFound}>
          <Text style={styles.notFoundTitle}>Category not found</Text>
          <Text style={styles.notFoundText}>
            We couldn&apos;t find a category with ID &quot;{id ?? 'unknown'}&quot;.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            style={styles.backButton}>
            <Text style={styles.backButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.navy,
  },
  meta: {
    fontSize: 13,
    color: Colors.muted,
    marginTop: 2,
    marginBottom: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridCell: {
    width: '48%',
    marginBottom: 14,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 10,
  },
  notFoundTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.danger,
  },
  notFoundText: {
    fontSize: 14,
    lineHeight: 20,
    color: Colors.muted,
    textAlign: 'center',
  },
  backButton: {
    marginTop: 8,
    backgroundColor: Colors.navy,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  backButtonText: {
    color: Colors.highlighter,
    fontWeight: '700',
  },
});
