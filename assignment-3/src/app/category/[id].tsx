import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FloatingCartBar, { FLOATING_BAR_SPACE } from '@/components/FloatingCartBar';
import ProductCard from '@/components/ProductCard';
import { Colors } from '@/constants/colors';
import { describeRequestError } from '@/lib/errors';
import { useCart } from '@/context/CartContext';
import { toCategory, type Category } from '@/types/category';
import { toProduct, type Product } from '@/types/product';
import { supabase, supabaseConfigError } from '@utils/supabase';

type ScreenStatus = 'loading' | 'error' | 'not-found' | 'ready';

// UI-only filler so an odd last card keeps half width. Never stored in the database.
type LayoutCell = { id: string; isLayoutCell: true };
type GridItem = Product | LayoutCell;

const isLayoutCell = (item: GridItem): item is LayoutCell => 'isLayoutCell' in item;

export default function CategoryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const routeId = String(id ?? '');

  const { totalItems } = useCart();
  const [status, setStatus] = useState<ScreenStatus>('loading');
  const [category, setCategory] = useState<Category | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // Bumped by Retry to run the fetch effect again for the same route id.
  const [attempt, setAttempt] = useState(0);

  // Re-runs whenever the route id changes (e.g. switching categories).
  useEffect(() => {
    let isActive = true;

    // Clear the previous category's data so it never flashes on the new screen.
    setStatus('loading');
    setCategory(null);
    setProducts([]);
    setErrorMessage(null);

    const load = async () => {
      if (!supabase) {
        setErrorMessage(supabaseConfigError);
        setStatus('error');
        return;
      }

      // Database ids are positive integers; anything else can't match a category.
      if (!/^\d+$/.test(routeId)) {
        setStatus('not-found');
        return;
      }

      // Category details and its products are independent, so request them together.
      const [categoryResult, productsResult] = await Promise.all([
        supabase.from('category').select('id, name, image').eq('id', routeId).maybeSingle(),
        supabase
          .from('products')
          .select('id, name, image, category_id, quantity, price')
          .eq('category_id', routeId)
          .order('name', { ascending: true }),
      ]);

      if (!isActive) return; // the user already navigated elsewhere

      const requestError = categoryResult.error ?? productsResult.error;
      if (requestError) {
        setErrorMessage(describeRequestError(requestError.message));
        setStatus('error');
        return;
      }

      if (!categoryResult.data) {
        setStatus('not-found');
        return;
      }

      setCategory(toCategory(categoryResult.data));
      setProducts((productsResult.data ?? []).map(toProduct));
      setStatus('ready');
    };

    load();

    return () => {
      isActive = false;
    };
  }, [routeId, attempt]);

  const goHome = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const gridData: GridItem[] =
    products.length % 2 === 1 ? [...products, { id: 'layout-cell', isLayoutCell: true }] : products;

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {status === 'loading' && (
        <View style={styles.centered}>
          <ActivityIndicator color={Colors.navy} size="large" />
          <Text style={styles.mutedText}>Loading products…</Text>
        </View>
      )}

      {status === 'error' && (
        <View style={styles.centered}>
          <Text style={styles.errorTitle}>Couldn&apos;t load this category</Text>
          <Text style={styles.mutedText}>{errorMessage}</Text>
          <View style={styles.actions}>
            {supabase && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Retry loading this category"
                onPress={() => setAttempt((n) => n + 1)}
                style={styles.backButton}>
                <Text style={styles.backButtonText}>Retry</Text>
              </Pressable>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to Home"
              onPress={goHome}
              style={[styles.backButton, styles.secondaryButton]}>
              <Text style={[styles.backButtonText, styles.secondaryButtonText]}>Back to Home</Text>
            </Pressable>
          </View>
        </View>
      )}

      {status === 'not-found' && (
        <View style={styles.centered}>
          <Text style={styles.notFoundCode}>404</Text>
          <Text style={styles.notFoundTitle}>Category not found</Text>
          <Text style={styles.mutedText}>
            We couldn&apos;t find a category with ID &quot;{routeId || 'unknown'}&quot;.
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to Home"
            onPress={goHome}
            style={styles.backButton}>
            <Text style={styles.backButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      )}

      {status === 'ready' && category && (
        <FlatList
          data={gridData}
          keyExtractor={(item) => item.id}
          numColumns={2}
          renderItem={({ item }) =>
            isLayoutCell(item) ? (
              <View style={styles.gridCell} />
            ) : (
              <View style={styles.gridCell}>
                <ProductCard product={item} />
              </View>
            )
          }
          columnWrapperStyle={styles.row}
          contentContainerStyle={[
            styles.listContent,
            // Reserve room so the floating bar never covers the last product.
            totalItems > 0 && { paddingBottom: 16 + FLOATING_BAR_SPACE },
          ]}
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <Text style={styles.title}>{category.name}</Text>
              <Text style={styles.meta}>
                {products.length} {products.length === 1 ? 'item' : 'items'} on the shelf
              </Text>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>Shelf is empty for now</Text>
              <Text style={styles.mutedText}>
                {category.name} is a real category, but nothing is stocked right now. Check back
                after the Monday restock.
              </Text>
            </View>
          }
        />
      )}

      {status === 'ready' && <FloatingCartBar />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 10,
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
    flex: 1,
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
  mutedText: {
    fontSize: 14,
    lineHeight: 20,
    color: Colors.muted,
    textAlign: 'center',
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.danger,
    textAlign: 'center',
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
  backButton: {
    marginTop: 8,
    backgroundColor: Colors.navy,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: Colors.navy,
  },
  secondaryButtonText: {
    color: Colors.navy,
  },
  backButtonText: {
    color: Colors.highlighter,
    fontWeight: '700',
  },
});
