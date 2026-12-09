import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/colors';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header: brand on the left, campus location badge on the right */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View style={styles.brandBlock}>
              <Text style={styles.appName}>CampusStore</Text>
              <Text style={styles.tagline}>Ready for your next class</Text>
            </View>
            <View style={styles.locationBadge}>
              <Text style={styles.locationLabel}>Delivering to</Text>
              <Text style={styles.locationText}>Hostel Block C</Text>
            </View>
          </View>

          <TextInput
            style={styles.searchInput}
            placeholder="Search notebooks, chai, lab coats..."
            placeholderTextColor={Colors.muted}
          />
        </View>

        {/* Category section (cards arrive in Assignment 2) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionIntro}>
            Everything you need between lectures, labs and late-night study sessions —
            from stationery and snacks to bottles and room essentials, all from the
            campus store next to the library.
          </Text>
        </View>

        <View style={styles.noticeCard}>
          <Text style={styles.noticeTitle}>Exam week hours</Text>
          <Text style={styles.noticeText}>Open 8:00 AM – 11:00 PM, Monday to Saturday.</Text>
        </View>
      </ScrollView>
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
  locationLabel: {
    fontSize: 11,
    color: '#AFC0E6',
  },
  locationText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  searchInput: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: Colors.ink,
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
