import { execSync } from 'child_process';
import { existsSync, readdirSync, statSync, readFileSync, renameSync, unlinkSync, writeFileSync, rmSync } from 'fs';
import { createHash } from 'crypto';
import { brotliCompressSync, gzipSync, constants } from 'zlib';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

// Define __dirname for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Unified path: Points to the directory where Vite outputs production assets
const distAssetsPath = resolve(__dirname, '../dist/public/assets');

const wasmFiles = existsSync(distAssetsPath) 
  ? readdirSync(distAssetsPath).filter(f => f.startsWith('sovereign_wasm') && f.endsWith('.wasm'))
  : [];

const wasmPath = wasmFiles.length > 0 
  ? resolve(distAssetsPath, wasmFiles[0])
  : resolve(__dirname, '../src/sovereign_wasm.wasm');

if (!existsSync(wasmPath)) {
  console.error(`[WASM_OPTIMIZE] Error: WASM file not found at ${wasmPath}`);
  process.exit(1);
}

if (wasmFiles.length === 0) {
  console.warn('[WASM_OPTIMIZE] No distribution artifact found. Falling back to source file optimization.');
}

// --- Cleanup stale artifacts ---
if (wasmFiles.length > 0) {
  const currentWasmFilename = basename(wasmPath);
  const currentBrFilename = `${currentWasmFilename}.br`;
  const currentGzFilename = `${currentWasmFilename}.gz`;

  const allAssetFiles = readdirSync(distAssetsPath);
  const staleFiles = allAssetFiles.filter(f => 
    f.startsWith('sovereign_wasm') && 
    (f.endsWith('.wasm') || f.endsWith('.wasm.br') || f.endsWith('.wasm.gz')) &&
    f !== currentWasmFilename &&
    f !== currentBrFilename &&
    f !== currentGzFilename
  );

  for (const staleFile of staleFiles) {
    console.log(`[WASM_OPTIMIZE] Cleaning stale artifact: ${staleFile}`);
    rmSync(resolve(distAssetsPath, staleFile));
  }
}

const getHash = (path: string) => createHash('sha256').update(readFileSync(path)).digest('hex');

const tempPath = `${wasmPath}.opt.tmp`;
const sizeBefore = statSync(wasmPath).size;
const originalHash = getHash(wasmPath);

console.log(`[WASM_OPTIMIZE] Targeting production artifact: ${wasmPath}`);

try {
  // Optimization Phase
  execSync(`wasm-opt --verbose -Oz "${wasmPath}" -o "${tempPath}" --strip-debug`, { stdio: 'inherit' });
  
  if (!existsSync(tempPath)) throw new Error('Optimization failed to produce output.');

  const optimizedHash = getHash(tempPath);
  const sizeAfter = statSync(tempPath).size;

  if (originalHash === optimizedHash || sizeAfter > sizeBefore) {
    console.log(`[WASM_OPTIMIZE] Optimization discarded: Result is identical or larger. Preserving original.`);
    unlinkSync(tempPath);
  } else {
    renameSync(tempPath, wasmPath);
    console.log(`[WASM_OPTIMIZE] Size reduced by ${((1 - sizeAfter / sizeBefore) * 100).toFixed(2)}%`);
  }
  
  // Compression Phase (Sidecars for high-performance delivery)
  const finalBuffer = readFileSync(wasmPath);
  
  const compressedBr = brotliCompressSync(finalBuffer, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } });
  writeFileSync(`${wasmPath}.br`, compressedBr);
  
  const compressedGz = gzipSync(finalBuffer, { level: 9 });
  writeFileSync(`${wasmPath}.gz`, compressedGz);

  console.log(`[WASM_OPTIMIZE] Sidecars generated: .br and .gz`);
} catch (error) {
  console.error('[WASM_OPTIMIZE] Critical failure during optimization:', error);
  process.exit(1);
}