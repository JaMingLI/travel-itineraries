/**
 * Checklist backup files on iOS and Android.
 * The web counterpart lives in `backup-io.web.ts`; Metro picks the right one.
 */
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export const MAX_BACKUP_BYTES = 1_000_000;

/** Write the backup to the cache folder and hand it to the system share sheet. */
export async function exportBackup(fileName: string, json: string): Promise<void> {
  const file = new File(Paths.cache, fileName);
  file.create({ overwrite: true });
  file.write(json);
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json' });
}

/** Let the traveller pick a backup. Resolves to `null` when they cancel. */
export async function pickBackup(): Promise<string | null> {
  const result = await DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if ((asset.size ?? 0) > MAX_BACKUP_BYTES) throw new Error('檔案超過1MB，請選擇清單匯出的JSON備份。');
  return new File(asset.uri).text();
}
