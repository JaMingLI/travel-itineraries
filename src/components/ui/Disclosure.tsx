import { type ReactNode, useState } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, spacing } from '@/theme/tokens';

import { AppText } from './AppText';

interface DisclosureProps {
  title: ReactNode;
  /** Shown on the right of the header, e.g. a progress count. */
  meta?: string;
  defaultOpen?: boolean;
  /** `plain` drops the panel chrome for disclosures nested inside a card. */
  appearance?: 'panel' | 'plain';
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/**
 * Collapsible section. Children are not mounted while closed, which keeps the
 * long guide pages cheap to render.
 */
export function Disclosure({ title, meta, defaultOpen = false, appearance = 'panel', style, children }: DisclosureProps) {
  const [open, setOpen] = useState(defaultOpen);
  const plain = appearance === 'plain';
  return (
    <View style={[plain ? styles.plain : styles.panel, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((value) => !value)}
        style={({ pressed }) => [styles.header, plain && styles.plainHeader, pressed && styles.pressed]}>
        <View style={styles.title}>
          {typeof title === 'string' ? (
            <AppText bold size={plain ? 'sm' : 'md'} tone={plain ? 'accent' : 'default'}>
              {title}
            </AppText>
          ) : (
            title
          )}
        </View>
        {meta ? (
          <AppText size="sm" tone="muted">
            {meta}
          </AppText>
        ) : null}
        <AppText tone="muted" size="sm">
          {open ? '▾' : '▸'}
        </AppText>
      </Pressable>
      {open ? <View style={plain ? styles.plainBody : styles.body}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.panel,
    borderColor: colors.line,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  plain: {},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 44,
  },
  plainHeader: { paddingHorizontal: 0, paddingVertical: spacing.xs, minHeight: 32 },
  title: { flex: 1 },
  pressed: { opacity: 0.7 },
  body: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, gap: spacing.md },
  plainBody: { paddingTop: spacing.xs, gap: spacing.sm },
});
