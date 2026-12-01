import Dexie, { type EntityTable } from 'dexie';
import type {
  AppSettings,
  ExerciseProgressState,
  RecoverySession,
  RunSession,
  WorkoutSession,
} from '../types';

class MuscuCoachDB extends Dexie {
  settings!: EntityTable<AppSettings, 'id'>;
  workoutSessions!: EntityTable<WorkoutSession, 'id'>;
  runSessions!: EntityTable<RunSession, 'id'>;
  recoverySessions!: EntityTable<RecoverySession, 'id'>;
  progressStates!: EntityTable<ExerciseProgressState, 'exerciseId'>;

  constructor() {
    super('muscu-coach');
    this.version(1).stores({
      settings: 'id',
      workoutSessions: 'id, status, startedAt, sessionType',
      runSessions: 'id, date',
      recoverySessions: 'id, date, type',
      progressStates: 'exerciseId',
    });
  }
}

export const db = new MuscuCoachDB();

export function uid(): string {
  return crypto.randomUUID();
}
