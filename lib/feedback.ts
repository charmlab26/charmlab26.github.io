/**
 * Subtle tactile feedback. navigator.vibrate exists on Android Chrome/Firefox but not on iOS Safari,
 * so every call is guarded and visual feedback is always the baseline.
 */
export function haptic(pattern: number | number[] = 10): void {
  if (typeof navigator === "undefined") return;
  try {
    if (typeof navigator.vibrate === "function") navigator.vibrate(pattern);
  } catch {
    /* some browsers throw when vibration is blocked; ignore */
  }
}

/** Light tap for completing a part. */
export function hapticComplete(): void {
  haptic(12);
}

/** Slightly longer, still gentle, double pulse for finishing a day. */
export function hapticDayDone(): void {
  haptic([14, 40, 18]);
}
