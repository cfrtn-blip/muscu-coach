import { useLiveQuery } from 'dexie-react-hooks';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { runWarmup, weeklyRunGoalKm } from '../data/program';
import { addRunSession, deleteRunSession, getAllRunSessions } from '../db/queries';
import { formatDateFr, formatPaceMinPerKm } from '../lib/date';
import { Button, Card, EmptyState, Screen, SectionTitle } from '../components/ui';

export function RunLogger({ onDone }: { onDone: () => void }) {
  const runs = useLiveQuery(() => getAllRunSessions(), []) ?? [];
  const [distance, setDistance] = useState('8');
  const [minutes, setMinutes] = useState('');
  const [seconds, setSeconds] = useState('');
  const [feeling, setFeeling] = useState<'facile' | 'confortable' | 'difficile' | ''>('confortable');
  const [notes, setNotes] = useState('');

  const durationSeconds = (parseInt(minutes || '0', 10) || 0) * 60 + (parseInt(seconds || '0', 10) || 0);
  const distanceKm = parseFloat(distance.replace(',', '.')) || 0;
  const paceLabel = distanceKm > 0 && durationSeconds > 0 ? formatPaceMinPerKm(durationSeconds, distanceKm) : '—';

  async function submit() {
    if (distanceKm <= 0 || durationSeconds <= 0) return;
    await addRunSession({
      date: new Date().toISOString(),
      distanceKm,
      durationSeconds,
      feeling: feeling || null,
      notes: notes.trim() || undefined,
    });
    setMinutes('');
    setSeconds('');
    setNotes('');
    onDone();
  }

  return (
    <Screen title="Course à pied">
      <Card className="mb-4">
        <p className="text-sm text-[var(--text-dim)]">
          Objectif : <strong>{weeklyRunGoalKm} km</strong> par semaine, à allure confortable. Tu
          dois pouvoir parler en courant — l'endurance prime sur la vitesse.
        </p>
      </Card>

      <SectionTitle>Échauffement</SectionTitle>
      <Card className="mb-4">
        <ul className="list-disc pl-5 text-sm text-[var(--text-dim)]">
          {runWarmup.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
      </Card>

      <SectionTitle>Enregistrer une sortie</SectionTitle>
      <Card className="mb-4 flex flex-col gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-xs text-[var(--text-dim)]">Distance (km)</span>
          <input
            type="number"
            inputMode="decimal"
            value={distance}
            onChange={(e) => setDistance(e.target.value)}
            className="rounded-lg border px-3 py-2"
            style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
          />
        </label>
        <div className="flex gap-3">
          <label className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="text-xs text-[var(--text-dim)]">Minutes</span>
            <input
              type="number"
              inputMode="numeric"
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
              className="w-full min-w-0 rounded-lg border px-3 py-2"
              style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
            />
          </label>
          <label className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="text-xs text-[var(--text-dim)]">Secondes</span>
            <input
              type="number"
              inputMode="numeric"
              value={seconds}
              onChange={(e) => setSeconds(e.target.value)}
              className="w-full min-w-0 rounded-lg border px-3 py-2"
              style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
            />
          </label>
        </div>
        <p className="text-sm">
          Allure moyenne : <strong>{paceLabel}</strong>
        </p>
        <label className="flex flex-col gap-1">
          <span className="text-xs text-[var(--text-dim)]">Ressenti</span>
          <select
            value={feeling}
            onChange={(e) => setFeeling(e.target.value as typeof feeling)}
            className="rounded-lg border px-3 py-2"
            style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
          >
            <option value="facile">Facile</option>
            <option value="confortable">Confortable</option>
            <option value="difficile">Difficile</option>
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs text-[var(--text-dim)]">Notes (facultatif)</span>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="rounded-lg border px-3 py-2"
            style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
          />
        </label>
        <Button fullWidth onClick={submit} disabled={distanceKm <= 0 || durationSeconds <= 0}>
          Enregistrer la sortie
        </Button>
      </Card>

      <SectionTitle>Historique</SectionTitle>
      {runs.length === 0 ? (
        <EmptyState text="Aucune sortie enregistrée." />
      ) : (
        <div className="flex flex-col gap-2">
          {runs.map((r) => (
            <Card key={r.id} className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm font-medium">{formatDateFr(r.date)}</p>
                <p className="text-xs text-[var(--text-dim)]">
                  {r.distanceKm} km · {Math.floor(r.durationSeconds / 60)}:
                  {(r.durationSeconds % 60).toString().padStart(2, '0')} ·{' '}
                  {formatPaceMinPerKm(r.durationSeconds, r.distanceKm)}
                </p>
              </div>
              <button onClick={() => deleteRunSession(r.id)}>
                <Trash2 size={18} color="var(--danger)" />
              </button>
            </Card>
          ))}
        </div>
      )}
    </Screen>
  );
}
