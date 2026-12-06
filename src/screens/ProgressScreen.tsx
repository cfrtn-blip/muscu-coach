import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button, Card, EmptyState, Screen, SectionTitle } from '../components/ui';
import { getExerciseById } from '../data/exercises';
import { getActiveWorkoutSession, getAllRunSessions, getAllWorkoutSessions, reopenWorkoutSession } from '../db/queries';
import { formatDateFr, isWithinRange, type TimeRange } from '../lib/date';
import { sessionTypeMeta } from '../lib/sessionTypeMeta';
import {
  exerciseHistory,
  paceSecondsPerKm,
  personalRecords,
  sessionVolumeKg,
} from '../lib/stats';

const ranges: { key: TimeRange; label: string }[] = [
  { key: '1m', label: '1 mois' },
  { key: '3m', label: '3 mois' },
  { key: '6m', label: '6 mois' },
  { key: 'all', label: 'Tout' },
];

const chartColors = { grid: '#242d38', text: '#8b96a3' };

interface Props {
  onResumeSession: () => void;
}

export function ProgressScreen({ onResumeSession }: Props) {
  const allSessions = useLiveQuery(() => getAllWorkoutSessions(), []) ?? [];
  const allRuns = useLiveQuery(() => getAllRunSessions(), []) ?? [];
  const activeSession = useLiveQuery(() => getActiveWorkoutSession(), []);
  const [range, setRange] = useState<TimeRange>('3m');
  const [exerciseId, setExerciseId] = useState<string | null>(null);

  async function resume(sessionId: string) {
    if (activeSession && activeSession.id !== sessionId) {
      const ok = window.confirm(
        `Une séance ${sessionTypeMeta[activeSession.sessionType].label} est déjà en cours. L'abandonner pour reprendre celle-ci à la place ?`,
      );
      if (!ok) return;
    }
    await reopenWorkoutSession(sessionId);
    onResumeSession();
  }

  const completed = allSessions.filter((s) => s.status === 'completed');
  const filteredSessions = completed.filter((s) => isWithinRange(s.startedAt, range));
  const filteredRuns = allRuns.filter((r) => isWithinRange(r.date, range));

  const exercisesWithHistory = useMemo(() => {
    const ids = new Set<string>();
    for (const s of completed) for (const set of s.sets) if (!set.isWarmup) ids.add(set.exerciseId);
    return [...ids].map((id) => getExerciseById(id)).filter((e) => e !== undefined);
  }, [completed]);

  const activeExerciseId = exerciseId ?? exercisesWithHistory[0]?.id ?? null;
  const history = activeExerciseId ? exerciseHistory(filteredSessions, activeExerciseId, range) : [];

  const sessionVolumeData = filteredSessions
    .slice()
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt))
    .map((s) => ({
      date: formatDateFr(s.startedAt),
      volume: Math.round(sessionVolumeKg(s)),
      type: s.sessionType,
    }));

  const runData = filteredRuns
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((r) => ({
      date: formatDateFr(r.date),
      distance: r.distanceKm,
      paceMin: Math.round((paceSecondsPerKm(r) / 60) * 10) / 10,
    }));

  const records = personalRecords(completed);

  const muscleVolume = useMemo(() => {
    const totals = new Map<string, number>();
    for (const s of filteredSessions) {
      for (const set of s.sets) {
        if (set.isWarmup || set.weightKg === null) continue;
        const ex = getExerciseById(set.exerciseId);
        if (!ex) continue;
        for (const m of ex.primaryMuscles) {
          totals.set(m, (totals.get(m) ?? 0) + set.weightKg * set.reps);
        }
      }
    }
    return [...totals.entries()].map(([muscle, volume]) => ({ muscle, volume: Math.round(volume) }));
  }, [filteredSessions]);

  return (
    <Screen title="Progression">
      <div className="mb-4 flex gap-2 overflow-x-auto">
        {ranges.map((r) => (
          <button
            key={r.key}
            onClick={() => setRange(r.key)}
            className="rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap"
            style={{
              background: range === r.key ? 'var(--accent)' : 'var(--bg-card)',
              color: range === r.key ? 'black' : 'var(--text-dim)',
            }}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Card className="text-center">
          <p className="text-2xl font-bold">{filteredSessions.length}</p>
          <p className="text-xs text-[var(--text-dim)]">séances</p>
        </Card>
        <Card className="text-center">
          <p className="text-2xl font-bold">
            {Math.round(filteredSessions.reduce((sum, s) => sum + sessionVolumeKg(s), 0)).toLocaleString('fr-FR')}
          </p>
          <p className="text-xs text-[var(--text-dim)]">kg soulevés</p>
        </Card>
        <Card className="text-center">
          <p className="text-2xl font-bold">
            {filteredRuns.reduce((sum, r) => sum + r.distanceKm, 0).toFixed(1)}
          </p>
          <p className="text-xs text-[var(--text-dim)]">km courus</p>
        </Card>
      </div>

      <SectionTitle>Charge par exercice</SectionTitle>
      {exercisesWithHistory.length === 0 ? (
        <EmptyState text="Termine une séance pour voir apparaître ta progression ici." />
      ) : (
        <>
          <select
            value={activeExerciseId ?? ''}
            onChange={(e) => setExerciseId(e.target.value)}
            className="mb-2 w-full rounded-lg border px-3 py-2 text-sm"
            style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
          >
            {exercisesWithHistory.map((e) => (
              <option key={e!.id} value={e!.id}>
                {e!.name}
              </option>
            ))}
          </select>
          <Card>
            {history.length === 0 ? (
              <EmptyState text="Pas encore d'historique sur cette période." />
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={history}>
                  <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(v) => formatDateFr(v)}
                    stroke={chartColors.text}
                    fontSize={11}
                  />
                  <YAxis stroke={chartColors.text} fontSize={11} width={30} />
                  <Tooltip
                    labelFormatter={(v) => formatDateFr(String(v))}
                    contentStyle={{ background: 'var(--bg-elevated)', border: 'none', borderRadius: 8 }}
                  />
                  <Line type="monotone" dataKey="maxWeightKg" name="Poids max (kg)" stroke="var(--accent)" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </Card>
        </>
      )}

      <SectionTitle>Volume par séance</SectionTitle>
      <Card>
        {sessionVolumeData.length === 0 ? (
          <EmptyState text="Aucune séance sur cette période." />
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={sessionVolumeData}>
              <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" />
              <XAxis dataKey="date" stroke={chartColors.text} fontSize={11} />
              <YAxis stroke={chartColors.text} fontSize={11} width={30} />
              <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: 'none', borderRadius: 8 }} />
              <Bar dataKey="volume" name="Volume (kg)" fill="var(--accent)" radius={4} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>

      <SectionTitle>Volume par groupe musculaire</SectionTitle>
      <Card>
        {muscleVolume.length === 0 ? (
          <EmptyState text="Aucune donnée sur cette période." />
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={muscleVolume} layout="vertical">
              <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" />
              <XAxis type="number" stroke={chartColors.text} fontSize={11} />
              <YAxis dataKey="muscle" type="category" stroke={chartColors.text} fontSize={11} width={80} />
              <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: 'none', borderRadius: 8 }} />
              <Bar dataKey="volume" fill="var(--pull)" radius={4} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>

      <SectionTitle>Évolution course à pied</SectionTitle>
      <Card>
        {runData.length === 0 ? (
          <EmptyState text="Aucune sortie sur cette période." />
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={runData}>
              <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" />
              <XAxis dataKey="date" stroke={chartColors.text} fontSize={11} />
              <YAxis stroke={chartColors.text} fontSize={11} width={30} />
              <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: 'none', borderRadius: 8 }} />
              <Line type="monotone" dataKey="distance" name="Distance (km)" stroke="var(--run)" strokeWidth={2} dot />
            </LineChart>
          </ResponsiveContainer>
        )}
      </Card>

      <SectionTitle>Records personnels</SectionTitle>
      {records.length === 0 ? (
        <EmptyState text="Pas encore de record enregistré." />
      ) : (
        <div className="flex flex-col gap-2">
          {records.map((r) => (
            <Card key={r.exerciseId} className="flex items-center justify-between py-3">
              <span className="text-sm">{r.exerciseName}</span>
              <span className="font-semibold">
                {r.bestWeightKg !== null ? `${r.bestWeightKg} kg × ${r.bestWeightReps}` : `${r.bestWeightReps} reps`}
              </span>
            </Card>
          ))}
        </div>
      )}

      <SectionTitle>Historique des séances</SectionTitle>
      {filteredSessions.length === 0 ? (
        <EmptyState text="Aucune séance sur cette période." />
      ) : (
        <div className="flex flex-col gap-2">
          {filteredSessions
            .slice()
            .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
            .map((s) => (
              <Card key={s.id} className="py-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold" style={{ color: sessionTypeMeta[s.sessionType].color }}>
                    {sessionTypeMeta[s.sessionType].label}
                  </span>
                  <span className="text-xs text-[var(--text-dim)]">{formatDateFr(s.startedAt)}</span>
                </div>
                <p className="mt-1 text-xs text-[var(--text-dim)]">
                  {Math.round(sessionVolumeKg(s)).toLocaleString('fr-FR')} kg ·{' '}
                  {s.finishedAt
                    ? `${Math.round((new Date(s.finishedAt).getTime() - new Date(s.startedAt).getTime()) / 60000)} min`
                    : '—'}
                </p>
                <Button variant="ghost" className="mt-2 px-0 text-xs" onClick={() => resume(s.id)}>
                  Reprendre / modifier cette séance
                </Button>
              </Card>
            ))}
        </div>
      )}
    </Screen>
  );
}
