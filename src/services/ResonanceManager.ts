import { ref, readonly } from 'vue';

/**
 * ResonanceManager: Manages the lifecycle of the SovereignSpectral Engine.
 * Implements a Singleton pattern to ensure only one worker thread exists.
 */
class ResonanceManager {
  private worker: Worker | null = null;
  
  // Reactivity: Expose values as Readonly to prevent external mutation
  private _resonanceIndex = ref<number>(0);
  public readonly resonanceIndex = readonly(this._resonanceIndex);
  
  private _isTransmuting = ref<boolean>(false);
  public readonly isTransmuting = readonly(this._isTransmuting);

  constructor() {
    this.initWorker();
  }

  private initWorker() {
    // Vite-specific static worker import ensures correct bundling
    this.worker = new Worker(
      new URL('../workers/Abstraction_Worker.ts', import.meta.url), 
      { type: 'module' }
    );

    this.worker.onmessage = (e) => {
      const { transmutated, resonanceIndex } = e.data;
      if (transmutated) {
        this._resonanceIndex.value = resonanceIndex;
        this._isTransmuting.value = false;
      }
    };
  }

  /**
   * Transmits data to the WASM engine using transferable objects.
   * Transferable objects move memory ownership, which is zero-copy and O(1).
   */
  public transmute(buffer: Float32Array, window: Float32Array, sine: Float32Array) {
    if (!this.worker) return;
    
    this._isTransmuting.value = true;
    
    // Pass the underlying ArrayBuffers to the worker thread
    this.worker.postMessage({
      rawBuffer: buffer.buffer,
      windowBuffer: window.buffer,
      sineBuffer: sine.buffer,
      length: buffer.length
    }, [buffer.buffer, window.buffer, sine.buffer]);
  }
}

// Export a singleton instance
export const resonanceManager = new ResonanceManager();