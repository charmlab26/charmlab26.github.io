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
