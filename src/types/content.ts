/**
 * Rich content AST.
 *
 * Trip prose (notes, guides, tables) is stored as data instead of JSX so that
 * an itinerary can be edited without touching components. `RichBlocks` and
 * `RichText` are the only renderers that need to understand these shapes.
 */

/** A run of inline content: plain strings interleaved with marked spans. */
export type Inline =
  | string
  | { t: 'strong' | 'small' | 'em' | 'twd'; c: Inline[] }
  | { t: 'link'; href: string; c: Inline[] }
  | { t: 'br' };

/** Visual treatments carried over from the trip's authoring vocabulary. */
export type BlockVariant =
  | 'note'
  | 'warnbox'
  | 'muted'
  | 'sub'
  | 'card'
  | 'grid-2'
  | 'grid-3'
  | 'meal-budget-strip'
  | 'fx-note'
  | 'timeline-meal-links'
  | 'case-side-note'
  | 'prep-caption'
  | 'alternative-item';

export type Block =
  | { type: 'heading'; level: number; content: Inline[] }
  | { type: 'paragraph'; content: Inline[]; variant?: BlockVariant }
  | { type: 'list'; ordered: boolean; items: Block[][] }
  | { type: 'table'; head: Inline[][]; rows: Inline[][][] }
  | { type: 'details'; summary: Inline[]; children: Block[] }
  | { type: 'box'; variant: BlockVariant; children: Block[] };

/** A collapsible reference topic (flights, eSIM steps, payment tips, ...). */
export interface Guide {
  id: string | null;
  title: string;
  blocks: Block[];
}
