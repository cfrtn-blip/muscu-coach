import { db } from '../db/db';
import type { BackupData } from '../types';

export async function exportBackup(): Promise<BackupData> {
  const [settings, workoutSessions, runSessions, recoverySessions, progressStates] =
    await Promise.all([
      db.settings.get('settings'),
      db.workoutSessions.toArray(),
      db.runSessions.toArray(),
      db.recoverySessions.toArray(),
      db.progressStates.toArray(),
    ]);

  if (!settings) throw new Error('Paramètres introuvables');

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings,
    workoutSessions,
    runSessions,
    recoverySessions,
    progressStates,
  };
}

export function downloadBackupJson(data: BackupData) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const date = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `muscu-coach-sauvegarde-${date}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function isValidBackup(data: unknown): data is BackupData {
  if (typeof data !== 'object' || data === null) return false;
  const d = data as Record<string, unknown>;
  return (
    d.version === 1 &&
    typeof d.exportedAt === 'string' &&
    typeof d.settings === 'object' &&
    Array.isArray(d.workoutSessions) &&
    Array.isArray(d.runSessions) &&
    Array.isArray(d.recoverySessions) &&
    Array.isArray(d.progressStates)
  );
}

export async function parseBackupFile(file: File): Promise<BackupData> {
  const text = await file.text();
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('Fichier JSON invalide.');
  }
  if (!isValidBackup(data)) {
    throw new Error('Ce fichier ne correspond pas à une sauvegarde Muscu Coach valide.');
  }
  return data;
}

// Remplace entièrement les données locales par celles de la sauvegarde.
export async function restoreBackup(data: BackupData): Promise<void> {
  await db.transaction(
    'rw',
    [db.settings, db.workoutSessions, db.runSessions, db.recoverySessions, db.progressStates],
    async () => {
      await Promise.all([
        db.settings.clear(),
        db.workoutSessions.clear(),
        db.runSessions.clear(),
        db.recoverySessions.clear(),
        db.progressStates.clear(),
      ]);
      await db.settings.put(data.settings);
      if (data.workoutSessions.length) await db.workoutSessions.bulkPut(data.workoutSessions);
      if (data.runSessions.length) await db.runSessions.bulkPut(data.runSessions);
      if (data.recoverySessions.length) await db.recoverySessions.bulkPut(data.recoverySessions);
      if (data.progressStates.length) await db.progressStates.bulkPut(data.progressStates);
    },
  );
}

export async function deleteAllData(): Promise<void> {
  await db.transaction(
    'rw',
    [db.workoutSessions, db.runSessions, db.recoverySessions, db.progressStates],
    async () => {
      await Promise.all([
        db.workoutSessions.clear(),
        db.runSessions.clear(),
        db.recoverySessions.clear(),
        db.progressStates.clear(),
      ]);
    },
  );
}
