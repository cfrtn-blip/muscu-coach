import { getExerciseById } from '../data/exercises';
import type { MuscleGroup, RunSession, SetEntry, WorkoutSession } from '../types';
import { isWithinRange, startOfWeek, type TimeRange } from './date';

export function setVolume(set: SetEntry): number {
  if (set.isWarmup || set.weightKg === null) return 0;
  return set.weightKg * set.reps;
}

export function workingSets(session: WorkoutSession): SetEntry[] {
  return session.sets.filter((s) => !s.isWarmup);
}

export function sessionVolumeKg(session: WorkoutSession): number {
  return session.sets.reduce((sum, s) => sum + setVolume(s), 0);
}

export function exerciseVolumeKg(session: WorkoutSession, exerciseId: string): number {
  return session.sets
    .filter((s) => s.exerciseId === exerciseId)
    .reduce((sum, s) => sum + setVolume(s), 0);
}

export interface ExerciseHistoryPoint {
  date: string;
  maxWeightKg: number | null;
  totalReps: number;
  volumeKg: number;
  bestSetReps: number;
}

export function exerciseHistory(
  sessions: WorkoutSession[],
  exerciseId: string,
  range: TimeRange = 'all',
): ExerciseHistoryPoint[] {
  return sessions
    .filter((s) => s.status === 'completed' && isWithinRange(s.startedAt, range))
    .map((session) => {
      const sets = session.sets.filter((s) => s.exerciseId === exerciseId && !s.isWarmup);
      if (sets.length === 0) return null;
      const weights = sets.map((s) => s.weightKg).filter((w): w is number => w !== null);
      return {
        date: session.startedAt,
        maxWeightKg: weights.length > 0 ? Math.max(...weights) : null,
        totalReps: sets.reduce((sum, s) => sum + s.reps, 0),
        volumeKg: sets.reduce((sum, s) => sum + setVolume(s), 0),
        bestSetReps: Math.max(...sets.map((s) => s.reps)),
      };
    })
    .filter((p): p is ExerciseHistoryPoint => p !== null)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export interface PersonalRecord {
  exerciseId: string;
  exerciseName: string;
  bestWeightKg: number | null;
  bestWeightReps: number;
  bestWeightDate: string;
  bestVolumeSessionKg: number;
}

export function personalRecords(sessions: WorkoutSession[]): PersonalRecord[] {
  const byExercise = new Map<string, PersonalRecord>();
  for (const session of sessions) {
    if (session.status !== 'completed') continue;
    for (const set of session.sets) {
      if (set.isWarmup) continue;
      const exercise = getExerciseById(set.exerciseId);
      if (!exercise) continue;
      const existing = byExercise.get(set.exerciseId);
      const volume = exerciseVolumeKg(session, set.exerciseId);
      if (!existing) {
        byExercise.set(set.exerciseId, {
          exerciseId: set.exerciseId,
          exerciseName: exercise.name,
          bestWeightKg: set.weightKg,
          bestWeightReps: set.reps,
          bestWeightDate: set.completedAt,
          bestVolumeSessionKg: volume,
        });
        continue;
      }
      if (
        set.weightKg !== null &&
        (existing.bestWeightKg === null || set.weightKg > existing.bestWeightKg)
      ) {
        existing.bestWeightKg = set.weightKg;
        existing.bestWeightReps = set.reps;
        existing.bestWeightDate = set.completedAt;
      }
      if (volume > existing.bestVolumeSessionKg) {
        existing.bestVolumeSessionKg = volume;
      }
    }
  }
  return [...byExercise.values()];
}

export function weeklyVolumeByMuscle(
  sessions: WorkoutSession[],
  referenceDate: Date = new Date(),
): Record<MuscleGroup, number> {
  const weekStart = startOfWeek(referenceDate).getTime();
  const weekEnd = weekStart + 7 * 24 * 60 * 60 * 1000;
  const result: Partial<Record<MuscleGroup, number>> = {};

  for (const session of sessions) {
    if (session.status !== 'completed') continue;
    const t = new Date(session.startedAt).getTime();
    if (t < weekStart || t >= weekEnd) continue;
    for (const set of session.sets) {
      const volume = setVolume(set);
      if (volume === 0) continue;
      const exercise = getExerciseById(set.exerciseId);
      if (!exercise) continue;
      for (const muscle of exercise.primaryMuscles) {
        result[muscle] = (result[muscle] ?? 0) + volume;
      }
    }
  }
  return result as Record<MuscleGroup, number>;
}

export function weeklyTotalVolumeKg(sessions: WorkoutSession[], referenceDate = new Date()): number {
  const byMuscle = weeklyVolumeByMuscle(sessions, referenceDate);
  return Object.values(byMuscle).reduce((a, b) => a + b, 0);
}

export function weeklyRunningKm(runSessions: RunSession[], referenceDate = new Date()): number {
  const weekStart = startOfWeek(referenceDate).getTime();
  const weekEnd = weekStart + 7 * 24 * 60 * 60 * 1000;
  return runSessions
    .filter((r) => {
      const t = new Date(r.date).getTime();
      return t >= weekStart && t < weekEnd;
    })
    .reduce((sum, r) => sum + r.distanceKm, 0);
}

export function paceSecondsPerKm(run: RunSession): number {
  if (run.distanceKm <= 0) return 0;
  return run.durationSeconds / run.distanceKm;
}
