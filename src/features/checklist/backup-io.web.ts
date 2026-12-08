/** Checklist backup files in the browser: a download to export, a file input to import. */
import * as DocumentPicker from 'expo-document-picker';

export const MAX_BACKUP_BYTES = 1_000_000;

export async function exportBackup(fileName: string, json: string): Promise<void> {
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  // Safari may still be reading the blob when click() returns.
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export async function pickBackup(): Promise<string | null> {
  const result = await DocumentPicker.getDocumentAsync({ type: 'application/json' });
  if (result.canceled) return null;
  const file = result.assets[0].file;
  if (!file) return null;
  if (file.size > MAX_BACKUP_BYTES) throw new Error('檔案超過1MB，請選擇清單匯出的JSON備份。');
  return file.text();
}
