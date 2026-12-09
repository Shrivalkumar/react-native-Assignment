import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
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
        <FlatList
          data={categoryProducts}
          keyExtractor={(item) => item.id}
          numColumns={2}
          renderItem={({ item }) => (
            <View style={styles.gridCell}>
              <ProductCard product={item} onAdd={handleAdd} />
            </View>
          )}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <Text style={styles.title}>{category.name}</Text>
              <Text style={styles.meta}>
                {categoryProducts.length} {categoryProducts.length === 1 ? 'item' : 'items'} on the shelf
              </Text>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>Shelf is empty for now</Text>
              <Text style={styles.emptyText}>
                {category.name} is a real category, but nothing is stocked right now. Check back
                after the Monday restock.
              </Text>
            </View>
          }
        />
      ) : (
        <View style={styles.notFound}>
          <Text style={styles.notFoundCode}>404</Text>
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
  listContent: {
    paddingHorizontal: 10,
    paddingVertical: 16,
    flexGrow: 1,
  },
  listHeader: {
    marginBottom: 14,
    paddingHorizontal: 6,
  },
  row: {
    justifyContent: 'flex-start',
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
  },
  gridCell: {
    // Each cell takes half the row; maxWidth keeps a lone last card from stretching.
    flex: 1,
    maxWidth: '50%',
    paddingHorizontal: 6,
    marginBottom: 12,
  },
  emptyState: {
    marginHorizontal: 6,
    alignItems: 'center',
    padding: 24,
    marginTop: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.muted,
    gap: 6,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.navy,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
    color: Colors.muted,
    textAlign: 'center',
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 10,
  },
  notFoundCode: {
    fontSize: 56,
    fontWeight: '900',
    color: Colors.border,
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
