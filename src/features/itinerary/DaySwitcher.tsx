import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors, radius, spacing } from '@/theme/tokens';

export interface DayOption {
  /** Day number, or `'all'` for the whole-trip view offered by the map. */
  value: number | 'all';
  label: string;
  caption?: string;
  color?: string;
}

interface DaySwitcherProps {
  options: DayOption[];
  selected: number | 'all';
  onSelect: (value: number | 'all') => void;
}

/** Horizontal day picker shared by the itinerary and map tabs. */
export function DaySwitcher({ options, selected, onSelect }: DaySwitcherProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.strip}>
      {options.map((option) => {
        const active = option.value === selected;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(option.value)}
            style={[styles.chip, active && { borderColor: option.color ?? colors.accent, backgroundColor: colors.panelRaised }]}>
            <AppText size="sm" bold tone={active ? 'default' : 'muted'}>
              {option.label}
            </AppText>
            {option.caption ? (
              <AppText size="xs" tone="faint">
                {option.caption}
              </AppText>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  strip: { gap: spacing.sm, paddingVertical: spacing.xs },
  chip: {
    minWidth: 76,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
  },
});
