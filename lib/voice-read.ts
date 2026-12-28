import type { VoiceMetrics } from "./types";

export type VoiceRead = { label: string; value: string; hint?: string };

/** Plain-language live volume read, with the target zone named. */
export function volumeCue(volume: number, active: boolean): string {
  if (!active && volume === 0) return "Speak to see your level";
  if (volume < 8) return "Quiet — a little soft";
  if (volume <= 70) return "Clear level";
  return "Loud — ease back a touch";
}

/** Plain-language live pitch-variety read. */
export function melodyCue(rangeHz: number | null): string {
  if (rangeHz == null) return "Waiting for your voice";
  if (rangeHz < 22) return "Flat — add a little melody";
  if (rangeHz < 55) return "Steady melody";
  return "Expressive melody";
}

export function pauseCue(pauses: number): string {
  if (pauses === 0) return "No pauses yet";
  return pauses + (pauses === 1 ? " calm pause" : " calm pauses");
}

/** Plain-language summary of a finished take, instead of raw ranges and Hz. */
export function takeRead(metrics: VoiceMetrics): VoiceRead[] {
  const reads: VoiceRead[] = [];
  if (metrics.wpm) {
    const wpm = metrics.wpm;
    reads.push({
      label: "Pace",
      value: wpm < 110 ? "slow and deliberate" : wpm <= 165 ? "relaxed" : wpm <= 190 ? "a bit quick" : "rushed",
      hint: wpm >= 110 && wpm <= 165 ? "In the relaxed zone (about 110–165 words/min)" : "Relaxed zone: about 110–165 words/min",
    });
  } else {
    reads.push({ label: "Length", value: metrics.durationSec + " seconds" });
  }
  reads.push({
    label: "Pauses",
    value: metrics.pauseCount === 0 ? "none over 1 second" : metrics.pauseCount + " calm",
    hint: metrics.pauseCount === 0 ? "Try leaving one quiet beat between thoughts." : undefined,
  });
  if (metrics.speechSupported && metrics.transcript.trim()) {
    reads.push({
      label: "Fillers",
      value: metrics.fillerCount === 0 ? "none" : String(metrics.fillerCount),
      hint: metrics.fillerCount > 1 ? "Swap the next filler for a silent pause." : undefined,
    });
  }
  const peak = Math.round(Math.max(0, Math.min(1, metrics.volumeMax)) * 280);
  reads.push({
    label: "Volume",
    value: peak < 8 ? "soft — speak a little closer or louder" : peak > 95 ? "very loud — ease back a touch" : "clear",
  });
  if (metrics.pitchRangeHz != null) {
    reads.push({
      label: "Melody",
      value: metrics.pitchRangeHz < 22 ? "fairly flat" : metrics.pitchRangeHz < 55 ? "steady" : "expressive",
    });
  }
  return reads;
}
