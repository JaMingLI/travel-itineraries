import { type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, maxContentWidth, spacing } from '@/theme/tokens';

interface ScreenProps {
  children: ReactNode;
  /** Trip tabs sit under a navigation header that already covers the top inset. */
  topInset?: boolean;
}

/** Scrollable page body, centred and width-capped for web and tablets. */
export function Screen({ children, topInset = false }: ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingTop: spacing.lg + (topInset ? insets.top : 0), paddingBottom: spacing.xxl + insets.bottom },
      ]}
      keyboardShouldPersistTaps="handled">
      <View style={styles.inner}>{children}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.lg, alignItems: 'center' },
  inner: { width: '100%', maxWidth: maxContentWidth, gap: spacing.lg },
});
