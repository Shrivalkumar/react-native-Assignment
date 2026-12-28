import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CategoryCard from '@/components/CategoryCard';
import FloatingCartBar, { FLOATING_BAR_SPACE } from '@/components/FloatingCartBar';
import { Colors } from '@/constants/colors';
import { useCart } from '@/context/CartContext';
import { describeRequestError } from '@/lib/errors';
import { toCategory, type Category } from '@/types/category';
import { supabase, supabaseConfigError } from '@utils/supabase';

export default function HomeScreen() {
  const router = useRouter();
  const { totalItems } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const trimmedQuery = searchQuery.trim();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // Bumped by Retry to run the fetch effect again.
  const [attempt, setAttempt] = useState(0);

  // Fetch categories once per mount.
  useEffect(() => {
    let isActive = true; // set to false on unmount so a late response can't update state

    setLoading(true);
    setErrorMessage(null);

    const loadCategories = async () => {
      if (!supabase) {
        setErrorMessage(supabaseConfigError);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('category')
        .select('id, name, image')
        .order('id', { ascending: true });

      if (!isActive) return;

      if (error) {
        setErrorMessage(describeRequestError(error.message));
        setCategories([]);
      } else {
        setErrorMessage(null);
        setCategories((data ?? []).map(toCategory));
      }
      setLoading(false);
    };

    loadCategories();

    return () => {
      isActive = false;
    };
  }, [attempt]);

  const handleCategoryPress = (category: Category) => {
    router.push({ pathname: '/category/[id]', params: { id: category.id } });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          totalItems > 0 && { paddingBottom: 32 + FLOATING_BAR_SPACE },
        ]}>
        {/* Header: brand on the left, campus location badge on the right */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View style={styles.brandBlock}>
              <Text style={styles.appName} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
                CampusStore
              </Text>
              <Text style={styles.tagline}>Ready for your next class</Text>
            </View>
            <View style={styles.locationBadge}>
              <Text style={styles.locationLabel}>Delivering to</Text>
              <Text style={styles.locationText}>Hostel Block C</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Account"
              hitSlop={6}
              onPress={() => router.push('/profile')}
              style={({ pressed }) => [styles.accountButton, pressed && { opacity: 0.7 }]}>
              <Text style={styles.accountIcon}>👤</Text>
            </Pressable>
          </View>

          <View style={styles.searchRow}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search notebooks, chai, lab coats..."
              placeholderTextColor={Colors.muted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
            />
            {searchQuery.length > 0 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                onPress={() => setSearchQuery('')}
                style={styles.clearButton}>
                <Text style={styles.clearText}>Clear</Text>
              </Pressable>
            )}
          </View>

          {trimmedQuery.length > 0 && (
            <Text style={styles.searchPreview}>Searching for: {trimmedQuery}</Text>
          )}
        </View>

        {/* Category grid rendered from categories fetched from Supabase */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionIntro}>
            Everything you need between lectures, labs and late-night study sessions —
            from stationery and snacks to bottles and room essentials, all from the
            campus store next to the library.
          </Text>

          {loading ? (
            <View style={styles.statusBox}>
              <ActivityIndicator color={Colors.navy} />
              <Text style={styles.statusText}>Loading categories…</Text>
            </View>
          ) : errorMessage ? (
            <View style={[styles.statusBox, styles.errorBox]}>
              <Text style={styles.errorTitle}>Couldn&apos;t load categories</Text>
              <Text style={styles.statusText}>{errorMessage}</Text>
              {supabase && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Retry loading categories"
                  onPress={() => setAttempt((n) => n + 1)}
                  style={styles.retryButton}>
                  <Text style={styles.retryText}>Retry</Text>
                </Pressable>
              )}
            </View>
          ) : categories.length === 0 ? (
            <View style={styles.statusBox}>
              <Text style={styles.statusTitle}>No categories yet</Text>
              <Text style={styles.statusText}>
                The campus store hasn&apos;t added any categories. Check back soon.
              </Text>
            </View>
          ) : (
            <View style={styles.grid}>
              {categories.map((category) => (
                <CategoryCard key={category.id} category={category} onPress={handleCategoryPress} />
              ))}
            </View>
          )}
        </View>

        <View style={styles.noticeCard}>
          <Text style={styles.noticeTitle}>Exam week hours</Text>
          <Text style={styles.noticeText}>Open 8:00 AM – 11:00 PM, Monday to Saturday.</Text>
        </View>
      </ScrollView>

      <FloatingCartBar aboveTabBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  content: {
    paddingBottom: 32,
  },
  header: {
    backgroundColor: Colors.navy,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    gap: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  brandBlock: {
    flex: 1,
    minWidth: 0, // allow shrinking instead of pushing the badge/account button off-screen
  },
  appName: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.highlighter,
  },
  tagline: {
    fontSize: 14,
    color: '#DDE3F0',
    marginTop: 2,
  },
  locationBadge: {
    backgroundColor: Colors.navySoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: 'flex-end',
  },
  accountButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.highlighter,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountIcon: {
    fontSize: 20,
  },
  locationLabel: {
    fontSize: 11,
    color: '#AFC0E6',
  },
  locationText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 12,
    paddingRight: 6,
  },
  searchInput: {
    flex: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: Colors.ink,
  },
  clearButton: {
    backgroundColor: Colors.paper,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  clearText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.navy,
  },
  searchPreview: {
    fontSize: 14,
    color: Colors.highlighter,
    fontWeight: '600',
  },
  statusBox: {
    marginTop: 12,
    padding: 20,
    borderRadius: 16,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    gap: 8,
  },
  errorBox: {
    borderColor: Colors.danger,
    backgroundColor: '#FDECEA',
  },
  retryButton: {
    marginTop: 4,
    backgroundColor: Colors.navy,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 10,
  },
  retryText: {
    color: Colors.highlighter,
    fontWeight: '700',
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.navy,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.danger,
  },
  statusText: {
    fontSize: 14,
    lineHeight: 20,
    color: Colors.muted,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 24,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.ink,
  },
  sectionIntro: {
    fontSize: 15,
    lineHeight: 22,
    color: Colors.muted,
  },
  noticeCard: {
    marginHorizontal: 20,
    marginTop: 20,
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#FFF4D1',
    borderWidth: 1,
    borderColor: Colors.highlighter,
  },
  noticeTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.navy,
  },
  noticeText: {
    fontSize: 14,
    color: Colors.ink,
    marginTop: 4,
  },
});
