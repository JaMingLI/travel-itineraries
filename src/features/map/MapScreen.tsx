import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { RichText } from '@/components/rich-content/RichText';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Disclosure } from '@/components/ui/Disclosure';
import { LinkButton } from '@/components/ui/LinkButton';
import { PageHeading } from '@/components/ui/PageHeading';
import { Screen } from '@/components/ui/Screen';
import { DaySwitcher } from '@/features/itinerary/DaySwitcher';
import { useTrip } from '@/features/trip/TripContext';
import { colors, radius, spacing } from '@/theme/tokens';

import { type MapSelection, stopLabel } from './geo';
import { TripMap } from './TripMap';
import type { StopRef } from './TripMap.types';

const ALL_TRIP_MAP_URL = 'https://www.google.com/maps/search/?api=1&query=Osaka+Kyoto';

export function MapScreen() {
  const { map, selectedDay, selectDay } = useTrip();
  // The whole-trip view is local to this tab; a single day is shared with the itinerary.
  const [showAll, setShowAll] = useState(false);
  const [focus, setFocus] = useState<StopRef | null>(null);
  const [fitRequest, setFitRequest] = useState(0);

  const selection: MapSelection = showAll ? 'all' : selectedDay.day;
  const day = map.days.find((item) => item.day === selectedDay.day) ?? map.days[0];
  const focused = focus ? map.days.find((item) => item.day === focus.day)?.points[focus.index] : undefined;

  const select = (value: MapSelection) => {
    setFocus(null);
    setShowAll(value === 'all');
    if (value !== 'all') selectDay(value);
  };

  // Picking a stop from the whole-trip view drills into that stop's day.
  const selectStop = (stop: StopRef) => {
    setShowAll(false);
    selectDay(stop.day);
    setFocus(stop);
  };

  return (
    <Screen>
      <PageHeading kicker={map.eyebrow} title={map.title} lead={map.lead} />

      <DaySwitcher
        options={[
          { value: 'all', label: '總覽', caption: `${map.days.length} 日` },
          ...map.days.map((item) => ({ value: item.day, label: `Day ${item.day}`, caption: item.date, color: item.color })),
        ]}
        selected={selection}
        onSelect={select}
      />

      <View style={styles.stage}>
        <TripMap data={map} selection={selection} focus={focus} fitRequest={fitRequest} onSelectStop={selectStop} />
      </View>

      <Card>
        <AppText size="xs" tone="accent" style={{ letterSpacing: 1.5 }}>
          {showAll ? map.dates : `DAY ${String(day.day).padStart(2, '0')} · ${day.date}`}
        </AppText>
        <AppText size="lg" bold accessibilityRole="header">
          {showAll ? map.heading : day.title}
        </AppText>

        {focused && focus ? (
          <View style={styles.focus}>
            <AppText size="xs" tone="muted">
              STOP {stopLabel(focus.index)} · DAY {focus.day}
            </AppText>
            <AppText bold>{focused.name}</AppText>
            <LinkButton label="開啟導航 ↗" url={focused.url} />
          </View>
        ) : null}

        {showAll ? null : (
          <View style={styles.stops}>
            {day.points.map((point, index) => {
              const active = focus?.day === day.day && focus.index === index;
              return (
                <Pressable
                  key={`${point.name}-${index}`}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setFocus({ day: day.day, index })}
                  style={[styles.stop, active && styles.stopActive]}>
                  <AppText size="xs" tone="accent" bold>
                    {stopLabel(index)}
                  </AppText>
                  <AppText size="sm" style={styles.stopName}>
                    {point.name}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        )}

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setFocus(null);
              setFitRequest((value) => value + 1);
            }}
            style={styles.fit}>
            <AppText size="sm">⌖ 完整路線</AppText>
          </Pressable>
          <LinkButton
            label={showAll ? '開啟地圖 ↗' : (day.routeLabel ?? '主要交通導航 ↗')}
            url={showAll ? ALL_TRIP_MAP_URL : day.routeUrl}
          />
        </View>
        <AppText size="xs" tone="faint">
          {map.orderNote}
        </AppText>
      </Card>

      <Disclosure title={map.summaryTitle}>
        {map.days.map((item) => (
          <View key={item.day} style={[styles.summary, { borderLeftColor: item.color }]}>
            <AppText bold>{item.cardTitle}</AppText>
            <AppText size="sm" tone="muted">
              {item.cardRoute}
            </AppText>
            <View style={styles.actions}>
              <LinkButton label={item.cardLinkLabel} url={item.cardLinkUrl} />
            </View>
          </View>
        ))}
      </Disclosure>

      <RichText content={map.accuracyNote} size="xs" tone="faint" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  stage: {
    height: 420,
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    backgroundColor: colors.panel,
  },
  focus: { gap: spacing.xs, padding: spacing.md, borderRadius: radius.sm, backgroundColor: colors.panelRaised, alignItems: 'flex-start' },
  stops: { gap: spacing.xs },
  stop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
  },
  stopActive: { borderColor: colors.accent, backgroundColor: colors.panelRaised },
  stopName: { flex: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  fit: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  summary: { borderLeftWidth: 3, paddingLeft: spacing.md, gap: spacing.xs },
});
