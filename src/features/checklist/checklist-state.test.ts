import type { ChecklistSeed, ChecklistTask } from '@/types/trip';

import {
  buildPayload,
  ChecklistError,
  defaultsOf,
  filterTasks,
  MAX_TASKS,
  mergeTasks,
  migrateTasks,
  parseBackup,
  restoreTasks,
  storageKey,
  validateTasks,
} from './checklist-state';

const old: ChecklistTask = { id: 'booking-10', title: 'old title', note: 'old note', due: 'soon', group: 'booking', done: true };
const fresh: ChecklistTask = { ...old, title: '18:30 dinner', note: 'arrive 18:00', done: false };

function seedOf(tasks: ChecklistTask[], previousDefaults?: ChecklistSeed['previousDefaults']): ChecklistSeed {
  return {
    schema: 1,
    revision: 'test',
    groups: [{ id: 'booking', name: 'Booking', shortName: 'Booking' }],
    tasks,
    previousDefaults,
  };
}

const seed = seedOf([fresh], { 'booking-10': { title: old.title, note: old.note } });

describe('migrateTasks', () => {
  it('refreshes stale defaults but keeps the done flag', () => {
    const [task] = migrateTasks([old], {}, seed).tasks;
    expect(task).toMatchObject({ done: true, title: fresh.title, note: fresh.note });
  });

  it('keeps fields the traveller edited', () => {
    const edited = { ...old, note: 'my reservation number is stored privately' };
    expect(migrateTasks([edited], {}, seed).tasks[0].note).toBe(edited.note);
  });

  it('leaves custom tasks untouched', () => {
    const custom = { ...old, id: 'custom-1', title: 'my task' };
    expect(migrateTasks([custom], {}, seed).tasks[0]).toEqual(custom);
  });

  it('is stable when run again against the same seed', () => {
    expect(migrateTasks([fresh], { defaults: defaultsOf(seed) }, seed).changed).toBe(0);
  });

  it('prefers the defaults stored with the save over the seed history', () => {
    const next = seedOf([{ ...fresh, note: 'next revision' }]);
    expect(migrateTasks([fresh], { defaults: defaultsOf(seed) }, next).tasks[0].note).toBe('next revision');
  });
});

describe('validateTasks', () => {
  const payload = (tasks: unknown[]) => ({ schema: 1, tasks });

  it('accepts a valid payload and trims titles', () => {
    expect(validateTasks(payload([{ ...old, title: '  padded  ' }]), seed)[0].title).toBe('padded');
  });

  it.each([
    ['a wrong schema', { schema: 2, tasks: [] }],
    ['too many tasks', payload(Array.from({ length: MAX_TASKS + 1 }, (_, i) => ({ ...old, id: `t-${i}` })))],
    ['a duplicate id', payload([old, old])],
    ['an unknown group', payload([{ ...old, group: 'nope' }])],
    ['an empty title', payload([{ ...old, title: '   ' }])],
    ['an unsafe id', payload([{ ...old, id: 'a b' }])],
    ['a non-boolean done flag', payload([{ ...old, done: 'yes' }])],
  ])('rejects %s', (_label, data) => {
    expect(() => validateTasks(data, seed)).toThrow(ChecklistError);
  });
});

describe('restoreTasks', () => {
  it('appends tasks introduced by a newer seed and reports the list as dirty', () => {
    const added: ChecklistTask = { ...fresh, id: 'booking-11', title: 'new task' };
    const next = seedOf([fresh, added]);
    const raw = JSON.stringify(buildPayload('trip', seed, [{ ...fresh, done: true }], new Date(0)));
    const restored = restoreTasks(raw, next);
    expect(restored.tasks.map((task) => task.id)).toEqual(['booking-10', 'booking-11']);
    expect(restored.tasks[0].done).toBe(true);
    expect(restored.dirty).toBe(true);
  });

  it('reports an up-to-date save as clean', () => {
    const raw = JSON.stringify(buildPayload('trip', seed, [fresh], new Date(0)));
    expect(restoreTasks(raw, seed).dirty).toBe(false);
  });
});

describe('backups', () => {
  it('explains when a backup is not JSON', () => {
    expect(() => parseBackup('not json', seed)).toThrow('這不是有效的JSON檔案。');
  });

  it('merges by id without dropping existing tasks', () => {
    const custom = { ...old, id: 'custom-1' };
    const merged = mergeTasks([old, custom], [{ ...old, done: false }]);
    expect(merged).toEqual([{ ...old, done: false }, custom]);
  });
});

describe('filterTasks', () => {
  const tasks = [old, { ...fresh, id: 'booking-11', note: 'Tottotto' }];

  it('filters by completion', () => {
    expect(filterTasks(tasks, { mode: 'done', group: 'all', query: '' })).toEqual([old]);
  });

  it('searches title, note and due date case-insensitively', () => {
    expect(filterTasks(tasks, { mode: 'all', group: 'all', query: 'TOTTOTTO' })).toHaveLength(1);
    expect(filterTasks(tasks, { mode: 'all', group: 'all', query: 'soon' })).toHaveLength(2);
  });
});

it('keeps the storage key written by the web guide', () => {
  expect(storageKey('osaka-2026')).toBe('osaka-2026-prepare-checklist-v1');
});
