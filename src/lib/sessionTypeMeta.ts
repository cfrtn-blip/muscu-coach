import type { SessionType } from '../types';

export const sessionTypeMeta: Record<SessionType, { label: string; color: string }> = {
  push: { label: 'Push', color: 'var(--push)' },
  pull: { label: 'Pull', color: 'var(--pull)' },
  legs: { label: 'Legs', color: 'var(--legs)' },
  course: { label: 'Course', color: 'var(--run)' },
};
