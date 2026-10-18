export {};

import wasmUrl from '@/assets/wasm/SovereignSpectral.wasm?url';

let wasmInstance: any = null;
let windowPtr: number | null = null;
let sinePtr: number | null = null;
let currentWindowLength = 0;

const initWasm = async () => {
  try {
    // 1. Performance: Use streaming instantiation
    const { instance } = await WebAssembly.instantiateStreaming(fetch(wasmUrl), {
      env: {
        memory: new WebAssembly.Memory({ initial: 256, maximum: 512, shared: true }),
      }
    });
    wasmInstance = instance;
    console.log('[WORKER] SovereignSpectral Engine online.');
  } catch (err) {
    console.error('[WORKER] Critical WASM Load Failure:', err);
    throw err;
  }
};

const wasmReady = initWasm();

self.onmessage = async (e: MessageEvent) => {
  try {
    await wasmReady;
    const { rawBuffer, windowBuffer, sineBuffer, length } = e.data;
    if (!wasmInstance || !rawBuffer) return;

    // 2. Refresh HEAP references every time to avoid "Detached Buffer" errors
    const memory = wasmInstance.exports.memory;
    const samples = new Float32Array(rawBuffer);

    // Dynamic Allocation Logic
    if (windowPtr === null || currentWindowLength !== length) {
      if (windowPtr !== null) wasmInstance.exports.free(windowPtr);
      if (sinePtr !== null) wasmInstance.exports.free(sinePtr);
      windowPtr = wasmInstance.exports.malloc(length * 4);
      sinePtr = wasmInstance.exports.malloc(length * 4);
      currentWindowLength = length;
    }

    // 3. Update HEAP Views dynamically inside the handler
    const rawPtr = wasmInstance.exports.malloc(length * 4);
    new Float32Array(memory.buffer, rawPtr, length).set(samples);
    new Float32Array(memory.buffer, windowPtr!, length).set(new Float32Array(windowBuffer));
    new Float32Array(memory.buffer, sinePtr!, length).set(new Float32Array(sineBuffer));

    // Execution
    const resonanceIndex = wasmInstance.exports.transmute_spectral_density(rawPtr, windowPtr, sinePtr, length);

    // Cleanup
    wasmInstance.exports.free(rawPtr);

    self.postMessage({ transmutated: true, resonanceIndex, timestamp: Date.now() });
  } catch (err) {
    self.postMessage({ transmutated: false, error: 'Transmutation fault' });
  }
};