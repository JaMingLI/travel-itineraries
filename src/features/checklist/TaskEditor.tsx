import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors, fontSize, radius, spacing } from '@/theme/tokens';
import type { ChecklistGroup } from '@/types/trip';

import type { TaskDraft } from './useChecklist';

interface TaskEditorProps {
  /** `新增事項` or `編輯事項`. */
  heading: string;
  initial: TaskDraft;
  groups: ChecklistGroup[];
  onCancel: () => void;
  onSubmit: (draft: TaskDraft) => void;
}

/**
 * Modal form for adding or editing a task. Mount it only while editing: the
 * draft is seeded from `initial` once, on mount.
 */
export function TaskEditor({ heading, initial, groups, onCancel, onSubmit }: TaskEditorProps) {
  const [draft, setDraft] = useState(initial);
  const [missingTitle, setMissingTitle] = useState(false);

  const submit = () => {
    const title = draft.title.trim();
    if (!title) {
      setMissingTitle(true);
      return;
    }
    onSubmit({ ...draft, title, due: draft.due.trim() });
  };

  return (
    <Modal transparent animationType="fade" onRequestClose={onCancel}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.backdrop}>
        <View style={styles.sheet}>
          <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
            <AppText size="lg" bold accessibilityRole="header">
              {heading}
            </AppText>

            <AppText size="sm" tone="muted">
              事項名稱
            </AppText>
            <TextInput
              style={styles.input}
              value={draft.title}
              maxLength={300}
              autoFocus
              accessibilityLabel="事項名稱"
              onChangeText={(title) => {
                setMissingTitle(false);
                setDraft({ ...draft, title });
              }}
            />
            {missingTitle ? (
              <AppText size="sm" style={{ color: colors.danger }}>
                請輸入事項名稱
              </AppText>
            ) : null}

            <AppText size="sm" tone="muted">
              期限
            </AppText>
            <TextInput
              style={styles.input}
              value={draft.due}
              maxLength={80}
              accessibilityLabel="期限"
              onChangeText={(due) => setDraft({ ...draft, due })}
            />

            <AppText size="sm" tone="muted">
              分類
            </AppText>
            <View style={styles.groups}>
              {groups.map((group) => {
                const active = group.id === draft.group;
                return (
                  <Pressable
                    key={group.id}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    onPress={() => setDraft({ ...draft, group: group.id })}
                    style={[styles.group, active && styles.groupActive]}>
                    <AppText size="sm" tone={active ? 'default' : 'muted'}>
                      {group.shortName}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>

            <AppText size="sm" tone="muted">
              說明與備註
            </AppText>
            <TextInput
              style={[styles.input, styles.note]}
              value={draft.note}
              maxLength={3000}
              multiline
              accessibilityLabel="說明與備註"
              onChangeText={(note) => setDraft({ ...draft, note })}
            />

            <View style={styles.actions}>
              <Pressable accessibilityRole="button" onPress={onCancel} style={styles.button}>
                <AppText tone="muted">取消</AppText>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={submit} style={[styles.button, styles.primary]}>
                <AppText bold>儲存</AppText>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.lg, backgroundColor: colors.overlay },
  sheet: {
    width: '100%',
    maxWidth: 520,
    maxHeight: '90%',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
  },
  form: { padding: spacing.xl, gap: spacing.sm },
  input: {
    // 16px keeps iOS Safari from zooming the page when the field takes focus.
    fontSize: Math.max(fontSize.md, 16),
    color: colors.text,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 44,
  },
  note: { minHeight: 110, textAlignVertical: 'top' },
  groups: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  group: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  groupActive: { borderColor: colors.accent, backgroundColor: colors.panelRaised },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm, marginTop: spacing.md },
  button: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.lg, borderRadius: radius.sm },
  primary: { backgroundColor: colors.accentStrong },
});
