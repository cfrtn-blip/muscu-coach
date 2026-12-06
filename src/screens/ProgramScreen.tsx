import { useState } from 'react';
import { ExerciseDetailSheet } from '../components/ExerciseDetailSheet';
import { Button, Card, Screen, SectionTitle } from '../components/ui';
import { exercises, getExerciseById } from '../data/exercises';
import { templates, weekdayLabelsFull, weeklyRunGoalKm } from '../data/program';
import { removeScheduleSlot, updateScheduleSlot } from '../db/queries';
import { useSettings } from '../hooks/useSettings';
import { sessionTypeMeta } from '../lib/sessionTypeMeta';
import type { MuscleGroup, SessionType, Weekday } from '../types';

const muscleGroups: { key: MuscleGroup; label: string }[] = [
  { key: 'pectoraux', label: 'Pectoraux' },
  { key: 'dos', label: 'Dos' },
  { key: 'epaules', label: 'Épaules' },
  { key: 'biceps', label: 'Biceps' },
  { key: 'triceps', label: 'Triceps' },
  { key: 'quadriceps', label: 'Quadriceps' },
  { key: 'ischios', label: 'Ischio-jambiers' },
  { key: 'fessiers', label: 'Fessiers' },
  { key: 'mollets', label: 'Mollets' },
  { key: 'abdominaux', label: 'Abdominaux' },
  { key: 'adducteurs', label: 'Adducteurs' },
];

const sessionOptions: { value: SessionType | 'none'; label: string }[] = [
  { value: 'none', label: 'Repos' },
  { value: 'push', label: 'Push' },
  { value: 'pull', label: 'Pull' },
  { value: 'legs', label: 'Legs' },
  { value: 'course', label: 'Course' },
];

export function ProgramScreen() {
  const settings = useSettings();
  const [detailExerciseId, setDetailExerciseId] = useState<string | null>(null);
  const [openTemplateId, setOpenTemplateId] = useState<string | null>(null);
  const [muscleFilter, setMuscleFilter] = useState<MuscleGroup | null>(null);

  if (!settings) return null;

  const filteredExercises = muscleFilter
    ? exercises.filter(
        (e) => e.primaryMuscles.includes(muscleFilter) || e.secondaryMuscles.includes(muscleFilter),
      )
    : exercises;

  return (
    <Screen title="Programme">
      <SectionTitle>Planning hebdomadaire</SectionTitle>
      <Card className="flex flex-col divide-y" style={{ borderColor: 'var(--border)' }}>
        {weekdayLabelsFull.map((label, idx) => {
          const weekday = idx as Weekday;
          const slot = settings.schedule.find((s) => s.weekday === weekday);
          return (
            <div
              key={weekday}
              className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
              style={{ borderColor: 'var(--border)' }}
            >
              <span className="text-sm">{label}</span>
              <select
                value={slot?.sessionType ?? 'none'}
                onChange={(e) => {
                  const value = e.target.value as SessionType | 'none';
                  if (value === 'none') {
                    void removeScheduleSlot(weekday);
                  } else {
                    void updateScheduleSlot(weekday, value);
                  }
                }}
                className="rounded-lg border px-2 py-1 text-sm"
                style={{
                  background: 'var(--bg)',
                  borderColor: 'var(--border)',
                  color: slot ? sessionTypeMeta[slot.sessionType].color : 'var(--text-dim)',
                }}
              >
                {sessionOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          );
        })}
      </Card>

      <SectionTitle>Mes séances</SectionTitle>
      <div className="flex flex-col gap-3">
        {templates.map((tpl) => (
          <Card key={tpl.id}>
            <button
              className="flex w-full items-center justify-between"
              onClick={() => setOpenTemplateId(openTemplateId === tpl.id ? null : tpl.id)}
            >
              <div className="text-left">
                <p className="font-semibold" style={{ color: sessionTypeMeta[tpl.sessionType].color }}>
                  {tpl.name}
                </p>
                <p className="text-xs text-[var(--text-dim)]">
                  {tpl.estimatedTotalMinutes} min · {tpl.exercises.length} exercices
                </p>
              </div>
              <span className="text-xs text-[var(--text-dim)]">
                {openTemplateId === tpl.id ? 'Réduire' : 'Détails'}
              </span>
            </button>

            {openTemplateId === tpl.id && (
              <div className="mt-3 flex flex-col gap-2 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
                <p className="text-sm text-[var(--text-dim)]">{tpl.objective}</p>
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-dim)]">
                  Échauffement ({tpl.warmupMinutes} min)
                </p>
                <ul className="list-disc pl-5 text-sm text-[var(--text-dim)]">
                  {tpl.warmupSteps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
                {tpl.exercises.map((ex) => {
                  const exercise = getExerciseById(ex.exerciseId);
                  if (!exercise) return null;
                  return (
                    <button
                      key={ex.exerciseId}
                      onClick={() => setDetailExerciseId(ex.exerciseId)}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-left"
                      style={{ background: 'var(--bg-card)' }}
                    >
                      <span className="text-sm">{exercise.name}</span>
                      <span className="text-xs text-[var(--text-dim)]">
                        {ex.sets} × {ex.repsMin}-{ex.repsMax} · repos {ex.restSeconds}s
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </Card>
        ))}
      </div>

      <SectionTitle>Course à pied</SectionTitle>
      <Card>
        <p className="text-sm">
          Objectif hebdomadaire : <strong>{weeklyRunGoalKm} km</strong> à allure confortable
          (endurance fondamentale — tu dois pouvoir parler en courant).
        </p>
      </Card>

      <SectionTitle>Bibliothèque d'exercices</SectionTitle>
      <div className="mb-3 flex flex-wrap gap-1.5">
        <Button
          variant={muscleFilter === null ? 'primary' : 'secondary'}
          onClick={() => setMuscleFilter(null)}
          className="px-3 py-1.5 text-xs"
        >
          Tous
        </Button>
        {muscleGroups.map((m) => (
          <Button
            key={m.key}
            variant={muscleFilter === m.key ? 'primary' : 'secondary'}
            onClick={() => setMuscleFilter(m.key)}
            className="px-3 py-1.5 text-xs"
          >
            {m.label}
          </Button>
        ))}
      </div>
      <div className="flex flex-col gap-2">
        {filteredExercises.map((e) => (
          <button
            key={e.id}
            onClick={() => setDetailExerciseId(e.id)}
            className="flex items-center justify-between rounded-xl px-3 py-2.5 text-left"
            style={{ background: 'var(--bg-card)' }}
          >
            <span className="text-sm">{e.name}</span>
            <span
              className="text-xs font-medium"
              style={{ color: sessionTypeMeta[e.sessionType].color }}
            >
              {sessionTypeMeta[e.sessionType].label}
            </span>
          </button>
        ))}
      </div>

      {detailExerciseId && (
        <ExerciseDetailSheet exerciseId={detailExerciseId} onClose={() => setDetailExerciseId(null)} />
      )}
    </Screen>
  );
}
