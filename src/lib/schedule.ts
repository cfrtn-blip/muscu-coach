import type { ScheduleSlot, Weekday } from '../types';
import { addDays, startOfDay } from './date';

export interface UpcomingSlot {
  date: Date;
  slot: ScheduleSlot;
  isToday: boolean;
}

/** Retourne le prochain créneau programmé à partir d'aujourd'hui (inclus). */
export function getNextUpcomingSlot(schedule: ScheduleSlot[], from = new Date()): UpcomingSlot | null {
  if (schedule.length === 0) return null;
  const today = startOfDay(from);
  for (let offset = 0; offset < 7; offset++) {
    const date = addDays(today, offset);
    const weekday = date.getDay() as Weekday;
    const slot = schedule.find((s) => s.weekday === weekday);
    if (slot) {
      return { date, slot, isToday: offset === 0 };
    }
  }
  return null;
}

export function getSlotForWeekday(schedule: ScheduleSlot[], weekday: Weekday): ScheduleSlot | undefined {
  return schedule.find((s) => s.weekday === weekday);
}
