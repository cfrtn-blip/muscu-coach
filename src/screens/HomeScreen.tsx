import { useLiveQuery } from 'dexie-react-hooks';
import { Play } from 'lucide-react';
import { getTemplateBySessionType, weekdayLabels } from '../data/program';
import { db } from '../db/db';
import { useSettings } from '../hooks/useSettings';
import { formatDateFr } from '../lib/date';
import { getNextUpcomingSlot } from '../lib/schedule';
import { sessionTypeMeta } from '../lib/sessionTypeMeta';
import {
  personalRecords,
  weeklyRunningKm,
  weeklyTotalVolumeKg,
  weeklyVolumeByMuscle,
} from '../lib/stats';
import { Button, Card, EmptyState, Screen, SectionTitle } from '../components/ui';
import type { SessionType } from '../types';

interface Props {
  onStartSession: (type: SessionType) => void;
}

export function HomeScreen({ onStartSession }: Props) {
  const settings = useSettings();
  const workoutSessions = useLiveQuery(() => db.workoutSessions.toArray(), []) ?? [];
  const runSessions = useLiveQuery(() => db.runSessions.toArray(), []) ?? [];

  if (!settings) return null;

  const completed = workoutSessions.filter((s) => s.status === 'completed');
  const upcoming = getNextUpcomingSlot(settings.schedule);
  const weeklyVolume = weeklyTotalVolumeKg(completed);
  const weeklyKm = weeklyRunningKm(runSessions);
  const volumeByMuscle = weeklyVolumeByMuscle(completed);
  const records = personalRecords(completed).slice(0, 3);
  const lastSession = [...completed].sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0];

  const today = new Date();
  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - today.getDay() + 1 + i); // lundi -> dimanche
    return d;
  });

  return (
    <Screen title="Accueil">
      {upcoming && (
        <Card className="mb-4" style={{ borderColor: sessionTypeMeta[upcoming.slot.sessionType].color }}>
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-dim)]">
            {upcoming.isToday ? "Aujourd'hui" : formatDateFr(upcoming.date.toISOString())}
          </p>
          <div className="mt-1 flex items-center justify-between">
            <div>
              <p className="text-lg font-semibold" style={{ color: sessionTypeMeta[upcoming.slot.sessionType].color }}>
                {sessionTypeMeta[upcoming.slot.sessionType].label}
              </p>
              {upcoming.slot.sessionType !== 'course' && (
                <p className="text-sm text-[var(--text-dim)]">
                  {getTemplateBySessionType(upcoming.slot.sessionType)?.estimatedTotalMinutes} min
                </p>
              )}
            </div>
            {upcoming.slot.sessionType !== 'course' ? (
              <Button onClick={() => onStartSession(upcoming.slot.sessionType)}>
                <Play size={18} /> Démarrer
              </Button>
            ) : (
              <Button onClick={() => onStartSession('course')} variant="secondary">
                Enregistrer une course
              </Button>
            )}
          </div>
        </Card>
      )}

      <SectionTitle>Cette semaine</SectionTitle>
      <div className="flex justify-between gap-1">
        {weekDates.map((d) => {
          const weekday = d.getDay();
          const slot = settings.schedule.find((s) => s.weekday === weekday);
          const isToday = d.toDateString() === today.toDateString();
          return (
            <div key={d.toISOString()} className="flex flex-1 flex-col items-center gap-1">
              <span className="text-[11px] text-[var(--text-dim)]">{weekdayLabels[weekday]}</span>
              <div
                className="flex h-9 w-9 items-center justify-center rounded-full text-[11px] font-semibold"
                style={{
                  background: slot ? `${sessionTypeMeta[slot.sessionType].color}22` : 'transparent',
                  color: slot ? sessionTypeMeta[slot.sessionType].color : 'var(--text-dim)',
                  border: isToday ? '1.5px solid var(--accent)' : '1.5px solid transparent',
                }}
              >
                {d.getDate()}
              </div>
            </div>
          );
        })}
      </div>

      <SectionTitle>Volume et distance</SectionTitle>
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <p className="text-xs text-[var(--text-dim)]">Volume musculaire</p>
          <p className="mt-1 text-2xl font-bold">{Math.round(weeklyVolume).toLocaleString('fr-FR')}</p>
          <p className="text-xs text-[var(--text-dim)]">kg cette semaine</p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--text-dim)]">Course</p>
          <p className="mt-1 text-2xl font-bold">{weeklyKm.toFixed(1)}</p>
          <p className="text-xs text-[var(--text-dim)]">
            / {settings.profile.weeklyRunGoalKm} km objectif
          </p>
        </Card>
      </div>

      {Object.keys(volumeByMuscle).length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {Object.entries(volumeByMuscle).map(([muscle, vol]) => (
            <span
              key={muscle}
              className="rounded-full px-2.5 py-1 text-[11px] font-medium"
              style={{ background: 'var(--bg-elevated)', color: 'var(--text-dim)' }}
            >
              {muscle} · {Math.round(vol)} kg
            </span>
          ))}
        </div>
      )}

      {runSessions.length === 0 && (
        <>
          <SectionTitle>Course à pied</SectionTitle>
          <EmptyState text="Aucune sortie enregistrée encore. Objectif : 8 km par semaine, à allure confortable." />
        </>
      )}

      <SectionTitle>Dernière séance</SectionTitle>
      {lastSession ? (
        <Card>
          <p className="font-semibold" style={{ color: sessionTypeMeta[lastSession.sessionType].color }}>
            {sessionTypeMeta[lastSession.sessionType].label}
          </p>
          <p className="text-sm text-[var(--text-dim)]">{formatDateFr(lastSession.startedAt)}</p>
        </Card>
      ) : (
        <EmptyState text="Aucune séance réalisée encore. Lance ta première séance quand tu es prêt !" />
      )}

      {records.length > 0 && (
        <>
          <SectionTitle>Records personnels</SectionTitle>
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
        </>
      )}
    </Screen>
  );
}
