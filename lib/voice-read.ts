import type { VoiceMetrics } from "./types";

export type VoiceRead = { label: string; value: string; hint?: string };
export type ZoneStatus = "idle" | "low" | "good" | "high";

export const PACE_MIN_WPM = 120;
export const PACE_MAX_WPM = 160;
export const VOLUME_CLEAR_MIN = 15;
export const VOLUME_CLEAR_MAX = 72;

/** Plain-language live pace read for the 120–160 WPM calm zone. */
export function paceZone(wpm: number | null, active: boolean): { status: ZoneStatus; text: string } {
  if (!active || wpm == null) {
    return { status: "idle", text: active ? "Listening for speech rhythm…" : "Speak to see your pace zone" };
  }
  if (wpm < PACE_MIN_WPM) {
    return { status: "low", text: `Slow & deliberate (~${wpm} WPM est.)` };
  }
  if (wpm <= PACE_MAX_WPM) {
    return { status: "good", text: `In calm zone (~${wpm} WPM est.)` };
  }
  if (wpm <= 185) {
    return { status: "high", text: `A bit quick (~${wpm} WPM est.)` };
  }
  return { status: "high", text: `Rushed — add a breath (~${wpm} WPM est.)` };
}

/** Map WPM onto 0–100% bar position (80–220 WPM scale). */
export function paceBarPercent(wpm: number | null): number {
  if (wpm == null) return 0;
  return Math.max(0, Math.min(100, Math.round(((wpm - 80) / (220 - 80)) * 100)));
}

/** Plain-language live volume read, with the target clear zone named. */
export function volumeZone(volume: number, active: boolean): { status: ZoneStatus; text: string } {
  if (!active && volume === 0) return { status: "idle", text: "Speak to see your level" };
  if (volume < VOLUME_CLEAR_MIN) return { status: "low", text: "Quiet — a little soft" };
  if (volume <= VOLUME_CLEAR_MAX) return { status: "good", text: "Clear level" };
  return { status: "high", text: "Loud — ease back a touch" };
}

export function volumeCue(volume: number, active: boolean): string {
  return volumeZone(volume, active).text;
}

/** Plain-language live pitch-variety read. */
export function melodyCue(rangeHz: number | null): string {
  if (rangeHz == null) return "Waiting for your voice";
  if (rangeHz < 22) return "Flat — add a little melody";
  if (rangeHz < 55) return "Steady melody";
  return "Expressive melody";
}

export function pauseCue(pauses: number): string {
  if (pauses === 0) return "No pauses over 1s yet";
  return pauses + (pauses === 1 ? " calm pause" : " calm pauses");
}

/** Plain-language summary of a finished take, instead of raw ranges and Hz. */
export function takeRead(metrics: VoiceMetrics): VoiceRead[] {
  const reads: VoiceRead[] = [];
  if (metrics.wpm) {
    const wpm = metrics.wpm;
    const approx = metrics.wpmSource === "estimate" ? " (est.)" : "";
    reads.push({
      label: "Pace",
      value:
        (wpm < PACE_MIN_WPM ? "slow and deliberate" : wpm <= PACE_MAX_WPM ? "in calm zone" : wpm <= 185 ? "a bit quick" : "rushed") +
        ` · ~${wpm} WPM${approx}`,
      hint:
        wpm >= PACE_MIN_WPM && wpm <= PACE_MAX_WPM
          ? "Right in the calm zone (about 120–160 words/min)."
          : "Calm zone: about 120–160 words/min (estimate).",
    });
  } else {
    reads.push({ label: "Length", value: metrics.durationSec + " seconds" });
  }
  reads.push({
    label: "Pauses",
    value: metrics.pauseCount === 0 ? "none over 1 second" : metrics.pauseCount + " calm (>1s)",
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
    value: peak < VOLUME_CLEAR_MIN ? "soft — speak a little closer or louder" : peak > 95 ? "very loud — ease back a touch" : "clear",
  });
  if (metrics.pitchRangeHz != null) {
    reads.push({
      label: "Melody",
      value: metrics.pitchRangeHz < 22 ? "fairly flat" : metrics.pitchRangeHz < 55 ? "steady" : "expressive",
    });
  }
  return reads;
}
