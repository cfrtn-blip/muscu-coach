import type { Exercise, ExercisePrescription, SetEntry } from '../types';

export interface ProgressionRecommendation {
  isFirstTime: boolean;
  recommendedWeightKg: number | null;
  targetReps: string;
  message: string;
}

const WEIGHTED_INCREMENT_KG = 2;

/**
 * Calcule la recommandation de charge pour la prochaine séance via une méthode
 * de double progression : on augmente d'abord les répétitions jusqu'au haut de
 * la fourchette avant d'augmenter la charge, avec une marge (RIR) suffisante.
 * Aucune série n'est jamais poussée jusqu'à l'échec musculaire.
 */
export function getProgressionRecommendation(
  exercise: Exercise,
  prescription: ExercisePrescription,
  lastWorkingSets: SetEntry[], // séries de travail (hors échauffement) de la dernière séance pour cet exercice
): ProgressionRecommendation {
  const targetReps = `${prescription.repsMin}-${prescription.repsMax} reps`;

  if (lastWorkingSets.length === 0) {
    return {
      isFirstTime: true,
      recommendedWeightKg: null,
      targetReps,
      message: exercise.isBodyweight
        ? `Première séance sur cet exercice : concentre-toi sur la technique, vise ${targetReps}.`
        : `Première séance sur cet exercice : choisis une charge légère qui te permet ${targetReps} en gardant 2-3 répétitions en réserve.`,
    };
  }

  const lastWeight = lastWorkingSets[0]?.weightKg ?? null;
  const allReachedTop = lastWorkingSets.every((s) => s.reps >= prescription.repsMax);
  const allReachedMin = lastWorkingSets.every((s) => s.reps >= prescription.repsMin);
  const hasEnoughMargin = lastWorkingSets.every((s) => s.rir === null || s.rir >= 1);

  if (exercise.isBodyweight) {
    if (allReachedTop && hasEnoughMargin) {
      return {
        isFirstTime: false,
        recommendedWeightKg: null,
        targetReps,
        message: `Dernière fois tu as atteint ${prescription.repsMax} reps sur toutes les séries. Essaie d'ajouter 1-2 répétitions, ou de ralentir le tempo.`,
      };
    }
    return {
      isFirstTime: false,
      recommendedWeightKg: null,
      targetReps,
      message: `Reste sur le même niveau de difficulté, vise ${targetReps} sur toutes les séries.`,
    };
  }

  if (lastWeight === null) {
    return {
      isFirstTime: false,
      recommendedWeightKg: null,
      targetReps,
      message: `Renseigne une charge de départ, vise ${targetReps}.`,
    };
  }

  if (allReachedTop && hasEnoughMargin) {
    return {
      isFirstTime: false,
      recommendedWeightKg: lastWeight + WEIGHTED_INCREMENT_KG,
      targetReps,
      message: `Objectif atteint sur toutes les séries avec marge suffisante. Essaie ${lastWeight + WEIGHTED_INCREMENT_KG} kg aujourd'hui, en revenant au bas de la fourchette (${prescription.repsMin} reps).`,
    };
  }

  if (allReachedMin) {
    return {
      isFirstTime: false,
      recommendedWeightKg: lastWeight,
      targetReps,
      message: `Garde ${lastWeight} kg et essaie d'ajouter des répétitions pour te rapprocher de ${prescription.repsMax}.`,
    };
  }

  return {
    isFirstTime: false,
    recommendedWeightKg: lastWeight,
    targetReps,
    message: `Garde ${lastWeight} kg cette séance et priorise une technique propre pour atteindre ${prescription.repsMin} reps sur chaque série.`,
  };
}
