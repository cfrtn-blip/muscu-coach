import type { ScheduleSlot, WorkoutTemplate } from '../types';

// Programme Push / Pull / Legs — entre 50 et 55 minutes échauffement compris.
// Construit exclusivement avec le matériel de l'Espace Sportif Pontoise.
// Séries en double progression : 3 séries pour les mouvements polyarticulaires
// (8-12 reps), 2 séries pour l'isolation. Phase d'apprentissage technique
// d'abord, progression des charges ensuite — voir lib/progression.ts.

export const templates: WorkoutTemplate[] = [
  {
    id: 'tpl_push',
    sessionType: 'push',
    name: 'Push — Pectoraux / Épaules / Triceps',
    objective: 'Développer les pectoraux, les épaules et les triceps avec des mouvements polyarticulaires en priorité.',
    warmupMinutes: 5,
    warmupSteps: [
      'Rameur à faible intensité — 2 min',
      'Mobilité des épaules (cercles bras, rotations) — 1 min',
      'Série d’approche légère au développé couché (poids réduit) — 2 min',
    ],
    exercises: [
      { exerciseId: 'push_developpe_couche_halteres', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 90, estimatedMinutes: 10 },
      { exerciseId: 'push_developpe_couche_assiste', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 90, estimatedMinutes: 9 },
      { exerciseId: 'push_developpe_epaules_halteres', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 90, estimatedMinutes: 9 },
      { exerciseId: 'push_butterfly', sets: 3, repsMin: 10, repsMax: 15, restSeconds: 60, estimatedMinutes: 8 },
      { exerciseId: 'push_extension_triceps_poulie', sets: 2, repsMin: 10, repsMax: 15, restSeconds: 60, estimatedMinutes: 6 },
      { exerciseId: 'push_elevations_laterales', sets: 3, repsMin: 12, repsMax: 15, restSeconds: 45, estimatedMinutes: 7 },
    ],
    estimatedTotalMinutes: 54,
  },
  {
    id: 'tpl_pull',
    sessionType: 'pull',
    name: 'Pull — Dos / Biceps / Épaules arrière',
    objective: 'Développer la largeur et l’épaisseur du dos, ainsi que les biceps et l’arrière des épaules.',
    warmupMinutes: 5,
    warmupSteps: [
      'Rameur à faible intensité — 2 min',
      'Mobilité des épaules et rotations externes — 1 min',
      'Tirages légers à la poulie (poids réduit) — 2 min',
    ],
    exercises: [
      { exerciseId: 'pull_tirage_vertical_poulie', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 90, estimatedMinutes: 10 },
      { exerciseId: 'pull_tirage_horizontal_poulie', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 90, estimatedMinutes: 9, notes: 'Si la poulie n’a pas la bonne configuration, remplacer par Rowing haltère.' },
      { exerciseId: 'pull_rowing_haltere', sets: 2, repsMin: 10, repsMax: 12, restSeconds: 60, estimatedMinutes: 7 },
      { exerciseId: 'pull_oiseau_halteres', sets: 3, repsMin: 12, repsMax: 15, restSeconds: 60, estimatedMinutes: 8 },
      { exerciseId: 'pull_curl_biceps_halteres', sets: 2, repsMin: 10, repsMax: 12, restSeconds: 60, estimatedMinutes: 5 },
      { exerciseId: 'pull_curl_marteau', sets: 3, repsMin: 10, repsMax: 12, restSeconds: 45, estimatedMinutes: 7 },
    ],
    estimatedTotalMinutes: 51,
  },
  {
    id: 'tpl_legs',
    sessionType: 'legs',
    name: 'Legs — Jambes complètes',
    objective: 'Travailler harmonieusement quadriceps, ischio-jambiers, fessiers, mollets et abdominaux.',
    warmupMinutes: 5,
    warmupSteps: [
      'Rameur ou vélo à faible intensité — 2 min',
      'Mobilité des hanches (cercles, balancements) — 1 min',
      'Squats au poids du corps — 2 min',
    ],
    exercises: [
      { exerciseId: 'legs_goblet_squat', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 90, estimatedMinutes: 10 },
      { exerciseId: 'legs_solevé_terre_roumain', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 90, estimatedMinutes: 10 },
      { exerciseId: 'legs_fentes_halteres', sets: 2, repsMin: 10, repsMax: 12, restSeconds: 90, estimatedMinutes: 7, notes: 'Reps par jambe.' },
      { exerciseId: 'legs_extension_cuisses_machine', sets: 3, repsMin: 12, repsMax: 15, restSeconds: 60, estimatedMinutes: 8 },
      { exerciseId: 'legs_leg_curl_machine', sets: 2, repsMin: 10, repsMax: 12, restSeconds: 60, estimatedMinutes: 6 },
      { exerciseId: 'legs_adducteurs_abducteurs_machine', sets: 2, repsMin: 12, repsMax: 15, restSeconds: 45, estimatedMinutes: 5 },
      { exerciseId: 'legs_mollets_debout', sets: 2, repsMin: 15, repsMax: 20, restSeconds: 45, estimatedMinutes: 4 },
      { exerciseId: 'legs_gainage_planche', sets: 2, repsMin: 30, repsMax: 45, restSeconds: 30, estimatedMinutes: 3, notes: 'Reps = secondes de maintien.' },
    ],
    estimatedTotalMinutes: 58,
  },
];

export function getTemplateBySessionType(sessionType: WorkoutTemplate['sessionType']) {
  return templates.find((t) => t.sessionType === sessionType);
}

// Planning par défaut — modifiable librement par l'utilisateur dans Programme.
// 0 = dimanche, 1 = lundi, 2 = mardi, 3 = mercredi, 4 = jeudi, 5 = vendredi, 6 = samedi
export const defaultSchedule: ScheduleSlot[] = [
  { id: 'slot_lundi', weekday: 1, sessionType: 'push' },
  { id: 'slot_mercredi', weekday: 3, sessionType: 'pull' },
  { id: 'slot_vendredi', weekday: 5, sessionType: 'course' },
  { id: 'slot_dimanche', weekday: 0, sessionType: 'legs' },
];

export const weekdayLabels = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
export const weekdayLabelsFull = [
  'Dimanche',
  'Lundi',
  'Mardi',
  'Mercredi',
  'Jeudi',
  'Vendredi',
  'Samedi',
];

export const runWarmup = [
  'Marche rapide ou trottinement très léger — 3 min',
  'Quelques foulées progressives pour monter en allure — 2 min',
];

export const weeklyRunGoalKm = 8;
