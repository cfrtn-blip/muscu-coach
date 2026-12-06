import { getTemplateBySessionType } from '../data/program';
import { defaultSchedule } from '../data/program';
import type {
  AppSettings,
  RecoverySession,
  RunSession,
  ScheduleSlot,
  SessionType,
  SetEntry,
  UserProfile,
  Weekday,
  WorkoutSession,
  WorkoutStatus,
} from '../types';
import { db, uid } from './db';

export const defaultProfile: UserProfile = {
  name: '',
  goal: 'Hypertrophie',
  level: 'debutant',
  weeklyRunGoalKm: 8,
  defaultRestSeconds: 90,
  autoStartTimer: true,
  soundEnabled: true,
  vibrationEnabled: true,
};

export async function ensureSettings(): Promise<AppSettings> {
  const existing = await db.settings.get('settings');
  if (existing) return existing;
  const fresh: AppSettings = {
    id: 'settings',
    profile: defaultProfile,
    schedule: defaultSchedule,
  };
  await db.settings.put(fresh);
  return fresh;
}

export async function updateProfile(patch: Partial<UserProfile>): Promise<void> {
  const settings = await ensureSettings();
  await db.settings.put({ ...settings, profile: { ...settings.profile, ...patch } });
}

export async function updateScheduleSlot(weekday: Weekday, sessionType: SessionType): Promise<void> {
  const settings = await ensureSettings();
  const existingSlotIndex = settings.schedule.findIndex((s) => s.weekday === weekday);
  const newSlot: ScheduleSlot = { id: uid(), weekday, sessionType };
  const newSchedule = [...settings.schedule];
  if (existingSlotIndex >= 0) {
    newSchedule[existingSlotIndex] = { ...newSlot, id: newSchedule[existingSlotIndex].id };
  } else {
    newSchedule.push(newSlot);
  }
  await db.settings.put({ ...settings, schedule: newSchedule });
}

export async function removeScheduleSlot(weekday: Weekday): Promise<void> {
  const settings = await ensureSettings();
  await db.settings.put({
    ...settings,
    schedule: settings.schedule.filter((s) => s.weekday !== weekday),
  });
}

// ───────────────────────── Séances de musculation ─────────────────────────

export async function getActiveWorkoutSession(): Promise<WorkoutSession | null> {
  const found = await db.workoutSessions.filter((s) => s.status === 'in_progress').first();
  return found ?? null;
}

export async function startWorkoutSession(
  sessionType: Exclude<SessionType, 'course'>,
): Promise<WorkoutSession> {
  const template = getTemplateBySessionType(sessionType);
  if (!template) throw new Error('Modèle de séance introuvable');
  const session: WorkoutSession = {
    id: uid(),
    sessionType,
    templateId: template.id,
    startedAt: new Date().toISOString(),
    finishedAt: null,
    status: 'in_progress',
    exerciseIds: template.exercises.map((e) => e.exerciseId),
    sets: [],
    currentExerciseIndex: 0,
  };
  await db.workoutSessions.put(session);
  return session;
}

export async function saveSet(sessionId: string, set: SetEntry): Promise<void> {
  const session = await db.workoutSessions.get(sessionId);
  if (!session) return;
  const existingIndex = session.sets.findIndex((s) => s.id === set.id);
  const newSets = [...session.sets];
  if (existingIndex >= 0) {
    newSets[existingIndex] = set;
  } else {
    newSets.push(set);
  }
  await db.workoutSessions.update(sessionId, { sets: newSets });
}

export async function deleteSet(sessionId: string, setId: string): Promise<void> {
  const session = await db.workoutSessions.get(sessionId);
  if (!session) return;
  await db.workoutSessions.update(sessionId, {
    sets: session.sets.filter((s) => s.id !== setId),
  });
}

export async function setCurrentExerciseIndex(sessionId: string, index: number): Promise<void> {
  await db.workoutSessions.update(sessionId, { currentExerciseIndex: index });
}

