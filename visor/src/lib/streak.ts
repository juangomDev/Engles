import { addDaysIso } from './srs';
import type { UserProgress } from '../types/progress';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Normalize and sort unique YYYY-MM-DD study dates. */
export function normalizeStudyDays(days: unknown): string[] {
  if (!Array.isArray(days)) return [];
  const unique = new Set<string>();
  for (const item of days) {
    if (typeof item === 'string' && ISO_DATE_RE.test(item)) {
      unique.add(item);
    }
  }
  return Array.from(unique).sort();
}

/** Collect all known study dates from explicit history and legacy activity timestamps. */
export function collectStudyDaySet(progress: UserProgress): Set<string> {
  const days = new Set<string>(normalizeStudyDays(progress.diasEstudio));

  for (const state of Object.values(progress.estadoTarjetasSrs ?? {})) {
    if (state?.ultimaRevision && ISO_DATE_RE.test(state.ultimaRevision)) {
      days.add(state.ultimaRevision);
    }
  }
  for (const exam of Object.values(progress.examenes ?? {})) {
    if (exam?.fechaUltimo && ISO_DATE_RE.test(exam.fechaUltimo)) {
      days.add(exam.fechaUltimo);
    }
  }
  if (
    progress.nuevasEstudiadasHoy?.cantidad > 0 &&
    ISO_DATE_RE.test(progress.nuevasEstudiadasHoy.fecha)
  ) {
    days.add(progress.nuevasEstudiadasHoy.fecha);
  }

  return days;
}

/** Record an ISO date in UserProgress.diasEstudio without duplicating entries. */
export function recordStudyDay(progress: UserProgress, dateIso: string): UserProgress {
  if (!ISO_DATE_RE.test(dateIso)) return progress;
  const current = normalizeStudyDays(progress.diasEstudio);
  if (current.includes(dateIso)) {
    return progress.diasEstudio === current ? progress : { ...progress, diasEstudio: current };
  }
  return {
    ...progress,
    diasEstudio: [...current, dateIso].sort(),
  };
}

/**
 * Calculate the active consecutive-day streak relative to todayIso.
 * Keeps yesterday's streak alive until the end of today so morning openers don't see 0.
 */
export function calculateStudyStreak(progress: UserProgress, todayIso: string): number {
  const days = collectStudyDaySet(progress);
  if (days.size === 0) return 0;

  let cursor = days.has(todayIso) ? todayIso : addDaysIso(todayIso, -1);
  if (!days.has(cursor)) return 0;

  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor = addDaysIso(cursor, -1);
  }
  return streak;
}
