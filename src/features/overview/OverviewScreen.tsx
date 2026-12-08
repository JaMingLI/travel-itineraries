import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { RichText } from '@/components/rich-content/RichText';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { GuideList } from '@/features/guides/GuideList';
import { useTrip } from '@/features/trip/TripContext';
import { colors, radius, spacing } from '@/theme/tokens';
import type { TripTab } from '@/types/trip';

export function OverviewScreen() {
  const { trip, days, selectDay } = useTrip();
  const router = useRouter();
  const page = trip.overview;

  const openTab = (tab: TripTab) => router.navigate({ pathname: `/[tripId]/${tab}`, params: { tripId: trip.id } });

  return (
    <Screen>
      <View style={styles.hero}>
        <AppText size="xs" tone="accent" style={styles.eyebrow}>
          {page.eyebrow}
        </AppText>
        <AppText size="xxl" bold accessibilityRole="header">
          {page.title.join('\n')}
        </AppText>
        <AppText tone="muted">{page.lead.join('\n')}</AppText>
        <View style={styles.chips}>
          {page.chips.map((chip, index) => (
            <View key={index} style={styles.chip}>
              <RichText content={chip} size="sm" />
            </View>
          ))}
        </View>
      </View>

      <View style={styles.grid}>
        {page.actions.map((action) => (
          <Pressable
            key={action.target}
            accessibilityRole="button"
            onPress={() => openTab(action.target)}
            style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
            <AppText size="xs" tone="accent" style={styles.eyebrow}>
              {action.kicker}
            </AppText>
            <AppText size="lg" bold>
              {action.title}
            </AppText>
            <AppText size="sm" tone="muted">
              {action.hint} →
            </AppText>
          </Pressable>
        ))}
      </View>

      <View style={styles.grid}>
        {page.flights.map((flight) => (
          <Card key={flight.label} style={styles.flight}>
            <AppText size="sm" tone="muted">
              {flight.label}
            </AppText>
            <AppText size="lg" bold>
              {flight.route}
            </AppText>
            <AppText>{flight.airports}</AppText>
            <AppText size="xs" tone="faint">
              {flight.note}
            </AppText>
          </Card>
        ))}
      </View>

      <AppText size="xl" bold accessibilityRole="header">
        {page.daysTitle}
      </AppText>
      <View style={styles.grid}>
        {days.map((day) => (
          <Pressable
            key={day.day}
            accessibilityRole="button"
            onPress={() => {
              selectDay(day.day);
              openTab('itinerary');
            }}
            style={({ pressed }) => [styles.day, { borderLeftColor: day.color }, pressed && styles.pressed]}>
            <AppText size="xs" tone="muted">
              DAY {String(day.day).padStart(2, '0')} · {day.date}
            </AppText>
            <AppText bold>{day.title}</AppText>
            <AppText size="sm" tone="muted">
              {day.summary}
            </AppText>
          </Pressable>
        ))}
      </View>

      <GuideList guides={page.guides} />

      <View>
        {trip.footer.map((line) => (
          <AppText key={line} size="xs" tone="faint" style={styles.footer}>
            {line}
          </AppText>
        ))}
      </View>
    </Screen>
  );
}

const tile = {
  flexGrow: 1,
  flexBasis: 240,
  padding: spacing.lg,
  borderRadius: radius.md,
  borderWidth: StyleSheet.hairlineWidth,
  borderColor: colors.line,
  backgroundColor: colors.panel,
} as const;

const styles = StyleSheet.create({
  hero: { gap: spacing.sm, paddingVertical: spacing.md },
  eyebrow: { letterSpacing: 1.5 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  action: { ...tile, backgroundColor: colors.panelRaised },
  flight: { flexGrow: 1, flexBasis: 240, gap: 2 },
  day: { ...tile, borderLeftWidth: 3 },
  pressed: { opacity: 0.7 },
  footer: { textAlign: 'center' },
});
