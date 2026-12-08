import { StyleSheet, View } from 'react-native';

import { RichText } from '@/components/rich-content/RichText';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { PageHeading } from '@/components/ui/PageHeading';
import { Screen } from '@/components/ui/Screen';
import { GuideList } from '@/features/guides/GuideList';
import { useTrip } from '@/features/trip/TripContext';
import { colors, radius, spacing } from '@/theme/tokens';
import type { BudgetBreakdown } from '@/types/trip';

import { Money } from './Money';
import { formatTwd, formatYen } from './currency';

const columns: (keyof BudgetBreakdown)[] = ['transport', 'food', 'tickets', 'total'];

export function BudgetScreen() {
  const { trip, days } = useTrip();
  const page = trip.budget;
  const rate = trip.exchangeRate;
  return (
    <Screen>
      <PageHeading kicker={page.kicker} title={page.title} lead={page.lead} />

      <Card>
        <AppText bold size="lg">
          {page.overviewTitle}
        </AppText>
        <AppText tone="muted" size="sm">
          {page.overviewNote}
        </AppText>
        <View style={styles.kpis}>
          {page.kpis.map((kpi) => (
            <View key={kpi.label} style={styles.kpi}>
              <AppText size="sm" tone="muted">
                {kpi.label}
              </AppText>
              <Money yen={kpi.yen} twd={kpi.twd} size="xl" bold />
              <AppText size="xs" tone="faint">
                {kpi.sub}
              </AppText>
            </View>
          ))}
        </View>
      </Card>

      {/* Per-day amounts are computed from the day data, so they cannot drift from the timeline. */}
      <Card>
        <View style={styles.row}>
          {page.tableHead.map((label) => (
            <AppText key={label} size="xs" tone="accent" bold style={styles.cell}>
              {label}
            </AppText>
          ))}
        </View>
        {days.map((day) => (
          <View key={day.day} style={[styles.row, styles.dayRow]}>
            <AppText size="sm" bold style={styles.cell}>
              Day {day.day}
            </AppText>
            {columns.map((column) => (
              <View key={column} style={styles.cell}>
                <AppText size="sm">{formatYen(day.budget[column])}</AppText>
                <AppText size="xs" tone="faint">
                  {formatTwd(day.budget[column], rate)}
                </AppText>
              </View>
            ))}
          </View>
        ))}
        <View style={styles.note}>
          <RichText content={page.fxNote} size="sm" />
        </View>
      </Card>

      <GuideList guides={page.guides} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  kpis: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  kpi: {
    flexGrow: 1,
    flexBasis: 200,
    padding: spacing.md,
    borderRadius: radius.sm,
    backgroundColor: colors.panelRaised,
  },
  row: { flexDirection: 'row', gap: spacing.xs },
  dayRow: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, paddingTop: spacing.sm },
  cell: { flex: 1 },
  note: { padding: spacing.md, borderRadius: radius.sm, backgroundColor: colors.warnBg },
});
