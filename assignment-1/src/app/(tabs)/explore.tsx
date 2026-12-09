import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/colors';

export default function ExploreScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Explore</Text>
        <Text style={styles.body}>
          CampusStore is a browsing app for students. Look through what the campus
          store stocks before you walk over between classes.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Where to find us</Text>
          <Text style={styles.body}>Ground floor, Central Library annexe.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Student tip</Text>
          <Text style={styles.body}>
            Restocks happen every Monday morning — grab lab notebooks early.
          </Text>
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
    padding: 20,
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.navy,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: Colors.muted,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 4,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.ink,
  },
});
