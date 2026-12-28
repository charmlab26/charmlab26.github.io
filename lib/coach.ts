import type { CoachResult, VoiceMetrics } from "./types";

export const FILLER_PATTERNS: { key: string; re: RegExp }[] = [
  { key: "um", re: /\bum+\b/gi },
  { key: "uh", re: /\buh+\b/gi },
  { key: "er", re: /\ber+\b/gi },
  { key: "like", re: /\blike\b/gi },
  { key: "you know", re: /\byou know\b/gi },
  { key: "so", re: /(^|[.!?]\s+)so\b/gi },
  { key: "i mean", re: /\bi mean\b/gi },
  { key: "actually", re: /\bactually\b/gi },
];

export function countFillers(transcript: string): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const filler of FILLER_PATTERNS) {
    const matches = transcript.match(filler.re);
    counts[filler.key] = matches?.length ?? 0;
  }
  return counts;
}

export function wordCount(transcript: string): number {
  return transcript
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function estimateWpm(transcript: string, durationSec: number): number | null {
  if (!transcript.trim() || durationSec < 3) return null;
  return Math.round((wordCount(transcript) / durationSec) * 60);
}

export function analyzeTranscript(
  transcript: string,
  durationSec: number,
  metrics?: Partial<VoiceMetrics> | null,
): CoachResult {
  const fillers = countFillers(transcript);
  const fillerCount = Object.values(fillers).reduce((sum, n) => sum + n, 0);
  const words = wordCount(transcript);
  const wpm = metrics?.wpm ?? estimateWpm(transcript, durationSec);
  const questionsAsked = (transcript.match(/\?/g) ?? []).length;
  const storyConcise = words > 0 && words <= 90 && durationSec <= 40;
  const tips: string[] = [];

  if (fillerCount >= 3) {
    tips.push("Swap the next filler for a one-second silent pause. Silence reads as calm, not empty.");
  } else if (fillerCount > 0) {
    tips.push("You only used a few fillers. Keep the pause — it makes the next sentence land.");
  } else if (words > 8) {
    tips.push("Clean delivery. Keep leaving a beat after the important sentence.");
  }

  if (wpm && wpm > 170) {
    tips.push("A little quick. Try one calm pause.");
  } else if (wpm && wpm >= 120 && wpm <= 160) {
    tips.push("Good pace. Keep that ease.");
  } else if (wpm && wpm < 110 && words > 12) {
    tips.push("A slightly livelier pace will help warmth. Keep the pauses, just shorten the gaps between ideas.");
  }

  if (questionsAsked === 0 && words > 20) {
    tips.push("Add one follow-up question that picks up a specific detail they said.");
  } else if (questionsAsked >= 1) {
    tips.push("Good: you asked a question. Make the next one about their feeling or reason, not just the fact.");
  }

  if (words > 110) {
    tips.push("This ran long for a first conversation story. Aim for a 30-second version: setup, spark, turning point, landing.");
  } else if (words > 0 && words < 18 && durationSec > 20) {
    tips.push("Give one concrete detail — a place, a sensory beat, or a small surprise — so the story feels lived.");
  }

  if (metrics?.pauseCount === 0 && durationSec > 12) {
    tips.push("No silent pauses were detected. Leave one breath after your opening line.");
  }

  if (metrics?.pitchRangeHz != null && metrics.pitchRangeHz < 25 && durationSec > 8) {
    tips.push("Pitch stayed fairly flat. Try a warmer rise on the greeting and a softer landing at the end.");
  }

  if (tips.length === 0) {
    tips.push("Record one more take and keep the same warmth. Consistency is the skill.");
  }

  const summaryParts = [
    words ? `${words} words` : "No transcript yet",
    wpm ? `${wpm} WPM` : null,
    `${fillerCount} filler${fillerCount === 1 ? "" : "s"}`,
    `${questionsAsked} question${questionsAsked === 1 ? "" : "s"}`,
  ].filter(Boolean);

  return {
    source: "local",
    fillers,
    fillerCount,
    wpm,
    questionsAsked,
    wordCount: words,
    storyConcise,
    tips: tips.slice(0, 2),
    summary: summaryParts.join(" · "),
  };
}
