import type { UserPreferences } from "./types";

let prefs: Pick<UserPreferences, "sound" | "haptics"> = {
  sound: false,
  haptics: true,
};

let audioCtx: AudioContext | null = null;

/** Keep feedback utility in sync with Settings toggles (D1). */
export function setFeedbackPreferences(next: Pick<UserPreferences, "sound" | "haptics">): void {
  prefs = { sound: Boolean(next.sound), haptics: Boolean(next.haptics) };
}

export function getFeedbackPreferences(): Pick<UserPreferences, "sound" | "haptics"> {
  return { ...prefs };
}

export function hapticsSupported(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
}

/**
 * Subtle tactile feedback. Respects Settings -> Haptics toggle (D1) and guards for iOS Safari.
 */
export function haptic(pattern: number | number[] = 10): void {
  if (!prefs.haptics) return;
  if (typeof navigator === "undefined") return;
  try {
    if (typeof navigator.vibrate === "function") navigator.vibrate(pattern);
  } catch {
    /* some browsers throw when vibration is blocked; ignore */
  }
}

/**
 * Calm, opt-in Web Audio chime (off by default per brand rules & D1).
 * Synthesizes a soft sine tone locally — no network requests, no external audio files.
 */
export function playChime(kind: "block" | "day" | "milestone" = "block"): void {
  if (!prefs.sound) return;
  if (typeof window === "undefined") return;
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    if (!audioCtx) audioCtx = new Ctor();
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => undefined);
    }
    const now = audioCtx.currentTime;
    const notes =
      kind === "milestone"
        ? [523.25, 659.25, 783.99]
        : kind === "day"
          ? [440, 554.37]
          : [523.25];
    notes.forEach((freq, idx) => {
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.045, now + idx * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.09 + 0.22);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.24);
    });
  } catch {
    /* ignore Web Audio restrictions */
  }
}

/** Light tap + optional chime for completing a part. */
export function hapticComplete(): void {
  haptic(12);
  playChime("block");
}

/** Gentle double pulse + optional chime for finishing a day. */
export function hapticDayDone(isMilestone = false): void {
  haptic(isMilestone ? [16, 45, 22, 45, 16] : [14, 40, 18]);
  playChime(isMilestone ? "milestone" : "day");
}
