// Modèles de données de l'application Muscu Coach.
// Toutes les données sont stockées localement (IndexedDB) — aucune n'est jamais envoyée en ligne.

export type MuscleGroup =
  | 'pectoraux'
  | 'dos'
  | 'epaules'
  | 'biceps'
  | 'triceps'
  | 'quadriceps'
  | 'ischios'
  | 'fessiers'
  | 'mollets'
  | 'abdominaux'
  | 'adducteurs';

export type SessionType = 'push' | 'pull' | 'legs' | 'course';

export type Equipment =
  | 'halteres'
  | 'kettlebell'
  | 'banc'
  | 'banc_assiste'
  | 'butterfly'
  | 'leg_extension'
  | 'leg_curl'
  | 'adducteurs_abducteurs'
  | 'poulie'
  | 'poids_du_corps'
  | 'rameur'
  | 'skierg'
  | 'velo'
  | 'tapis';

export interface Exercise {
  id: string;
  name: string;
  sessionType: Exclude<SessionType, 'course'>;
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
  equipment: Equipment[];
  isCompound: boolean;
  isBodyweight: boolean;
  instructions: string[];
  commonMistakes: string[];
  alternatives: string[]; // ids d'autres exercices
  imageKey: string; // clé vers l'illustration SVG locale
}

export interface ExercisePrescription {
  exerciseId: string;
  sets: number;
  repsMin: number;
  repsMax: number;
  restSeconds: number;
  isWarmupSet?: boolean;
  estimatedMinutes: number;
  notes?: string;
}

export interface WorkoutTemplate {
  id: string;
  sessionType: Exclude<SessionType, 'course'>;
  name: string;
  objective: string;
  warmupMinutes: number;
  warmupSteps: string[];
  exercises: ExercisePrescription[];
  estimatedTotalMinutes: number;
}

// Un "slot" du planning hebdomadaire, modifiable par l'utilisateur.
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = dimanche, 1 = lundi, ...

export interface ScheduleSlot {
  id: string;
  weekday: Weekday;
  sessionType: SessionType;
}

export interface SetEntry {
  id: string;
  exerciseId: string;
  setIndex: number; // 0-based dans l'exercice
  weightKg: number | null; // null pour poids du corps
  reps: number;
  rir: number | null; // répétitions en réserve, facultatif
  isWarmup: boolean;
  completedAt: string; // ISO
}

export type WorkoutStatus = 'in_progress' | 'completed' | 'abandoned';

export interface WorkoutSession {
  id: string;
  sessionType: Exclude<SessionType, 'course'>;
  templateId: string;
  startedAt: string; // ISO
  finishedAt: string | null;
  status: WorkoutStatus;
  exerciseIds: string[]; // ordre des exercices réalisés
  sets: SetEntry[];
  currentExerciseIndex: number;
}

export interface RunSession {
  id: string;
  date: string; // ISO (jour)
  distanceKm: number;
  durationSeconds: number;
  feeling: 'facile' | 'confortable' | 'difficile' | null;
  notes?: string;
}

export type RecoveryType = 'piscine' | 'sauna';

export interface RecoverySession {
  id: string;
  type: RecoveryType;
  date: string; // ISO
  durationMinutes: number;
  notes?: string;
}

export interface ExerciseProgressState {
  exerciseId: string;
  lastWeightKg: number | null;
  lastRepsPerSet: number[];
  lastRir: number | null;
  lastSessionDate: string | null;
  consecutiveTopSets: number; // nb de séances consécutives où l'objectif haut est atteint
}

export interface UserProfile {
  name: string;
  goal: string;
  level: 'debutant' | 'intermediaire' | 'avance';
  weeklyRunGoalKm: number;
  defaultRestSeconds: number;
  autoStartTimer: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export interface AppSettings {
  id: 'settings';
  profile: UserProfile;
  schedule: ScheduleSlot[];
}

export interface BackupData {
  version: 1;
  exportedAt: string;
  settings: AppSettings;
  workoutSessions: WorkoutSession[];
  runSessions: RunSession[];
  recoverySessions: RecoverySession[];
  progressStates: ExerciseProgressState[];
}
