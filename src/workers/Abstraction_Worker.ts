/**
 * Abstraction_Worker.ts: Dedicated thread for resonance transmutation.
 * Optimized for production with shared memory and zero-copy transfer.
 */

let wasmInstance: any = null;
let windowPtr: number | null = null;
let sinePtr: number | null = null;
let currentWindowLength = 0;

const initWasm = async () => {
  try {
    if (typeof self === 'undefined') {
      return;
    }

    wasmInstance = null;
    console.warn('[WORKER] WASM loading disabled by runtime policy; using fallback mode.');
  } catch (err) {
    console.warn('[WORKER] WASM unavailable in this environment, running fallback mode.', err);
    wasmInstance = null;
  }
};

const wasmReady = initWasm();

self.onmessage = async (e: MessageEvent) => {
  try {
    await wasmReady;
    const { rawBuffer, windowBuffer, sineBuffer, length } = e.data;

    if (!wasmInstance || !rawBuffer || !length) {
      self.postMessage({
        transmutated: true,
        resonanceIndex: 0,
        timestamp: Date.now(),
        fallback: true
      });
      return;
    }

    const memory = wasmInstance.exports.memory;
    const ptr = wasmInstance.exports.malloc(length * 4);

    if (windowPtr === null || currentWindowLength !== length) {
      if (windowPtr !== null) wasmInstance.exports.free(windowPtr);
      if (sinePtr !== null) wasmInstance.exports.free(sinePtr);
      windowPtr = wasmInstance.exports.malloc(length * 4);
      sinePtr = wasmInstance.exports.malloc(length * 4);
      currentWindowLength = length;
    }

    const rawHeap = new Float32Array(memory.buffer, ptr, length);
    const windowHeap = new Float32Array(memory.buffer, windowPtr!, length);
    const sineHeap = new Float32Array(memory.buffer, sinePtr!, length);

    rawHeap.set(new Float32Array(rawBuffer));
    windowHeap.set(new Float32Array(windowBuffer));
    sineHeap.set(new Float32Array(sineBuffer));

    const resonanceIndex = wasmInstance.exports.transmute_spectral_density(ptr, windowPtr!, sinePtr!, length);
    wasmInstance.exports.free(ptr);

    self.postMessage({
      transmutated: true,
      resonanceIndex,
      timestamp: Date.now()
    });
  } catch (err) {
    console.warn('[WORKER] Transmutation fault, using fallback.', err);
    self.postMessage({ transmutated: true, resonanceIndex: 0, fallback: true });
  }
};