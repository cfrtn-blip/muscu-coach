import { getExerciseById } from '../data/exercises';
import type { RunSession, WorkoutSession } from '../types';

function escapeCsv(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows.map((row) => row.map(escapeCsv).join(',')).join('\n');
  const blob = new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function exportWorkoutSessionsCsv(sessions: WorkoutSession[]) {
  const rows: string[][] = [
    ['Date', 'Type de séance', 'Exercice', 'Série', 'Échauffement', 'Poids (kg)', 'Répétitions', 'RIR'],
  ];
  for (const session of sessions) {
    if (session.status !== 'completed') continue;
    for (const set of session.sets) {
      const exercise = getExerciseById(set.exerciseId);
      rows.push([
        new Date(session.startedAt).toLocaleString('fr-FR'),
        session.sessionType,
        exercise?.name ?? set.exerciseId,
        String(set.setIndex + 1),
        set.isWarmup ? 'oui' : 'non',
        set.weightKg !== null ? String(set.weightKg) : '',
        String(set.reps),
        set.rir !== null ? String(set.rir) : '',
      ]);
    }
  }
  downloadCsv(`muscu-coach-seances-${new Date().toISOString().slice(0, 10)}.csv`, rows);
}

export function exportRunSessionsCsv(runs: RunSession[]) {
  const rows: string[][] = [
    ['Date', 'Distance (km)', 'Durée (s)', 'Allure (min/km)', 'Ressenti', 'Notes'],
  ];
  for (const run of runs) {
    const paceSec = run.distanceKm > 0 ? run.durationSeconds / run.distanceKm : 0;
    const paceStr =
      paceSec > 0
        ? `${Math.floor(paceSec / 60)}:${Math.round(paceSec % 60)
            .toString()
            .padStart(2, '0')}`
        : '';
    rows.push([
      new Date(run.date).toLocaleDateString('fr-FR'),
      String(run.distanceKm),
      String(run.durationSeconds),
      paceStr,
      run.feeling ?? '',
      run.notes ?? '',
    ]);
  }
  downloadCsv(`muscu-coach-courses-${new Date().toISOString().slice(0, 10)}.csv`, rows);
}
