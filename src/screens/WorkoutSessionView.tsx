import { useLiveQuery } from 'dexie-react-hooks';
import { ChevronLeft, ChevronRight, Info, Pencil, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ExerciseDetailSheet } from '../components/ExerciseDetailSheet';
import { ExerciseIllustration } from '../components/ExerciseIllustration';
import { RestTimer } from '../components/RestTimer';
import { Button, Card, Pill } from '../components/ui';
import { getExerciseById } from '../data/exercises';
import { getTemplateBySessionType } from '../data/program';
import { uid } from '../db/db';
import {
  deleteSet,
  finishWorkoutSession,
  getLastCompletedSetsForExercise,
  saveSet,
  setCurrentExerciseIndex,
} from '../db/queries';
import { useSettings } from '../hooks/useSettings';
import { getProgressionRecommendation } from '../lib/progression';
import { sessionTypeMeta } from '../lib/sessionTypeMeta';
import type { SetEntry, WorkoutSession } from '../types';

interface Props {
  session: WorkoutSession;
  onFinished: () => void;
}

export function WorkoutSessionView({ session, onFinished }: Props) {
  const settings = useSettings();
  const template = getTemplateBySessionType(session.sessionType);
  const [showWarmup, setShowWarmup] = useState(session.currentExerciseIndex === 0 && session.sets.length === 0);
  const [showInfo, setShowInfo] = useState(false);
  const [showTimer, setShowTimer] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [editingSetId, setEditingSetId] = useState<string | null>(null);
  const [weightInput, setWeightInput] = useState('');
  const [repsInput, setRepsInput] = useState('');
  const [rirInput, setRirInput] = useState('');

  const prescription = template?.exercises[session.currentExerciseIndex];
  const exercise = prescription ? getExerciseById(prescription.exerciseId) : undefined;

  const lastSets = useLiveQuery(
    () => (exercise ? getLastCompletedSetsForExercise(exercise.id, session.id) : Promise.resolve([])),
    [exercise?.id, session.id],
  );

  useEffect(() => {
    const t = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - new Date(session.startedAt).getTime()) / 1000));
    }, 1000);
    return () => window.clearInterval(t);
  }, [session.startedAt]);

  useEffect(() => {
    setWeightInput('');
    setRepsInput('');
    setRirInput('');
    setEditingSetId(null);
  }, [session.currentExerciseIndex]);

  if (!template || !prescription || !exercise || !settings) return null;

  const currentSets = session.sets
    .filter((s) => s.exerciseId === exercise.id)
    .sort((a, b) => a.setIndex - b.setIndex);

  const recommendation = getProgressionRecommendation(exercise, prescription, lastSets ?? []);

  function startEdit(set: SetEntry) {
    setEditingSetId(set.id);
    setWeightInput(set.weightKg !== null ? String(set.weightKg) : '');
    setRepsInput(String(set.reps));
    setRirInput(set.rir !== null ? String(set.rir) : '');
  }

  async function validateSet() {
    const reps = parseInt(repsInput, 10);
    if (!Number.isFinite(reps) || reps <= 0) return;
    const weightKg = exercise!.isBodyweight
      ? null
      : weightInput.trim() === ''
        ? null
        : parseFloat(weightInput.replace(',', '.'));
    const rir = rirInput.trim() === '' ? null : parseInt(rirInput, 10);

    const set: SetEntry = {
      id: editingSetId ?? uid(),
      exerciseId: exercise!.id,
      setIndex: editingSetId
        ? currentSets.find((s) => s.id === editingSetId)!.setIndex
        : currentSets.length,
      weightKg: weightKg !== null && Number.isFinite(weightKg) ? weightKg : null,
      reps,
      rir: rir !== null && Number.isFinite(rir) ? rir : null,
      isWarmup: false,
      completedAt: new Date().toISOString(),
    };
    await saveSet(session.id, set);
    setEditingSetId(null);
    setWeightInput('');
    setRepsInput('');
    setRirInput('');
    if (settings!.profile.autoStartTimer) setShowTimer(true);
  }

  async function removeSet(setId: string) {
    await deleteSet(session.id, setId);
  }

  async function goToExercise(index: number) {
    if (index < 0 || index >= template!.exercises.length) return;
    await setCurrentExerciseIndex(session.id, index);
  }

  async function finish(status: 'completed' | 'abandoned') {
    const ok = window.confirm(
      status === 'abandoned'
        ? 'Abandonner la séance ? Les séries déjà enregistrées seront conservées.'
        : 'Terminer la séance ? Tu pourras la reprendre depuis l\'onglet Progression si besoin.',
    );
    if (!ok) return;
    await finishWorkoutSession(session.id, status);
    onFinished();
  }

  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;
  const meta = sessionTypeMeta[session.sessionType];
  const suggestedWeight = recommendation.recommendedWeightKg;

  return (
    <div className="mx-auto min-h-screen max-w-md px-4 pb-32 pt-[calc(env(safe-area-inset-top)+16px)]">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide" style={{ color: meta.color }}>
            {meta.label}
          </p>
          <p className="text-sm text-[var(--text-dim)]">
            Exercice {session.currentExerciseIndex + 1}/{template.exercises.length} ·{' '}
            {minutes}:{seconds.toString().padStart(2, '0')}
          </p>
        </div>
        <Button variant="ghost" onClick={() => finish('abandoned')} className="px-2 text-xs text-[var(--danger)]">
          Abandonner
        </Button>
      </div>

      {showWarmup && (
        <Card className="mb-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold">Échauffement ({template.warmupMinutes} min)</p>
            <button onClick={() => setShowWarmup(false)} className="text-xs text-[var(--accent)]">
              J'ai fini
            </button>
          </div>
          <ul className="list-disc pl-5 text-sm text-[var(--text-dim)]">
            {template.warmupSteps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </Card>
      )}

      <Card>
        <div className="mb-3 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl"
              style={{ background: 'var(--bg-elevated)', color: meta.color }}
            >
              <ExerciseIllustration imageKey={exercise.imageKey} className="h-10 w-10" />
            </div>
            <div>
              <p className="text-lg font-semibold leading-tight">{exercise.name}</p>
              <div className="mt-1 flex flex-wrap gap-1">
                {exercise.primaryMuscles.map((m) => (
                  <Pill key={m} color={meta.color}>
                    {m}
                  </Pill>
                ))}
              </div>
            </div>
          </div>
          <button onClick={() => setShowInfo(true)}>
            <Info size={20} color="var(--text-dim)" />
          </button>
        </div>

        <div className="mb-3 rounded-xl p-3 text-sm" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
          {recommendation.message}
        </div>

        <p className="mb-2 text-xs text-[var(--text-dim)]">
          {prescription.sets} séries × {recommendation.targetReps} · repos {prescription.restSeconds}s
        </p>

        <div className="mb-3 flex flex-col gap-2">
          {currentSets.map((set, i) => (
            <div
              key={set.id}
              className="flex items-center justify-between rounded-xl px-3 py-2"
              style={{ background: 'var(--bg-elevated)' }}
            >
              <span className="text-sm">
                Série {i + 1} — {set.weightKg !== null ? `${set.weightKg} kg × ` : ''}
                {set.reps} reps{set.rir !== null ? ` · RIR ${set.rir}` : ''}
              </span>
              <div className="flex gap-2">
                <button onClick={() => startEdit(set)} aria-label={`Modifier la série ${i + 1}`}>
                  <Pencil size={16} color="var(--text-dim)" />
                </button>
                <button onClick={() => removeSet(set.id)} aria-label={`Supprimer la série ${i + 1}`}>
                  <Trash2 size={16} color="var(--danger)" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2">
          {!exercise.isBodyweight && (
            <label className="flex flex-col gap-1">
              <span className="text-xs text-[var(--text-dim)]">Poids (kg)</span>
              <input
                type="number"
                inputMode="decimal"
                value={weightInput}
                placeholder={suggestedWeight !== null ? String(suggestedWeight) : '—'}
                onChange={(e) => setWeightInput(e.target.value)}
                className="rounded-lg border px-2 py-2 text-center"
                style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
              />
            </label>
          )}
          <label className={`flex flex-col gap-1 ${exercise.isBodyweight ? 'col-span-2' : ''}`}>
            <span className="text-xs text-[var(--text-dim)]">Reps</span>
            <input
              type="number"
              inputMode="numeric"
              value={repsInput}
              onChange={(e) => setRepsInput(e.target.value)}
              className="rounded-lg border px-2 py-2 text-center"
              style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs text-[var(--text-dim)]">RIR</span>
            <input
              type="number"
              inputMode="numeric"
              value={rirInput}
              onChange={(e) => setRirInput(e.target.value)}
              className="rounded-lg border px-2 py-2 text-center"
              style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
            />
          </label>
        </div>

        <Button fullWidth className="mt-3" onClick={validateSet} disabled={repsInput.trim() === ''}>
          {editingSetId ? 'Enregistrer la modification' : 'Valider la série'}
        </Button>
      </Card>

      <div className="mt-4 flex gap-3">
        <Button
          variant="secondary"
          fullWidth
          onClick={() => goToExercise(session.currentExerciseIndex - 1)}
          disabled={session.currentExerciseIndex === 0}
        >
          <ChevronLeft size={18} /> Précédent
        </Button>
        <Button
          variant="secondary"
          fullWidth
          onClick={() => goToExercise(session.currentExerciseIndex + 1)}
          disabled={session.currentExerciseIndex === template.exercises.length - 1}
        >
          Suivant <ChevronRight size={18} />
        </Button>
      </div>

      <Button variant="primary" fullWidth className="mt-4" onClick={() => finish('completed')}>
        Terminer la séance
      </Button>

      {showTimer && (
        <RestTimer
          defaultSeconds={prescription.restSeconds}
          soundEnabled={settings.profile.soundEnabled}
          vibrationEnabled={settings.profile.vibrationEnabled}
          onClose={() => setShowTimer(false)}
        />
      )}

      {showInfo && <ExerciseDetailSheet exerciseId={exercise.id} onClose={() => setShowInfo(false)} />}
    </div>
  );
}
