export {};

/**
 * Abstraction_Worker.ts: Dedicated thread for resonance transmutation.
 * Uses a deterministic JavaScript fallback when WASM is unavailable.
 */

const computeResonance = (raw: Float32Array, window: Float32Array, sine: Float32Array) => {
  const length = Math.min(raw.length, window.length, sine.length);
  if (!length) return 0;

  let weightedSum = 0;
  let weight = 0;

  for (let i = 0; i < length; i += 1) {
    const sample = raw[i] * window[i] * (1 + Math.sin(sine[i]));
    weightedSum += sample;
    weight += Math.abs(window[i]) + Math.abs(sine[i]) + 1;
  }

  if (!weight) return 0;
  return Math.round((weightedSum / weight) * 1000);
};

self.onmessage = async (e: MessageEvent) => {
  try {
    const { rawBuffer, windowBuffer, sineBuffer, length } = e.data;

    if (!rawBuffer || !windowBuffer || !sineBuffer || !length) {
      self.postMessage({
        transmutated: true,
        resonanceIndex: 0,
        timestamp: Date.now(),
        fallback: true,
      });
      return;
    }

    const raw = new Float32Array(rawBuffer);
    const window = new Float32Array(windowBuffer);
    const sine = new Float32Array(sineBuffer);

    self.postMessage({
      transmutated: true,
      resonanceIndex: computeResonance(raw, window, sine),
      timestamp: Date.now(),
      fallback: true,
    });
  } catch (err) {
    console.warn('[WORKER] Transmutation fault, using fallback.', err);
    self.postMessage({ transmutated: true, resonanceIndex: 0, fallback: true });
  }
};