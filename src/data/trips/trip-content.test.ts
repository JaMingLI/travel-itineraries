/**
 * Content integrity checks.
 *
 * Trip JSON is cast to its TypeScript types on import, so these tests are what
 * actually guarantees the files match the shapes the screens rely on.
 */
import type { Block, Inline } from '@/types/content';
import type { BudgetBreakdown } from '@/types/trip';

import { trips } from '.';

const KINDS = ['prep', 'move', 'visit', 'meal', 'pause'];
const MODES = ['metro', 'private', 'jr'];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const INLINE_MARKS = ['strong', 'small', 'em', 'twd', 'link', 'br'];
const BLOCK_TYPES = ['heading', 'paragraph', 'list', 'table', 'details', 'box'];

function checkInline(nodes: Inline[]): void {
  for (const node of nodes) {
    if (typeof node === 'string') continue;
    expect(INLINE_MARKS).toContain(node.t);
    if (node.t === 'link') expect(node.href).toMatch(/^(https:\/\/|tel:)/);
    if ('c' in node) checkInline(node.c);
  }
}

function checkBlocks(blocks: Block[]): void {
  for (const block of blocks) {
    expect(BLOCK_TYPES).toContain(block.type);
    if (block.type === 'heading' || block.type === 'paragraph') checkInline(block.content);
    if (block.type === 'list') block.items.forEach(checkBlocks);
    if (block.type === 'table') [block.head, ...block.rows].forEach((row) => row.forEach(checkInline));
    if (block.type === 'details') {
      checkInline(block.summary);
      checkBlocks(block.children);
    }
    if (block.type === 'box') checkBlocks(block.children);
  }
}

function sum(items: BudgetBreakdown[], key: keyof BudgetBreakdown): number {
  return items.reduce((total, item) => total + item[key], 0);
}

describe.each(trips.map((bundle) => [bundle.trip.id, bundle] as const))('trip %s', (_id, { trip, days, map, checklist }) => {
  it('numbers days consecutively from 1', () => {
    expect(days.map((day) => day.day)).toEqual(days.map((_, index) => index + 1));
  });

  it('has a well-formed timeline for every day', () => {
    for (const day of days) {
      expect(day.agenda.length).toBeGreaterThan(0);
      for (const item of day.agenda) {
        expect(KINDS).toContain(item.kind);
        expect(item.start).toMatch(TIME);
        expect(item.end).toMatch(TIME);
        expect(item.title).not.toBe('');
        checkInline(item.notes.content);
        item.transit?.forEach((leg) => {
          expect(MODES).toContain(leg.mode);
          checkInline(leg.stations);
        });
        if (item.meal) {
          checkInline(item.meal.note);
          checkBlocks(item.meal.extra);
        }
        if (item.extra) checkBlocks(item.extra);
      }
    }
  });

  it('keeps each day in chronological order', () => {
    for (const day of days) {
      const starts = day.agenda.map((item) => item.start);
      expect(starts).toEqual([...starts].sort());
    }
  });

  it('has day budgets that add up, and trip totals that match the days', () => {
    for (const { budget } of days) {
      expect(budget.transport + budget.food + budget.tickets).toBe(budget.total);
    }
    const budgets = days.map((day) => day.budget);
    expect(trip.totals).toEqual({
      transport: sum(budgets, 'transport'),
      food: sum(budgets, 'food'),
      tickets: sum(budgets, 'tickets'),
      total: sum(budgets, 'total'),
    });
  });

  it('has valid rich content in every guide and day section', () => {
    const guides = [...trip.overview.guides, ...trip.budget.guides, ...trip.prepare.guides, ...days.flatMap((day) => day.guides)];
    guides.forEach((guide) => checkBlocks(guide.blocks));
    for (const day of days) {
      checkBlocks(day.afterAgenda);
      checkBlocks(day.details.blocks);
      checkInline(day.hours.content);
    }
  });

  it('has a map day with plausible coordinates for every itinerary day', () => {
    expect(map.days.map((day) => day.day)).toEqual(days.map((day) => day.day));
    for (const point of map.days.flatMap((day) => day.points)) {
      expect(Math.abs(point.lat)).toBeLessThanOrEqual(90);
      expect(Math.abs(point.lng)).toBeLessThanOrEqual(180);
      expect(point.url).toMatch(/^https:\/\//);
    }
  });

  it('has a checklist with unique task ids in known groups', () => {
    const groups = new Set(checklist.groups.map((group) => group.id));
    const ids = checklist.tasks.map((task) => task.id);
    expect(new Set(ids).size).toBe(ids.length);
    checklist.tasks.forEach((task) => expect(groups).toContain(task.group));
  });
});

// Figures quoted in the README; update both together when the plan changes.
it('osaka-2026 keeps its 111 timeline steps and ¥143,300 known total', () => {
  const osaka = trips.find((bundle) => bundle.trip.id === 'osaka-2026')!;
  expect(osaka.days.flatMap((day) => day.agenda)).toHaveLength(111);
  expect(osaka.trip.totals.total).toBe(143300);
});
