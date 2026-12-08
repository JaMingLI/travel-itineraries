import { type ReactNode } from 'react';
import { StyleSheet, Text } from 'react-native';

import { AppText, type AppTextProps } from '@/components/ui/AppText';
import { openUrl } from '@/lib/open-url';
import { colors, fontSize } from '@/theme/tokens';
import type { Inline } from '@/types/content';

function renderInline(node: Inline, key: number): ReactNode {
  if (typeof node === 'string') return node;
  switch (node.t) {
    case 'br':
      return '\n';
    case 'link':
      return (
        <Text key={key} accessibilityRole="link" style={styles.link} onPress={() => openUrl(node.href)}>
          {node.c.map(renderInline)}
        </Text>
      );
    case 'strong':
      return (
        <Text key={key} style={styles.strong}>
          {node.c.map(renderInline)}
        </Text>
      );
    case 'em':
      return (
        <Text key={key} style={styles.em}>
          {node.c.map(renderInline)}
        </Text>
      );
    case 'small':
      return (
        <Text key={key} style={styles.small}>
          {node.c.map(renderInline)}
        </Text>
      );
    case 'twd':
      // Converted amounts trail the yen figure; keep them visually secondary.
      return (
        <Text key={key} style={styles.twd}>
          {' '}
          {node.c.map(renderInline)}
        </Text>
      );
  }
}

interface RichTextProps extends AppTextProps {
  content: Inline[];
}

/** Renders an inline run as one `Text` tree so it wraps as a single paragraph. */
export function RichText({ content, ...rest }: RichTextProps) {
  return <AppText {...rest}>{content.map(renderInline)}</AppText>;
}

const styles = StyleSheet.create({
  link: { color: colors.accent, textDecorationLine: 'underline' },
  strong: { fontWeight: '700' },
  em: { fontStyle: 'italic' },
  small: { fontSize: fontSize.sm, color: colors.muted },
  twd: { fontSize: fontSize.xs, color: colors.muted, fontWeight: '400' },
});
