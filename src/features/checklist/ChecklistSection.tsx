import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Disclosure } from '@/components/ui/Disclosure';
import { confirm, notify } from '@/lib/dialogs';
import { colors, radius, spacing } from '@/theme/tokens';
import type { ChecklistSeed, ChecklistTask } from '@/types/trip';

import { filterTasks, isFiltering, type TaskFilter } from './checklist-state';
import { TaskEditor } from './TaskEditor';
import { type TaskDraft, useChecklist } from './useChecklist';

const modes: { value: TaskFilter['mode']; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'todo', label: '未完成' },
  { value: 'done', label: '已完成' },
];

function Pill({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.pill, active && styles.pillActive]}>
      <AppText size="sm" tone={active ? 'default' : 'muted'}>
        {label}
      </AppText>
    </Pressable>
  );
}

function TaskRow({ task, onToggle, onEdit }: { task: ChecklistTask; onToggle: () => void; onEdit: () => void }) {
  return (
    <View style={styles.task}>
      <View style={styles.taskMain}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: task.done }}
          accessibilityLabel={task.title}
          onPress={onToggle}
          style={styles.check}>
          <View style={[styles.box, task.done && styles.boxDone]}>
            {task.done ? (
              <AppText size="sm" bold>
                ✓
              </AppText>
            ) : null}
          </View>
          <AppText style={[styles.taskTitle, task.done && styles.taskDone]}>{task.title}</AppText>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={`編輯：${task.title}`} onPress={onEdit} hitSlop={8}>
          <AppText size="sm" tone="accent">
            編輯
          </AppText>
        </Pressable>
      </View>
      <View style={styles.taskSub}>
        {task.due ? (
          <AppText size="xs" tone="muted">
            {task.due}
          </AppText>
        ) : null}
        {task.note ? (
          <Disclosure title="說明與備註" appearance="plain">
            <AppText size="sm" tone="muted">
              {task.note}
            </AppText>
          </Disclosure>
        ) : null}
      </View>
    </View>
  );
}

interface ChecklistSectionProps {
  tripId: string;
  seed: ChecklistSeed;
}

/** The interactive pre-departure checklist: tick, edit, add, filter and back up. */
export function ChecklistSection({ tripId, seed }: ChecklistSectionProps) {
  const checklist = useChecklist(tripId, seed);
  const [filter, setFilter] = useState<TaskFilter>({ mode: 'all', group: 'all', query: '' });
  // `undefined`: editor closed. `null`: adding a task. Otherwise: the task being edited.
  const [editing, setEditing] = useState<ChecklistTask | null | undefined>(undefined);

  const { tasks } = checklist;
  const done = tasks.filter((task) => task.done).length;
  const visible = filterTasks(tasks, filter);
  const filtering = isFiltering(filter);

  const submit = async (draft: TaskDraft) => {
    try {
      await checklist.save(editing?.id ?? null, draft);
      setEditing(undefined);
    } catch (error) {
      notify((error as Error).message);
    }
  };

  const runImport = async () => {
    try {
      const pending = await checklist.prepareImport();
      if (!pending) return;
      const ok = await confirm(
        `將合併備份中的 ${pending.count} 項：更新相同事項的內容與勾選狀態、加入新事項，保留現有全部事項。確定匯入？`,
      );
      if (ok) await checklist.applyImport(pending.merged);
    } catch (error) {
      notify(`匯入失敗：${(error as Error).message}`);
    }
  };

  const runExport = () => checklist.exportTasks().catch(() => notify('匯出失敗，請稍後再試。'));

  return (
    <Card>
      <AppText bold>
        已完成 {done} / {tasks.length} 項
      </AppText>
      <View style={styles.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: tasks.length, now: done }}>
        <View style={[styles.fill, { width: `${tasks.length ? (done / tasks.length) * 100 : 0}%` }]} />
      </View>
      <AppText size="xs" style={{ color: checklist.status.error ? colors.danger : colors.faint }}>
        {checklist.status.message}
      </AppText>

      <TextInput
        style={styles.search}
        value={filter.query}
        placeholder="搜尋事項、備註或期限"
        placeholderTextColor={colors.faint}
        accessibilityLabel="搜尋準備事項"
        onChangeText={(query) => setFilter({ ...filter, query })}
      />
      <View style={styles.pills}>
        {modes.map((mode) => (
          <Pill
            key={mode.value}
            label={mode.label}
            active={filter.mode === mode.value}
            onPress={() => setFilter({ ...filter, mode: mode.value })}
          />
        ))}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
        <Pill label="所有分類" active={filter.group === 'all'} onPress={() => setFilter({ ...filter, group: 'all' })} />
        {seed.groups.map((group) => (
          <Pill
            key={group.id}
            label={group.shortName}
            active={filter.group === group.id}
            onPress={() => setFilter({ ...filter, group: group.id })}
          />
        ))}
      </ScrollView>

      <View style={styles.pills}>
        <Pill label="＋ 新增事項" active onPress={() => setEditing(null)} />
        <Pill label="匯出備份" active={false} onPress={runExport} />
        <Pill label="匯入備份" active={false} onPress={runImport} />
      </View>

      {visible.length === 0 ? <AppText tone="muted">沒有符合條件的事項。</AppText> : null}

      {seed.groups.map((group, index) => {
        const all = tasks.filter((task) => task.group === group.id);
        const rows = visible.filter((task) => task.group === group.id);
        if (rows.length === 0) return null;
        return (
          <Disclosure
            // Remount when filtering starts or stops so matching groups open by themselves.
            key={`${group.id}-${filtering}`}
            title={group.name}
            meta={`${all.filter((task) => task.done).length} / ${all.length}`}
            defaultOpen={filtering || index === 0}
            style={styles.group}>
            {rows.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                onToggle={() => checklist.toggle(task.id)}
                onEdit={() => setEditing(task)}
              />
            ))}
          </Disclosure>
        );
      })}

      {editing !== undefined ? (
        <TaskEditor
          heading={editing ? '編輯事項' : '新增事項'}
          initial={
            editing ?? { title: '', note: '', due: '', group: filter.group === 'all' ? 'documents' : filter.group }
          }
          groups={seed.groups}
          onCancel={() => setEditing(undefined)}
          onSubmit={submit}
        />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  track: { height: 6, borderRadius: radius.pill, backgroundColor: colors.line, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.success },
  search: {
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    minHeight: 44,
  },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  pill: {
    minHeight: 36,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
  },
  pillActive: { borderColor: colors.accent, backgroundColor: colors.panelRaised },
  group: { backgroundColor: colors.bg },
  task: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, paddingTop: spacing.sm, gap: spacing.xs },
  taskMain: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  check: { flex: 1, flexDirection: 'row', gap: spacing.md, minHeight: 32 },
  box: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxDone: { backgroundColor: colors.accentStrong, borderColor: colors.accentStrong },
  taskTitle: { flex: 1 },
  taskDone: { color: colors.faint, textDecorationLine: 'line-through' },
  // Indent to line up with the title, past the checkbox.
  taskSub: { paddingLeft: 24 + spacing.md, gap: spacing.xs },
});
