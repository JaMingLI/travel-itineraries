import { Link } from 'expo-router';
import Head from 'expo-router/head';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Screen } from '@/components/ui/Screen';
import { trips } from '@/data/trips';
import { colors, radius, spacing } from '@/theme/tokens';

/** Home: the list of trips. */
export default function TripListScreen() {
  return (
    <Screen topInset>
      <Head>
        <title>我的旅行行程</title>
      </Head>
      <View>
        <AppText size="xs" tone="accent" style={styles.kicker}>
          TRAVEL ITINERARIES
        </AppText>
        <AppText size="xxl" bold accessibilityRole="header">
          把旅行，整理成隨身的行程。
        </AppText>
        <AppText tone="muted">交通、景點、用餐與地圖，出門前與旅途中都能查閱。</AppText>
      </View>

      {trips.map(({ trip, card }) => (
        <Link key={trip.id} href={{ pathname: '/[tripId]', params: { tripId: trip.id } }} asChild>
          <Pressable accessibilityRole="link" style={({ pressed }) => [styles.trip, pressed && styles.pressed]}>
            <AppText size="sm" tone="accent">
              {card.period}
            </AppText>
            <AppText size="xl" bold>
              {trip.title}
            </AppText>
            <AppText tone="muted">{card.description}</AppText>
            <View style={styles.tags}>
              {card.tags.map((tag) => (
                <AppText key={tag} size="xs" tone="muted" style={styles.tag}>
                  {tag}
                </AppText>
              ))}
            </View>
            <AppText tone="accent">開啟完整行程 →</AppText>
          </Pressable>
        </Link>
      ))}

      <AppText size="sm" tone="faint">
        街道圖與即時導航需要網路。
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { letterSpacing: 1.5 },
  trip: {
    gap: spacing.sm,
    padding: spacing.xl,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panelRaised,
  },
  pressed: { opacity: 0.8 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tag: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 2,
  },
});
