// Illustrations vectorielles minimalistes, 100% locales (aucune image chargée depuis
// Internet). Un pictogramme par mouvement, dans le style épuré de l'application.
import type { ReactNode } from 'react';

interface Props {
  imageKey: string;
  className?: string;
}

const common = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function Body() {
  return <circle cx="32" cy="10" r="4" {...common} />;
}

const paths: Record<string, ReactNode> = {
  dumbbell_press_flat: (
    <>
      <rect x="10" y="28" width="44" height="8" rx="3" {...common} />
      <line x1="16" y1="24" x2="16" y2="40" {...common} />
      <line x1="48" y1="24" x2="48" y2="40" {...common} />
      <path d="M20 46 Q32 38 44 46" {...common} />
    </>
  ),
  machine_press: (
    <>
      <rect x="8" y="44" width="48" height="6" rx="2" {...common} />
      <line x1="20" y1="44" x2="20" y2="22" {...common} />
      <line x1="44" y1="44" x2="44" y2="22" {...common} />
      <rect x="14" y="16" width="36" height="8" rx="3" {...common} />
    </>
  ),
  pec_deck: (
    <>
      <circle cx="32" cy="30" r="14" {...common} />
      <path d="M20 22 Q32 32 44 22" {...common} />
      <path d="M20 38 Q32 32 44 38" {...common} />
    </>
  ),
  dumbbell_press_overhead: (
    <>
      <Body />
      <line x1="32" y1="16" x2="32" y2="34" {...common} />
      <line x1="18" y1="8" x2="46" y2="8" {...common} />
      <line x1="18" y1="4" x2="18" y2="12" {...common} />
      <line x1="46" y1="4" x2="46" y2="12" {...common} />
      <path d="M22 46 L32 34 L42 46" {...common} />
    </>
  ),
  lateral_raise: (
    <>
      <Body />
      <line x1="32" y1="16" x2="32" y2="38" {...common} />
      <line x1="32" y1="22" x2="14" y2="18" {...common} />
      <line x1="32" y1="22" x2="50" y2="18" {...common} />
      <circle cx="12" cy="18" r="3" {...common} />
      <circle cx="52" cy="18" r="3" {...common} />
      <path d="M24 46 L32 38 L40 46" {...common} />
    </>
  ),
  pulley_pushdown: (
    <>
      <line x1="32" y1="6" x2="32" y2="24" {...common} />
      <circle cx="32" cy="6" r="3" {...common} />
      <Body />
      <line x1="30" y1="16" x2="30" y2="30" {...common} />
      <line x1="30" y1="30" x2="22" y2="44" {...common} />
      <line x1="30" y1="30" x2="38" y2="44" {...common} />
    </>
  ),
  dumbbell_overhead_extension: (
    <>
      <Body />
      <line x1="32" y1="16" x2="32" y2="22" {...common} />
      <path d="M26 10 Q32 4 38 10" {...common} />
      <line x1="26" y1="8" x2="26" y2="14" {...common} />
      <line x1="38" y1="8" x2="38" y2="14" {...common} />
      <path d="M22 46 L32 22 L42 46" {...common} />
    </>
  ),
  pulley_lat_pulldown: (
    <>
      <line x1="32" y1="4" x2="32" y2="14" {...common} />
      <line x1="16" y1="14" x2="48" y2="14" {...common} />
      <Body />
      <line x1="32" y1="16" x2="32" y2="32" {...common} />
      <path d="M32 20 L20 16" {...common} />
      <path d="M32 20 L44 16" {...common} />
      <path d="M22 46 L32 32 L42 46" {...common} />
    </>
  ),
  pulley_seated_row: (
    <>
      <rect x="10" y="40" width="44" height="4" {...common} />
      <circle cx="40" cy="26" r="4" {...common} />
      <line x1="36" y1="30" x2="22" y2="38" {...common} />
      <line x1="40" y1="30" x2="40" y2="38" {...common} />
      <line x1="16" y1="20" x2="22" y2="38" {...common} />
    </>
  ),
  dumbbell_row: (
    <>
      <rect x="6" y="38" width="20" height="4" rx="2" {...common} />
      <circle cx="40" cy="20" r="4" {...common} />
      <line x1="40" y1="24" x2="30" y2="38" {...common} />
      <line x1="30" y1="38" x2="46" y2="40" {...common} />
      <line x1="36" y1="28" x2="20" y2="30" {...common} />
      <circle cx="18" cy="31" r="3" {...common} />
    </>
  ),
  rear_delt_fly: (
    <>
      <circle cx="34" cy="18" r="4" {...common} />
      <line x1="34" y1="22" x2="26" y2="36" {...common} />
      <line x1="26" y1="36" x2="40" y2="40" {...common} />
      <line x1="30" y1="26" x2="14" y2="20" {...common} />
      <line x1="30" y1="26" x2="46" y2="20" {...common} />
      <circle cx="12" cy="20" r="3" {...common} />
      <circle cx="48" cy="20" r="3" {...common} />
    </>
  ),
  dumbbell_curl: (
    <>
      <Body />
      <line x1="32" y1="16" x2="32" y2="30" {...common} />
      <path d="M32 30 L22 40" {...common} />
      <circle cx="19" cy="42" r="3" {...common} />
      <line x1="42" y1="46" x2="32" y2="30" {...common} />
    </>
  ),
  hammer_curl: (
    <>
      <Body />
      <line x1="32" y1="16" x2="32" y2="30" {...common} />
      <path d="M32 30 L24 40" {...common} />
      <rect x="18" y="38" width="8" height="5" rx="1.5" {...common} />
      <line x1="42" y1="46" x2="32" y2="30" {...common} />
    </>
  ),
  goblet_squat: (
    <>
      <circle cx="32" cy="12" r="4" {...common} />
      <path d="M32 16 L32 28 Q24 36 24 46 M32 28 Q40 36 40 46" {...common} />
      <circle cx="32" cy="24" r="4" {...common} />
    </>
  ),
  leg_extension_machine: (
    <>
      <rect x="14" y="14" width="20" height="10" rx="3" {...common} />
      <line x1="24" y1="24" x2="24" y2="34" {...common} />
      <line x1="24" y1="34" x2="40" y2="40" {...common} />
      <circle cx="42" cy="41" r="3" {...common} />
    </>
  ),
  romanian_deadlift: (
    <>
      <circle cx="26" cy="12" r="4" {...common} />
      <path d="M26 16 L26 26 Q36 30 40 44" {...common} />
      <line x1="40" y1="30" x2="40" y2="46" {...common} />
      <line x1="30" y1="44" x2="48" y2="44" {...common} />
    </>
  ),
  lunge: (
    <>
      <circle cx="30" cy="10" r="4" {...common} />
      <line x1="30" y1="14" x2="30" y2="28" {...common} />
      <path d="M30 28 L20 46" {...common} />
      <path d="M30 28 L42 36 L38 46" {...common} />
    </>
  ),
  glute_bridge: (
    <>
      <path d="M12 40 L24 40 Q36 24 48 40" {...common} />
      <circle cx="10" cy="40" r="3" {...common} />
    </>
  ),
  calf_raise: (
    <>
      <circle cx="32" cy="12" r="4" {...common} />
      <line x1="32" y1="16" x2="32" y2="36" {...common} />
      <path d="M32 36 L26 48 M32 36 L26 44 L34 44" {...common} />
    </>
  ),
  plank: (
    <>
      <circle cx="12" cy="30" r="4" {...common} />
      <line x1="16" y1="32" x2="52" y2="40" {...common} />
      <line x1="16" y1="38" x2="20" y2="46" {...common} />
      <line x1="48" y1="44" x2="52" y2="46" {...common} />
    </>
  ),
  push_up: (
    <>
      <circle cx="12" cy="30" r="4" {...common} />
      <line x1="16" y1="32" x2="52" y2="40" {...common} />
      <line x1="20" y1="34" x2="14" y2="44" {...common} />
      <line x1="40" y1="38" x2="44" y2="48" {...common} />
    </>
  ),
  leg_curl_machine: (
    <>
      <rect x="10" y="12" width="30" height="8" rx="3" {...common} />
      <line x1="20" y1="20" x2="20" y2="34" {...common} />
      <path d="M20 34 L40 34" {...common} />
      <path d="M40 34 Q48 34 48 26" {...common} />
      <circle cx="48" cy="24" r="3" {...common} />
    </>
  ),
  hip_adduction: (
    <>
      <rect x="10" y="12" width="44" height="8" rx="3" {...common} />
      <line x1="24" y1="20" x2="18" y2="40" {...common} />
      <line x1="40" y1="20" x2="46" y2="40" {...common} />
      <path d="M18 40 Q32 30 46 40" {...common} />
    </>
  ),
  crunch: (
    <>
      <path d="M10 42 Q24 38 28 28" {...common} />
      <circle cx="30" cy="24" r="4" {...common} />
      <path d="M30 42 L30 32" {...common} />
      <line x1="30" y1="42" x2="44" y2="42" {...common} />
    </>
  ),
};

export function ExerciseIllustration({ imageKey, className }: Props) {
  const content = paths[imageKey];
  return (
    <svg
      viewBox="0 0 64 54"
      className={className}
      role="img"
      aria-label="illustration de l'exercice"
    >
      {content ?? <circle cx="32" cy="27" r="20" {...common} />}
    </svg>
  );
}
