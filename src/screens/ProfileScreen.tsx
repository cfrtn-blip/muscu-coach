import { useLiveQuery } from 'dexie-react-hooks';
import { Download, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button, Card, EmptyState, Screen, SectionTitle } from '../components/ui';
import {
  addRecoverySession,
  deleteRecoverySession,
  getAllRecoverySessions,
  getAllRunSessions,
  getAllWorkoutSessions,
  updateProfile,
} from '../db/queries';
import { useSettings } from '../hooks/useSettings';
import { deleteAllData, downloadBackupJson, exportBackup, parseBackupFile, restoreBackup } from '../lib/backup';
import { exportRunSessionsCsv, exportWorkoutSessionsCsv } from '../lib/csv';
import { formatDateFr } from '../lib/date';
import type { RecoveryType } from '../types';

export function ProfileScreen() {
  const settings = useSettings();
  const recovery = useLiveQuery(() => getAllRecoverySessions(), []) ?? [];
  const [recType, setRecType] = useState<RecoveryType>('piscine');
  const [recDuration, setRecDuration] = useState('20');
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!settings) return null;
  const profile = settings.profile;

  async function addRecovery() {
    const duration = parseInt(recDuration, 10);
    if (!Number.isFinite(duration) || duration <= 0) return;
    await addRecoverySession({
      type: recType,
      date: new Date().toISOString(),
      durationMinutes: duration,
    });
  }

  async function handleExportJson() {
    const data = await exportBackup();
    downloadBackupJson(data);
  }

  async function handleExportCsv() {
    const [sessions, runs] = await Promise.all([getAllWorkoutSessions(), getAllRunSessions()]);
    exportWorkoutSessionsCsv(sessions);
    exportRunSessionsCsv(runs);
  }

  async function handleImport(file: File) {
    setImportError(null);
    setImportSuccess(false);
    try {
      const data = await parseBackupFile(file);
      const ok = window.confirm(
        'Restaurer cette sauvegarde remplacera TOUTES les données actuelles de l\'application. Continuer ?',
      );
      if (!ok) return;
      await restoreBackup(data);
      setImportSuccess(true);
    } catch (e) {
      setImportError(e instanceof Error ? e.message : 'Erreur inconnue lors de la restauration.');
    }
  }

  async function handleDeleteAll() {
    const ok = window.confirm(
      'Supprimer toutes les séances, courses et récupérations enregistrées ? Cette action est irréversible. Le profil et le planning seront conservés.',
    );
    if (!ok) return;
    const ok2 = window.confirm('Confirme une seconde fois : supprimer définitivement toutes les données ?');
    if (!ok2) return;
    await deleteAllData();
  }

  return (
    <Screen title="Profil">
      <SectionTitle>Mon profil</SectionTitle>
      <Card className="flex flex-col gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-xs text-[var(--text-dim)]">Prénom (facultatif)</span>
          <input
            type="text"
            value={profile.name}
            onChange={(e) => void updateProfile({ name: e.target.value })}
            className="rounded-lg border px-3 py-2"
            style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
          />
        </label>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-xs text-[var(--text-dim)]">Objectif</p>
            <p>{profile.goal}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--text-dim)]">Niveau</p>
            <p className="capitalize">{profile.level}</p>
          </div>
        </div>
        <label className="flex flex-col gap-1">
          <span className="text-xs text-[var(--text-dim)]">Objectif course hebdomadaire (km)</span>
          <input
            type="number"
            value={profile.weeklyRunGoalKm}
            onChange={(e) => void updateProfile({ weeklyRunGoalKm: parseFloat(e.target.value) || 0 })}
            className="rounded-lg border px-3 py-2"
            style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs text-[var(--text-dim)]">Temps de repos par défaut (s)</span>
          <input
            type="number"
            value={profile.defaultRestSeconds}
            onChange={(e) => void updateProfile({ defaultRestSeconds: parseInt(e.target.value, 10) || 60 })}
            className="rounded-lg border px-3 py-2"
            style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
          />
        </label>
        {(
          [
            ['autoStartTimer', 'Démarrer le chronomètre automatiquement'],
            ['soundEnabled', 'Son du chronomètre'],
            ['vibrationEnabled', 'Vibration du chronomètre'],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex items-center justify-between">
            <span className="text-sm">{label}</span>
            <input
              type="checkbox"
              checked={profile[key]}
              onChange={(e) => void updateProfile({ [key]: e.target.checked })}
              className="h-5 w-5"
            />
          </label>
        ))}
      </Card>

      <SectionTitle>Récupération (facultatif)</SectionTitle>
      <Card className="mb-3 flex flex-col gap-3">
        <p className="text-xs text-[var(--text-dim)]">
          Piscine et sauna sont des activités de confort, séparées des statistiques de musculation.
        </p>
        <div className="flex gap-3">
          <select
            value={recType}
            onChange={(e) => setRecType(e.target.value as RecoveryType)}
            className="flex-1 rounded-lg border px-3 py-2"
            style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
          >
            <option value="piscine">Piscine</option>
            <option value="sauna">Sauna</option>
          </select>
          <input
            type="number"
            value={recDuration}
            onChange={(e) => setRecDuration(e.target.value)}
            placeholder="minutes"
            className="w-24 rounded-lg border px-3 py-2"
            style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
          />
        </div>
        <Button variant="secondary" onClick={addRecovery}>
          Enregistrer
        </Button>
      </Card>
      {recovery.length === 0 ? (
        <EmptyState text="Aucune séance de récupération enregistrée." />
      ) : (
        <div className="flex flex-col gap-2">
          {recovery.slice(0, 10).map((r) => (
            <Card key={r.id} className="flex items-center justify-between py-2.5">
              <span className="text-sm capitalize">
                {r.type} · {r.durationMinutes} min
              </span>
              <div className="flex items-center gap-3">
                <span className="text-xs text-[var(--text-dim)]">{formatDateFr(r.date)}</span>
                <button onClick={() => deleteRecoverySession(r.id)} aria-label="Supprimer">
                  <Trash2 size={16} color="var(--danger)" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <SectionTitle>Données</SectionTitle>
      <Card className="flex flex-col gap-2">
        <Button variant="secondary" onClick={handleExportJson}>
          <Download size={16} /> Export JSON (sauvegarde complète)
        </Button>
        <Button variant="secondary" onClick={handleExportCsv}>
          <Download size={16} /> Export CSV (séances + courses)
        </Button>
        <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
          <Upload size={16} /> Restaurer depuis une sauvegarde JSON
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleImport(file);
            e.target.value = '';
          }}
        />
        {importError && <p className="text-sm text-[var(--danger)]">{importError}</p>}
        {importSuccess && <p className="text-sm text-[var(--accent)]">Sauvegarde restaurée avec succès.</p>}
        <Button variant="danger" onClick={handleDeleteAll}>
          <Trash2 size={16} /> Supprimer toutes les données d'entraînement
        </Button>
      </Card>

      <p className="mt-6 text-center text-xs text-[var(--text-dim)]">
        Toutes les données restent sur cet appareil. Aucune connexion internet n'est utilisée.
      </p>
    </Screen>
  );
}
