import { blocksFor, getDay } from "./curriculum";
import type { AppState } from "./types";

const DAY_WINS: Record<number, string> = {
  1: "You recorded an unrehearsed baseline, so you know exactly where you start.",
  2: "You practiced arriving grounded and opening with a warm hello.",
  3: "You practiced relaxed eye contact that feels interested, not intense.",
  4: "You practiced letting your face show real warmth.",
  5: "You practiced listening fully and reflecting back what you heard.",
  6: "You practiced follow-up questions that turn small talk into connection.",
  7: "You finished the Week 1 checkpoint and saw how far you've come.",
  8: "You practiced short, vivid stories that invite a response.",
  9: "You practiced vocal variety and calm pauses instead of fillers.",
  10: "You practiced light, warm playfulness without forcing jokes.",
  11: "You practiced staying warm and steady through awkward moments.",
  12: "You practiced adding one vivid, natural touch to a story.",
  13: "You practiced blending warmth and confidence across a whole conversation.",
  14: "You recorded your unrehearsed Day 14 take to compare with Day 1.",
};

function sameLocalDay(iso: string, dateKey: string): boolean {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return false;
  const key = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  return key === dateKey;
}

/** One specific, true win for the day-complete moment, built only from local data. */
export function specificWin(state: AppState, day: number, dateKey: string): string {
  const metrics = state.lastLabMetrics;
  const voiceTakeToday = state.takes.some((take) => take.kind === "audio" && take.day === day && sameLocalDay(take.createdAt, dateKey));
  if (metrics && voiceTakeToday && metrics.pauseCount >= 2 && metrics.fillerCount <= 1) {
    return "You held " + metrics.pauseCount + " calm pauses with " + (metrics.fillerCount === 0 ? "no fillers" : "only 1 filler") + ".";
  }
  if (metrics && voiceTakeToday && metrics.pauseCount >= 2) {
    return "You held " + metrics.pauseCount + " calm pauses in your voice take.";
  }
  const card = state.scorecards.find((item) => item.day === day && item.note.trim().length > 0);
  if (card) {
    const note = card.note.trim();
    return "You noticed: “" + (note.length > 110 ? note.slice(0, 107).trimEnd() + "…" : note) + "”";
  }
  if (day === 1 && state.day1TakeId) return "You saved your unrehearsed Day 1 baseline, your starting point for the sprint.";
  if (day === 14 && state.day14Recorded) return DAY_WINS[14];
  if (state.quickModeCompletedDays.includes(day)) return "You showed up with the 5-minute Quick Mode and finished Day " + day + ".";
  if (state.liveMicroRepDone[String(day)]) return "You finished every part of Day " + day + " and tried the live micro-rep.";
  const base = DAY_WINS[day];
  if (base) return base;
  const count = blocksFor(day, state.preferredMode).length;
  return "You finished all " + count + " parts of " + getDay(day).title + ".";
}

/** Short local-only metric tags for the One Win recap card. */
export function winMetricChips(state: AppState, day: number, dateKey: string): string[] {
  const chips: string[] = [];
  const completion = state.completedDays[String(day)];
  if (completion?.mode === "quick") {
    chips.push("5-min Quick Mode");
  } else {
    const count = blocksFor(day, "full").length;
    chips.push(count + " parts done");
  }
  const metrics = state.lastLabMetrics;
  const voiceTakeToday = state.takes.some(
    (take) => take.kind === "audio" && take.day === day && sameLocalDay(take.createdAt, dateKey),
  );
  if (metrics && voiceTakeToday) {
    if (metrics.wpm) chips.push("~" + metrics.wpm + " WPM est.");
    if (metrics.pauseCount > 0) {
      chips.push(metrics.pauseCount + (metrics.pauseCount === 1 ? " calm pause" : " calm pauses"));
    }
  }
  if (state.liveMicroRepDone[String(day)]) {
    chips.push("Live micro-rep");
  }
  return chips;
}
