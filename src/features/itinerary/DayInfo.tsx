import { StyleSheet, View } from 'react-native';

import { RichBlocks } from '@/components/rich-content/RichBlocks';
import { RichText } from '@/components/rich-content/RichText';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Disclosure } from '@/components/ui/Disclosure';
import { LinkButton } from '@/components/ui/LinkButton';
import { formatTwd, formatYen } from '@/features/budget/currency';
import { colors, spacing } from '@/theme/tokens';
import type { BudgetBreakdown, TripDay } from '@/types/trip';

const budgetRows: { key: Exclude<keyof BudgetBreakdown, 'total'>; label: string }[] = [
  { key: 'transport', label: '交通' },
  { key: 'food', label: '餐飲' },
  { key: 'tickets', label: '門票' },
];

function SectionLabel({ label, title }: { label: string; title: string }) {
  return (
    <View>
      <AppText size="xs" tone="accent" style={{ letterSpacing: 1.5 }}>
        {label}
      </AppText>
      <AppText bold size="lg" accessibilityRole="header">
        {title}
      </AppText>
    </View>
  );
}

/** Opening hours, places, budget and reminders that accompany a day's timeline. */
export function DayInfo({ day, exchangeRate }: { day: TripDay; exchangeRate: number }) {
  return (
    <View style={styles.stack}>
      <Card>
        <SectionLabel label={day.hours.label} title={day.hours.title} />
        <RichText content={day.hours.content} size="sm" />
      </Card>

      <Card>
        <SectionLabel label={day.places.label} title={day.places.title} />
        <View style={styles.links}>
          {day.places.items.map((place) => (
            <LinkButton key={place.name} label={`📍 ${place.name}`} url={place.url} />
          ))}
        </View>
        {day.places.routes.map((route) => (
          <LinkButton key={route.url} label={route.label} url={route.url} />
        ))}
      </Card>

      <Card>
        <SectionLabel label={day.money.label} title={day.money.title} />
        <AppText size="xl" bold>
          {formatYen(day.budget.total)}
          <AppText size="xs" tone="muted">
            {' '}
            {formatTwd(day.budget.total, exchangeRate)}
          </AppText>
        </AppText>
        {budgetRows.map((row) => (
          <View key={row.key} style={styles.budgetRow}>
            <AppText tone="muted">{row.label}</AppText>
            <AppText>
              {formatYen(day.budget[row.key])}
              <AppText size="xs" tone="muted">
                {' '}
                {formatTwd(day.budget[row.key], exchangeRate)}
              </AppText>
            </AppText>
          </View>
        ))}
        {day.money.notes.map((note, index) => (
          <RichText key={index} content={note} size="sm" tone="muted" />
        ))}
      </Card>

      <Disclosure title={day.details.title}>
        <RichBlocks blocks={day.details.blocks} />
      </Disclosure>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  budgetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    paddingTop: spacing.sm,
  },
});
