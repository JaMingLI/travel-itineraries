import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Disclosure } from '@/components/ui/Disclosure';
import { colors, radius, spacing } from '@/theme/tokens';
import type { Block, Inline } from '@/types/content';

import { RichText } from './RichText';

/** Narrowest a table column may get before the table scrolls sideways. */
const MIN_COLUMN_WIDTH = 104;

function plainText(content: Inline[]): string {
  return content.map((node) => (typeof node === 'string' ? node : 'c' in node ? plainText(node.c) : ' ')).join('');
}

function Table({ head, rows }: Extract<Block, { type: 'table' }>) {
  const columns = Math.max(head.length, ...rows.map((row) => row.length));
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={styles.tableScroll}>
      <View style={[styles.table, { minWidth: columns * MIN_COLUMN_WIDTH }]}>
        {head.length > 0 ? (
          <View style={[styles.row, styles.headRow]}>
            {head.map((cell, index) => (
              <View key={index} style={styles.cell}>
                <RichText content={cell} size="sm" bold tone="accent" />
              </View>
            ))}
          </View>
        ) : null}
        {rows.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {row.map((cell, index) => (
              <View key={index} style={styles.cell}>
                <RichText content={cell} size="sm" />
              </View>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'heading':
      return (
        <RichText
          content={block.content}
          accessibilityRole="header"
          bold
          size={block.level <= 2 ? 'lg' : 'md'}
          style={styles.heading}
        />
      );
    case 'paragraph': {
      const variant = block.variant;
      if (variant === 'note' || variant === 'warnbox' || variant === 'fx-note') {
        return (
          <View style={[styles.note, variant !== 'note' && styles.warn]}>
            <RichText content={block.content} size="sm" />
          </View>
        );
      }
      const quiet = variant === 'muted' || variant === 'sub' || variant === 'case-side-note' || variant === 'prep-caption';
      return <RichText content={block.content} tone={quiet ? 'muted' : 'default'} size={quiet ? 'sm' : 'md'} />;
    }
    case 'list':
      return (
        <View style={styles.list}>
          {block.items.map((item, index) => (
            <View key={index} style={styles.listItem}>
              <AppText tone="muted" style={styles.marker}>
                {block.ordered ? `${index + 1}.` : '•'}
              </AppText>
              <View style={styles.listBody}>
                <RichBlocks blocks={item} />
              </View>
            </View>
          ))}
        </View>
      );
    case 'table':
      return <Table {...block} />;
    case 'details':
      return (
        <Disclosure title={plainText(block.summary)} appearance="plain">
          <RichBlocks blocks={block.children} />
        </Disclosure>
      );
    case 'box': {
      if (block.variant === 'note' || block.variant === 'warnbox') {
        return (
          <View style={[styles.note, block.variant === 'warnbox' && styles.warn]}>
            <RichBlocks blocks={block.children} />
          </View>
        );
      }
      if (block.variant === 'card' || block.variant === 'meal-budget-strip') {
        return (
          <View style={styles.card}>
            <RichBlocks blocks={block.children} />
          </View>
        );
      }
      return (
        <View style={styles.stack}>
          <RichBlocks blocks={block.children} />
        </View>
      );
    }
  }
}

/** Renders a rich content tree. See `types/content.ts` for the vocabulary. */
export function RichBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((block, index) => (
        <BlockView key={index} block={block} />
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  heading: { marginTop: spacing.sm },
  stack: { gap: spacing.sm },
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    backgroundColor: colors.panelRaised,
  },
  note: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.sm,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
    backgroundColor: colors.panelRaised,
  },
  warn: { borderLeftColor: colors.warn, backgroundColor: colors.warnBg },
  list: { gap: spacing.xs },
  listItem: { flexDirection: 'row', gap: spacing.sm },
  marker: { minWidth: 18 },
  listBody: { flex: 1, gap: spacing.xs },
  tableScroll: { flexGrow: 1 },
  table: {
    flex: 1,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  headRow: { backgroundColor: colors.panelRaised, borderTopWidth: 0 },
  cell: { flex: 1, padding: spacing.sm },
});
