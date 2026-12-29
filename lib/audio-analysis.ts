export function rms(buffer: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < buffer.length; i += 1) {
    const sample = buffer[i] ?? 0;
    sum += sample * sample;
  }
  return Math.sqrt(sum / Math.max(1, buffer.length));
}

/** Autocorrelation F0 estimate, sufficient for a live practice meter. */
export function estimatePitchHz(buffer: Float32Array, sampleRate: number): number | null {
  const size = buffer.length;
  if (size < 32) return null;
  let bestOffset = -1;
  let bestCorrelation = 0;
  let foundGood = false;
  const minOffset = Math.floor(sampleRate / 500);
  const maxOffset = Math.min(Math.floor(sampleRate / 70), size - 1);
  const correlations = new Array<number>(maxOffset + 1).fill(0);

  for (let offset = minOffset; offset <= maxOffset; offset += 1) {
    let correlation = 0;
    for (let i = 0; i < size - offset; i += 1) {
      correlation += (buffer[i] ?? 0) * (buffer[i + offset] ?? 0);
    }
    correlation /= size - offset;
    correlations[offset] = correlation;
    if (correlation > 0.9 && correlation > bestCorrelation) {
      bestCorrelation = correlation;
      bestOffset = offset;
      foundGood = true;
    } else if (foundGood && correlation < bestCorrelation * 0.9) {
      break;
    }
  }

  if (!foundGood || bestOffset < 0) {
    bestCorrelation = 0;
    for (let offset = minOffset; offset <= maxOffset; offset += 1) {
      const correlation = correlations[offset] ?? 0;
      if (correlation > bestCorrelation) {
        bestCorrelation = correlation;
        bestOffset = offset;
      }
    }
  }

  if (bestOffset <= 0 || bestCorrelation < 0.01) return null;
  const pitch = sampleRate / bestOffset;
  if (pitch < 70 || pitch > 500) return null;
  return pitch;
}

export function yinPitchHz(buffer: Float32Array, sampleRate: number): number | null {
  const half = Math.floor(buffer.length / 2);
  if (half < 32) return estimatePitchHz(buffer, sampleRate);
  const yin = new Float32Array(half);
  for (let tau = 1; tau < half; tau += 1) {
    let sum = 0;
    for (let i = 0; i < half; i += 1) {
      const delta = (buffer[i] ?? 0) - (buffer[i + tau] ?? 0);
      sum += delta * delta;
    }
    yin[tau] = sum;
  }
  yin[0] = 1;
  let running = 0;
  for (let tau = 1; tau < half; tau += 1) {
    running += yin[tau] ?? 0;
    yin[tau] = running === 0 ? 1 : ((yin[tau] ?? 0) * tau) / running;
  }
  const threshold = 0.15;
  let tauEstimate = -1;
  for (let tau = 2; tau < half; tau += 1) {
    if ((yin[tau] ?? 1) < threshold) {
      while (tau + 1 < half && (yin[tau + 1] ?? 1) < (yin[tau] ?? 1)) tau += 1;
      tauEstimate = tau;
      break;
    }
  }
  if (tauEstimate < 0) return estimatePitchHz(buffer, sampleRate);
  const pitch = sampleRate / tauEstimate;
  if (pitch < 70 || pitch > 500) return estimatePitchHz(buffer, sampleRate);
  return pitch;
}

export function volumePercent(level: number): number {
  return Math.max(0, Math.min(100, Math.round(level * 280)));
}

export function pitchLabel(rangeHz: number | null): "Waiting" | "Monotone" | "Steady" | "Expressive" {
  if (rangeHz == null) return "Waiting";
  if (rangeHz < 22) return "Monotone";
  if (rangeHz < 55) return "Steady";
  return "Expressive";
}

/**
 * On-device speech-rate estimator using RMS energy-envelope syllable peaks.
 * Conversational English averages ~1.5 syllables per word.
 * Intended as a calm live guide (target zone ~120–160 WPM), not a clinical measurement.
 */
export class SyllablePaceTracker {
  private fastEnv = 0;
  private noiseFloor = 0.008;
  private inPeak = false;
  private peakMax = 0;
  private lastPeakAt = 0;
  private startedAt = 0;
  private peaks: number[] = [];
  private smoothedWpm: number | null = null;
  private readonly windowMs = 8000;
  private readonly minPeakGapMs = 135; // caps at ~7.4 syl/sec (~295 WPM)

  reset(nowMs = performance.now()): void {
    this.fastEnv = 0;
    this.noiseFloor = 0.008;
    this.inPeak = false;
    this.peakMax = 0;
    this.lastPeakAt = 0;
    this.startedAt = nowMs;
    this.peaks = [];
    this.smoothedWpm = null;
  }

  /** Feed an RMS sample and timestamp (ms); returns smoothed estimated WPM or null while warming up. */
  push(level: number, nowMs: number): number | null {
    if (this.startedAt === 0) this.startedAt = nowMs;

    // Fast envelope (~40ms feel at 60fps) tracks syllable nuclei; slow floor tracks ambient noise.
    this.fastEnv = this.fastEnv * 0.72 + level * 0.28;
    if (level < this.noiseFloor * 1.4) {
      this.noiseFloor = this.noiseFloor * 0.96 + level * 0.04;
    } else {
      this.noiseFloor = Math.min(0.035, this.noiseFloor * 0.996 + level * 0.004);
    }

    const onsetThreshold = Math.max(0.022, this.noiseFloor * 1.85);

    if (!this.inPeak) {
      if (this.fastEnv >= onsetThreshold && nowMs - this.lastPeakAt >= this.minPeakGapMs) {
        this.inPeak = true;
        this.peakMax = this.fastEnv;
        this.lastPeakAt = nowMs;
        this.peaks.push(nowMs);
      }
    } else {
      if (this.fastEnv > this.peakMax) {
        this.peakMax = this.fastEnv;
      } else if (this.fastEnv < Math.max(onsetThreshold * 0.72, this.peakMax * 0.68)) {
        this.inPeak = false;
        this.peakMax = 0;
      }
    }

    // Prune peaks outside rolling window
    const cutoff = nowMs - this.windowMs;
    while (this.peaks.length > 0 && (this.peaks[0] ?? 0) < cutoff) {
      this.peaks.shift();
    }

    const elapsedMs = nowMs - this.startedAt;
    if (elapsedMs < 1800 || this.peaks.length < 3) {
      return this.smoothedWpm;
    }

    // Compute rate over the effective span (at least 2.5s so early bursts don't spike)
    const spanSec = Math.max(2.5, Math.min(this.windowMs, elapsedMs) / 1000);
    const wordsEstimate = this.peaks.length / 1.5;
    const rawWpm = Math.max(60, Math.min(240, (wordsEstimate / spanSec) * 60));

    this.smoothedWpm =
      this.smoothedWpm == null
        ? Math.round(rawWpm)
        : Math.round(this.smoothedWpm * 0.8 + rawWpm * 0.2);

    return this.smoothedWpm;
  }

  currentWpm(): number | null {
    return this.smoothedWpm;
  }
}
