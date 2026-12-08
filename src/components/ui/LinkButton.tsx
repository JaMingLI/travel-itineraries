import { Pressable, StyleSheet } from 'react-native';

import { openUrl } from '@/lib/open-url';
import { colors, radius, spacing } from '@/theme/tokens';

import { AppText } from './AppText';

interface LinkButtonProps {
  label: string;
  url: string;
}

/** Pill-shaped external link, used for map and navigation shortcuts. */
export function LinkButton({ label, url }: LinkButtonProps) {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => openUrl(url)}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <AppText size="sm" tone="accent">
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.panelRaised,
  },
  pressed: { opacity: 0.7 },
});
