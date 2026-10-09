// 1. Vite imports the file and returns the public URL
import wasmUrl from '@/assets/wasm/substrate.wasm?url';

export const loadSubstrateModule = async () => {
  try {
    // 2. Fetch the optimized WASM binary
    const response = await fetch(wasmUrl);
    const buffer = await response.arrayBuffer();

    // 3. Instantiate the module
    const { instance } = await WebAssembly.instantiate(buffer, {
      env: { /* imports for the WASM module */ }
    });

    return instance.exports;
  } catch (err) {
    console.error("WASM_INIT_FAILURE:", err);
    throw err;
  }
};