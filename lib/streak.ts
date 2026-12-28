import { daysBetween, localDateKey } from "./dates";

export type StreakSnapshot = {
  streakCount: number;
  lastShowUpDate: string | null;
  showUpDates: string[];
};

/**
 * Never miss twice:
 * - Showing up today starts or continues the streak.
 * - Missing one calendar day keeps the streak alive.
 * - Missing two consecutive calendar days resets it.
 */
export function applyShowUp(prev: StreakSnapshot, today = localDateKey()): StreakSnapshot {
  const dates = prev.showUpDates.includes(today)
    ? prev.showUpDates
    : [...prev.showUpDates, today].sort();

  if (prev.lastShowUpDate === today) {
    return { ...prev, showUpDates: dates, lastShowUpDate: today };
  }

  if (!prev.lastShowUpDate) {
    return { streakCount: 1, lastShowUpDate: today, showUpDates: dates };
  }

  const gap = daysBetween(prev.lastShowUpDate, today);
  if (gap <= 0) {
    return { ...prev, showUpDates: dates };
  }
  if (gap <= 2) {
    return {
      streakCount: prev.streakCount + 1,
      lastShowUpDate: today,
      showUpDates: dates,
    };
  }
  return { streakCount: 1, lastShowUpDate: today, showUpDates: dates };
}

export function visibleStreak(prev: StreakSnapshot, today = localDateKey()): number {
  if (!prev.lastShowUpDate) return 0;
  const gap = daysBetween(prev.lastShowUpDate, today);
  if (gap >= 3) return 0;
  return prev.streakCount;
}

export function streakHint(prev: StreakSnapshot, today = localDateKey()): string {
  if (!prev.lastShowUpDate) {
    return "Show up today. Quick Mode counts.";
  }
  const gap = daysBetween(prev.lastShowUpDate, today);
  if (gap <= 0) return "You already showed up today.";
  if (gap === 1) return "A new day. One short session keeps the streak.";
  if (gap === 2) return "You missed yesterday. Never miss twice — a 5-minute Quick Mode still counts.";
  return "The streak reset after two missed days. Start again with one small session.";
}
