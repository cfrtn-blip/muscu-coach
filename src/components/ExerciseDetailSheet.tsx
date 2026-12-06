import { X } from 'lucide-react';
import { getExerciseById } from '../data/exercises';
import { ExerciseIllustration } from './ExerciseIllustration';
import { Pill } from './ui';

const muscleLabels: Record<string, string> = {
  pectoraux: 'Pectoraux',
  dos: 'Dos',
  epaules: 'Épaules',
  biceps: 'Biceps',
  triceps: 'Triceps',
  quadriceps: 'Quadriceps',
  ischios: 'Ischio-jambiers',
  fessiers: 'Fessiers',
  mollets: 'Mollets',
  abdominaux: 'Abdominaux',
  adducteurs: 'Adducteurs',
};

const equipmentLabels: Record<string, string> = {
  halteres: 'Haltères',
  kettlebell: 'Kettlebell',
  banc: 'Banc',
  banc_assiste: 'Banc à assistance',
  butterfly: 'Butterfly (pec deck)',
  leg_extension: 'Machine extension de cuisses',
  leg_curl: 'Machine leg curl (ischio-jambiers)',
  adducteurs_abducteurs: 'Machine adducteurs/abducteurs',
  poulie: 'Poulie',
  poids_du_corps: 'Poids du corps',
  rameur: 'Rameur',
  skierg: 'SkiErg',
  velo: 'Vélo',
  tapis: 'Tapis de course',
};

export function ExerciseDetailSheet({
  exerciseId,
  onClose,
}: {
  exerciseId: string;
  onClose: () => void;
}) {
  const exercise = getExerciseById(exerciseId);
  if (!exercise) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70" onClick={onClose}>
      <div
        className="safe-bottom max-h-[88vh] w-full max-w-md overflow-y-auto rounded-t-3xl p-5"
        style={{ background: 'var(--bg-elevated)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-start justify-between">
          <h2 className="text-xl font-semibold">{exercise.name}</h2>
          <button onClick={onClose}>
            <X size={22} color="var(--text-dim)" />
          </button>
        </div>

        <div
          className="mb-4 flex h-32 items-center justify-center rounded-2xl"
          style={{ background: 'var(--bg-card)', color: 'var(--accent)' }}
        >
          <ExerciseIllustration imageKey={exercise.imageKey} className="h-24 w-24" />
        </div>

        <div className="mb-3 flex flex-wrap gap-1.5">
          {exercise.primaryMuscles.map((m) => (
            <Pill key={m} color="var(--accent)">
              {muscleLabels[m]}
            </Pill>
          ))}
          {exercise.secondaryMuscles.map((m) => (
            <Pill key={m}>{muscleLabels[m]}</Pill>
          ))}
        </div>

        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[var(--text-dim)]">
          Matériel
        </p>
        <p className="mb-4 text-sm">
          {exercise.equipment.map((eq) => equipmentLabels[eq]).join(', ')}
        </p>

        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[var(--text-dim)]">
          Exécution
        </p>
        <ol className="mb-4 list-decimal space-y-1 pl-5 text-sm text-[var(--text)]">
          {exercise.instructions.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>

        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[var(--danger)]">
          Erreurs à éviter
        </p>
        <ul className="mb-4 list-disc space-y-1 pl-5 text-sm text-[var(--text-dim)]">
          {exercise.commonMistakes.map((m, i) => (
            <li key={i}>{m}</li>
          ))}
        </ul>

        {exercise.alternatives.length > 0 && (
          <>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[var(--text-dim)]">
              Alternatives
            </p>
            <p className="text-sm">
              {exercise.alternatives.map((id) => getExerciseById(id)?.name).filter(Boolean).join(', ')}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
