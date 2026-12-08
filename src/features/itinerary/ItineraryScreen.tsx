import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { RichBlocks } from '@/components/rich-content/RichBlocks';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { PageHeading } from '@/components/ui/PageHeading';
import { Screen } from '@/components/ui/Screen';
import { Money } from '@/features/budget/Money';
import { GuideList } from '@/features/guides/GuideList';
import { useTrip } from '@/features/trip/TripContext';
import { colors, radius, spacing, wideBreakpoint } from '@/theme/tokens';

import { AgendaTimeline } from './AgendaTimeline';
import { DayInfo } from './DayInfo';
import { DaySwitcher } from './DaySwitcher';

export function ItineraryScreen() {
  const { trip, days, selectedDay: day, selectDay } = useTrip();
  const { width } = useWindowDimensions();
  const wide = width >= wideBreakpoint;
  const page = trip.itinerary;

  return (
    <Screen>
      <PageHeading kicker={page.kicker} title={page.title} lead={page.lead} />

      <DaySwitcher
        options={days.map((item) => ({ value: item.day, label: `Day ${item.day}`, caption: item.date, color: item.color }))}
        selected={day.day}
        onSelect={(value) => typeof value === 'number' && selectDay(value)}
      />
      <AppText size="xs" tone="faint">
        {page.transitGuide}
      </AppText>

      <Card style={{ borderLeftWidth: 3, borderLeftColor: day.color }}>
        <AppText size="xs" tone="muted" style={{ letterSpacing: 1 }}>
          DAY {String(day.day).padStart(2, '0')} · {day.date} · {day.tag}
        </AppText>
        <AppText size="xl" bold accessibilityRole="header">
          {day.title}
        </AppText>
        <AppText tone="muted">{day.summary}</AppText>
        <View style={styles.meta}>
          {day.headerMeta.map((item) => (
            <AppText key={item} size="sm" tone="muted" style={styles.metaItem}>
              {item}
            </AppText>
          ))}
        </View>
      </Card>

      <View style={styles.checkpoint}>
        <AppText size="xs" bold tone="accent">
          {day.checkpoint.label}
        </AppText>
        <AppText style={styles.checkpointText}>{day.checkpoint.text}</AppText>
        <AppText size="xs" tone="muted">
          {day.checkpoint.badge}
        </AppText>
      </View>

      <GuideList guides={day.guides} />

      {/* Wide screens put the timeline beside the day's reference cards, as the web guide did. */}
      <View style={wide ? styles.columns : styles.stack}>
        <View style={wide ? styles.main : styles.stack}>
          <View style={styles.foodSummary}>
            <AppText size="sm" tone="muted">
              {day.foodSummary.label}
            </AppText>
            <Money yen={day.foodSummary.yen} twd={day.foodSummary.twd} size="lg" bold />
            <AppText size="xs" tone="faint">
              {day.foodSummary.note}
            </AppText>
          </View>
          {/* `key` resets every open note when the day changes. */}
          <AgendaTimeline key={day.day} items={day.agenda} color={day.color} />
          <RichBlocks blocks={day.afterAgenda} />
        </View>
        <View style={wide ? styles.aside : undefined}>
          <DayInfo key={day.day} day={day} exchangeRate={trip.exchangeRate} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  metaItem: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 2,
  },
  checkpoint: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.sm,
    backgroundColor: colors.panelRaised,
  },
  checkpointText: { flexGrow: 1, flexShrink: 1 },
  stack: { gap: spacing.lg },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xl },
  main: { flex: 3, gap: spacing.lg },
  aside: { flex: 2 },
  foodSummary: {
    padding: spacing.md,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
});
