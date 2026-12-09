import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/colors';
import { categories } from '@/data/categories';

export default function CategoryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  // find returns the single matching category, or undefined for an unknown id.
  const category = categories.find((item) => item.id === id);

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {category ? (
        <ScrollView contentContainerStyle={styles.content}>
          <Image source={{ uri: category.image }} style={styles.banner} />
          <Text style={styles.title}>{category.name}</Text>
          <Text style={styles.meta}>Category ID: {category.id}</Text>
          <View style={styles.placeholderCard}>
            <Text style={styles.placeholderTitle}>Products coming next</Text>
            <Text style={styles.placeholderBody}>
              The {category.name} shelf is being stocked. Check back in the next update.
            </Text>
          </View>
        </ScrollView>
      ) : (
        <View style={styles.notFound}>
          <Text style={styles.notFoundTitle}>Category not found</Text>
          <Text style={styles.placeholderText}>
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
    padding: 20,
    gap: 8,
  },
  banner: {
    width: '100%',
    height: 180,
    borderRadius: 16,
    backgroundColor: '#E9E4D6',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.navy,
    marginTop: 8,
  },
  meta: {
    fontSize: 13,
    color: Colors.muted,
  },
  placeholderCard: {
    marginTop: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 4,
  },
  placeholderTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.ink,
  },
  placeholderBody: {
    fontSize: 14,
    lineHeight: 20,
    color: Colors.muted,
  },
  placeholderText: {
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
  backButtonText: {
    color: Colors.highlighter,
    fontWeight: '700',
  },
});