export async function finishWorkoutSession(
  sessionId: string,
  status: WorkoutStatus,
): Promise<void> {
  await db.workoutSessions.update(sessionId, {
    status,
    finishedAt: new Date().toISOString(),
  });
  const session = await db.workoutSessions.get(sessionId);
  if (session && status === 'completed') {
    await updateProgressStatesFromSession(session);
  }
}

async function updateProgressStatesFromSession(session: WorkoutSession): Promise<void> {
  const byExercise = new Map<string, SetEntry[]>();
  for (const set of session.sets) {
    if (set.isWarmup) continue;
    const arr = byExercise.get(set.exerciseId) ?? [];
    arr.push(set);
    byExercise.set(set.exerciseId, arr);
  }
  for (const [exerciseId, sets] of byExercise) {
    const weights = sets.map((s) => s.weightKg).filter((w): w is number => w !== null);
    await db.progressStates.put({
      exerciseId,
      lastWeightKg: weights.length > 0 ? Math.max(...weights) : null,
      lastRepsPerSet: sets.map((s) => s.reps),
      lastRir: sets.at(-1)?.rir ?? null,
      lastSessionDate: session.startedAt,
      consecutiveTopSets: 0,
    });
  }
}

export async function getCompletedWorkoutSessions(): Promise<WorkoutSession[]> {
  return db.workoutSessions
    .filter((s) => s.status === 'completed')
    .toArray()
    .then((arr) => arr.sort((a, b) => b.startedAt.localeCompare(a.startedAt)));
}

export async function getAllWorkoutSessions(): Promise<WorkoutSession[]> {
  return db.workoutSessions.toArray().then((arr) => arr.sort((a, b) => b.startedAt.localeCompare(a.startedAt)));
}

export async function getLastCompletedSetsForExercise(
  exerciseId: string,
  excludeSessionId?: string,
): Promise<SetEntry[]> {
  const sessions = await getCompletedWorkoutSessions();
  for (const session of sessions) {
    if (session.id === excludeSessionId) continue;
    const sets = session.sets.filter((s) => s.exerciseId === exerciseId && !s.isWarmup);
    if (sets.length > 0) return sets;
  }
  return [];
}

export async function reopenWorkoutSession(sessionId: string): Promise<void> {
  const [session, active] = await Promise.all([db.workoutSessions.get(sessionId), getActiveWorkoutSession()]);
  if (!session) return;
  if (active && active.id !== sessionId) {
    await db.workoutSessions.update(active.id, {
      status: 'abandoned',
      finishedAt: active.finishedAt ?? new Date().toISOString(),
    });
  }
  await db.workoutSessions.update(sessionId, { status: 'in_progress', finishedAt: null });
}

export async function deleteWorkoutSession(sessionId: string): Promise<void> {
  await db.workoutSessions.delete(sessionId);
}

// ───────────────────────── Course à pied ─────────────────────────

export async function addRunSession(run: Omit<RunSession, 'id'>): Promise<RunSession> {
  const entry: RunSession = { ...run, id: uid() };
  await db.runSessions.put(entry);
  return entry;
}

export async function updateRunSession(run: RunSession): Promise<void> {
  await db.runSessions.put(run);
}

export async function deleteRunSession(id: string): Promise<void> {
  await db.runSessions.delete(id);
}

export async function getAllRunSessions(): Promise<RunSession[]> {
  return db.runSessions.toArray().then((arr) => arr.sort((a, b) => b.date.localeCompare(a.date)));
}

// ───────────────────────── Récupération (piscine / sauna) ─────────────────────────

export async function addRecoverySession(entry: Omit<RecoverySession, 'id'>): Promise<RecoverySession> {
  const session: RecoverySession = { ...entry, id: uid() };
  await db.recoverySessions.put(session);
  return session;
}

export async function deleteRecoverySession(id: string): Promise<void> {
  await db.recoverySessions.delete(id);
}

export async function getAllRecoverySessions(): Promise<RecoverySession[]> {
  return db.recoverySessions.toArray().then((arr) => arr.sort((a, b) => b.date.localeCompare(a.date)));
}
