import { StyleSheet, View } from 'react-native';

import { RichBlocks } from '@/components/rich-content/RichBlocks';
import { RichText } from '@/components/rich-content/RichText';
import { AppText } from '@/components/ui/AppText';
import { Disclosure } from '@/components/ui/Disclosure';
import { Money } from '@/features/budget/Money';
import { colors, radius, spacing } from '@/theme/tokens';
import type { AgendaItem, AgendaMeal, TransitLeg } from '@/types/trip';

function TransitLegs({ legs }: { legs: TransitLeg[] }) {
  return (
    <View style={styles.legs} accessibilityLabel="搭乘路線與上下車站">
      {legs.map((leg, index) => {
        const tone = colors.transit[leg.mode];
        return (
          <View key={index} style={[styles.leg, { borderLeftColor: tone.border }]}>
            <AppText size="xs" bold style={{ color: tone.label }}>
              {leg.label}
            </AppText>
            <RichText content={leg.stations} size="sm" />
            <AppText size="xs" tone="muted">
              {leg.note}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

function MealDetails({ meal }: { meal: AgendaMeal }) {
  return (
    <View style={styles.meal}>
      <View style={styles.mealTags}>
        <AppText size="xs" bold tone="accent">
          {meal.type}
        </AppText>
        <Money yen={meal.price} twd={meal.priceTwd} size="sm" bold />
      </View>
      <RichText content={meal.note} size="sm" tone="muted" />
      <RichBlocks blocks={meal.extra} />
    </View>
  );
}

function AgendaRow({ item, color, last }: { item: AgendaItem; color: string; last: boolean }) {
  return (
    <View style={styles.row}>
      {/* The rail: a dot for this step and a line down to the next one. */}
      <View style={styles.rail}>
        <AppText style={{ color }} accessibilityElementsHidden importantForAccessibility="no">
          {item.icon}
        </AppText>
        {last ? null : <View style={[styles.railLine, { backgroundColor: color }]} />}
      </View>
      <View style={styles.event}>
        <AppText bold style={{ color }} accessibilityLabel={`${item.start} 至 ${item.end}`}>
          {item.start} – {item.end}
        </AppText>
        <View style={styles.eventTop}>
          <AppText size="xs" tone="muted">
            {item.kindLabel}
          </AppText>
          <AppText size="xs" tone="faint">
            {item.duration}
          </AppText>
        </View>
        <AppText bold size="lg" accessibilityRole="header">
          {item.title}
        </AppText>
        {item.transit ? <TransitLegs legs={item.transit} /> : null}
        <Disclosure title={item.notes.summary} appearance="plain">
          <RichText content={item.notes.content} size="sm" tone="muted" />
          <AppText size="xs" tone="faint">
            {item.notes.math}
          </AppText>
        </Disclosure>
        {item.meal ? <MealDetails meal={item.meal} /> : null}
        {item.extra ? <RichBlocks blocks={item.extra} /> : null}
      </View>
    </View>
  );
}

interface AgendaTimelineProps {
  items: AgendaItem[];
  /** The day's accent colour, used for times and the rail. */
  color: string;
}

export function AgendaTimeline({ items, color }: AgendaTimelineProps) {
  return (
    <View>
      {items.map((item, index) => (
        <AgendaRow key={`${item.start}-${index}`} item={item} color={color} last={index === items.length - 1} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md },
  rail: { width: 20, alignItems: 'center' },
  railLine: { flex: 1, width: 1, opacity: 0.35, marginVertical: spacing.xs },
  event: { flex: 1, gap: spacing.xs, paddingBottom: spacing.xl },
  eventTop: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  legs: { gap: spacing.sm, marginVertical: spacing.xs },
  leg: {
    borderLeftWidth: 3,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.panelRaised,
    borderTopRightRadius: radius.sm,
    borderBottomRightRadius: radius.sm,
  },
  meal: {
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.sm,
    backgroundColor: colors.panelRaised,
    marginTop: spacing.xs,
  },
  mealTags: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: spacing.sm },
});
