/**
 * Pure checklist state rules: validation, default migration and merging.
 *
 * Kept free of React and storage so the rules that protect a traveller's
 * ticks and private edits can be unit tested directly.
 */
import type { ChecklistSeed, ChecklistTask, TaskDefaults } from '@/types/trip';

export const MAX_TASKS = 500;

const TRACKED_FIELDS = ['title', 'note', 'due', 'group'] as const;
const TASK_ID = /^[a-zA-Z0-9_-]{1,100}$/;

/** The persisted shape. Unchanged from the web guide so existing saves keep loading. */
export interface SavedChecklist {
  schema: 1;
  trip: string;
  savedAt: string;
  /** Seed defaults at the time of saving; lets a later revision tell edits from stale defaults. */
  defaults: Record<string, TaskDefaults>;
  tasks: ChecklistTask[];
}

/** An error whose message is written for the traveller, not the developer. */
export class ChecklistError extends Error {}

/** Storage key per trip. Matches the key the web guide wrote to `localStorage`. */
export function storageKey(tripId: string): string {
  return `${tripId}-prepare-checklist-v1`;
}

export function defaultsOf(seed: ChecklistSeed): Record<string, TaskDefaults> {
  return Object.fromEntries(
    seed.tasks.map((task) => [task.id, { title: task.title, note: task.note, due: task.due, group: task.group }]),
  );
}

/**
 * Bring saved tasks up to the current seed revision.
 *
 * A field is refreshed only while it still equals the default it was saved
 * with; anything the traveller edited, and every `done` flag, is left alone.
 */
export function migrateTasks(
  tasks: ChecklistTask[],
  saved: { defaults?: Record<string, Partial<TaskDefaults>> },
  seed: ChecklistSeed,
): { tasks: ChecklistTask[]; changed: number } {
  const current = new Map(seed.tasks.map((task) => [task.id, task]));
  const previous = saved.defaults ?? seed.previousDefaults ?? {};
  let changed = 0;
  const result = tasks.map((task) => {
    const next = { ...task };
    const fresh = current.get(task.id);
    const old = previous[task.id];
    if (fresh && old) {
      for (const field of TRACKED_FIELDS) {
        if (Object.hasOwn(old, field) && next[field] === old[field] && next[field] !== fresh[field]) {
          next[field] = fresh[field];
          changed++;
        }
      }
    }
    return next;
  });
  return { tasks: result, changed };
}

/** Check untrusted data (storage or an imported backup) and return clean tasks. */
export function validateTasks(data: unknown, seed: ChecklistSeed): ChecklistTask[] {
  const candidate = data as Partial<SavedChecklist> | null;
  if (!candidate || candidate.schema !== 1 || !Array.isArray(candidate.tasks) || candidate.tasks.length > MAX_TASKS) {
    throw new ChecklistError(`備份格式不正確（需要版本1的準備清單，最多${MAX_TASKS}項）。`);
  }
  const groups = new Set(seed.groups.map((group) => group.id));
  const seen = new Set<string>();
  return candidate.tasks.map((task: unknown) => {
    const t = task as Partial<ChecklistTask> | null;
    const valid =
      t &&
      typeof t.id === 'string' &&
      TASK_ID.test(t.id) &&
      !seen.has(t.id) &&
      typeof t.group === 'string' &&
      groups.has(t.group) &&
      typeof t.title === 'string' &&
      t.title.trim().length > 0 &&
      t.title.length <= 300 &&
      typeof t.note === 'string' &&
      t.note.length <= 3000 &&
      typeof t.due === 'string' &&
      t.due.length <= 80 &&
      typeof t.done === 'boolean';
    if (!valid) throw new ChecklistError('備份中有無效或重複事項，沒有匯入任何資料。');
    const clean = t as ChecklistTask;
    seen.add(clean.id);
    return {
      id: clean.id,
      group: clean.group,
      title: clean.title.trim(),
      note: clean.note,
      due: clean.due,
      done: clean.done,
    };
  });
}

/** Fresh, unticked copy of the seed. */
export function seedTasks(seed: ChecklistSeed): ChecklistTask[] {
  return seed.tasks.map((task) => ({ ...task }));
}

/**
 * Rebuild the task list from a stored payload: validate, migrate defaults and
 * append tasks added by a newer seed. `dirty` reports whether it should be re-saved.
 */
export function restoreTasks(raw: string, seed: ChecklistSeed): { tasks: ChecklistTask[]; dirty: boolean } {
  const data = JSON.parse(raw) as SavedChecklist;
  const migrated = migrateTasks(validateTasks(data, seed), data, seed);
  const known = new Set(migrated.tasks.map((task) => task.id));
  const added = seed.tasks.filter((task) => !known.has(task.id)).map((task) => ({ ...task }));
  if (migrated.tasks.length + added.length > MAX_TASKS) throw new ChecklistError('事項超過上限');
  return { tasks: [...migrated.tasks, ...added], dirty: added.length > 0 || migrated.changed > 0 };
}

/** Parse an exported backup into tasks ready to merge. */
export function parseBackup(text: string, seed: ChecklistSeed): ChecklistTask[] {
  let data: SavedChecklist;
  try {
    data = JSON.parse(text);
  } catch {
    throw new ChecklistError('這不是有效的JSON檔案。');
  }
  return migrateTasks(validateTasks(data, seed), data, seed).tasks;
}

/** Imported tasks replace same-id tasks and add new ones; nothing is removed. */
export function mergeTasks(current: ChecklistTask[], imported: ChecklistTask[]): ChecklistTask[] {
  const merged = new Map(current.map((task) => [task.id, task]));
  imported.forEach((task) => merged.set(task.id, task));
  if (merged.size > MAX_TASKS) throw new ChecklistError(`合併後超過${MAX_TASKS}項，無法匯入。`);
  return [...merged.values()];
}

export function buildPayload(tripId: string, seed: ChecklistSeed, tasks: ChecklistTask[], now: Date): SavedChecklist {
  return { schema: 1, trip: tripId, savedAt: now.toISOString(), defaults: defaultsOf(seed), tasks };
}

export interface TaskFilter {
  mode: 'all' | 'todo' | 'done';
  group: string | 'all';
  query: string;
}

export function filterTasks(tasks: ChecklistTask[], filter: TaskFilter): ChecklistTask[] {
  const query = filter.query.trim().toLocaleLowerCase();
  return tasks.filter(
    (task) =>
      (filter.mode === 'all' || task.done === (filter.mode === 'done')) &&
      (filter.group === 'all' || task.group === filter.group) &&
      [task.title, task.note, task.due].join(' ').toLocaleLowerCase().includes(query),
  );
}

/** True while any filter narrows the list; groups are then forced open so matches are visible. */
export function isFiltering(filter: TaskFilter): boolean {
  return filter.mode !== 'all' || filter.group !== 'all' || filter.query.trim().length > 0;
}
