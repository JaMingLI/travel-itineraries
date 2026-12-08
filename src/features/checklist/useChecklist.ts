import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { ChecklistSeed, ChecklistTask } from '@/types/trip';

import { exportBackup, pickBackup } from './backup-io';
import {
  buildPayload,
  ChecklistError,
  MAX_TASKS,
  mergeTasks,
  parseBackup,
  restoreTasks,
  seedTasks,
  storageKey,
} from './checklist-state';

export interface SaveStatus {
  message: string;
  error: boolean;
}

export type TaskDraft = Pick<ChecklistTask, 'title' | 'note' | 'due' | 'group'>;

function savedAt(date: Date): string {
  return `已儲存於此裝置 · ${date.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' })}`;
}

function newTaskId(): string {
  return `custom-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/** Owns one trip's checklist: loads it, persists every change and handles backups. */
export function useChecklist(tripId: string, seed: ChecklistSeed) {
  const [tasks, setTasks] = useState<ChecklistTask[]>(() => seedTasks(seed));
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<SaveStatus>({ message: '', error: false });
  // Mirrors `tasks` so callbacks can read the latest list without re-subscribing.
  const latest = useRef(tasks);

  const persist = useCallback(
    async (next: ChecklistTask[]) => {
      latest.current = next;
      setTasks(next);
      try {
        const now = new Date();
        await AsyncStorage.setItem(storageKey(tripId), JSON.stringify(buildPayload(tripId, seed, next, now)));
        setStatus({ message: savedAt(now), error: false });
      } catch {
        setStatus({ message: '無法儲存：目前變更僅暫存於本頁，請先匯出備份。', error: true });
      }
    },
    [tripId, seed],
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(storageKey(tripId));
        if (cancelled || !raw) return;
        const restored = restoreTasks(raw, seed);
        latest.current = restored.tasks;
        setTasks(restored.tasks);
        if (restored.dirty) await persist(restored.tasks);
        else setStatus({ message: savedAt(new Date(JSON.parse(raw).savedAt)), error: false });
      } catch {
        // Unreadable saves are left untouched in storage; the list starts from the seed.
        if (!cancelled) setStatus({ message: '已儲存的清單無法讀取，暫以預設清單顯示。', error: true });
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [tripId, seed, persist]);

  const toggle = useCallback(
    (id: string) => persist(latest.current.map((task) => (task.id === id ? { ...task, done: !task.done } : task))),
    [persist],
  );

  /** Update the task with `id`, or add a new one when `id` is null. */
  const save = useCallback(
    (id: string | null, draft: TaskDraft) => {
      const current = latest.current;
      if (id) return persist(current.map((task) => (task.id === id ? { ...task, ...draft } : task)));
      if (current.length >= MAX_TASKS) throw new ChecklistError(`清單目前最多支援${MAX_TASKS}項，無法再新增。請先匯出備份。`);
      return persist([...current, { id: newTaskId(), done: false, ...draft }]);
    },
    [persist],
  );

  const exportTasks = useCallback(() => {
    const now = new Date();
    // sv-SE formats as YYYY-MM-DD; the date is the traveller's home date.
    const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Taipei' }).format(now);
    const json = JSON.stringify(buildPayload(tripId, seed, latest.current, now), null, 2);
    return exportBackup(`${tripId}-checklist-${day}.json`, json);
  }, [tripId, seed]);

  /** Read a backup and return the merged list, without applying it yet. */
  const prepareImport = useCallback(async () => {
    const text = await pickBackup();
    if (text === null) return null;
    const imported = parseBackup(text, seed);
    return { count: imported.length, merged: mergeTasks(latest.current, imported) };
  }, [seed]);

  return { tasks, ready, status, toggle, save, exportTasks, prepareImport, applyImport: persist };
}
