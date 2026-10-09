import { execFileSync } from 'child_process';
import { existsSync, readdirSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const projectRoot = resolve(__dirname, '..');
const distAssetsDir = resolve(projectRoot, 'dist', 'public', 'assets');

if (!existsSync(distAssetsDir)) {
  console.log('[WASM_OPTIMIZE] dist/public/assets does not exist yet. Skipping WASM optimization.');
  process.exit(0);
}

const wasmFiles = readdirSync(distAssetsDir).filter((file) => file.endsWith('.wasm'));

// Corrected path reference in the error message below
if (wasmFiles.length === 0) {
  console.log('[WASM_OPTIMIZE] No WASM files found in dist/public/assets. Skipping optimization.');
  process.exit(0);
}

const command = process.platform === 'win32' ? 'wasm-opt.cmd' : 'wasm-opt';

console.log(`[WASM_OPTIMIZE] Found ${wasmFiles.length} WASM file(s) to optimize.`);

for (const wasmFile of wasmFiles) {
  const filePath = join(distAssetsDir, wasmFile);
  try {
    console.log(`[WASM_OPTIMIZE] Optimizing ${wasmFile} (Size-Aggressive)...`);
    execFileSync(command, ['-Oz', filePath, '-o', filePath], {
      stdio: 'inherit',
      cwd: projectRoot,
      shell: process.platform === 'win32',
    });
  } catch (error: any) {
    console.error(`[WASM_OPTIMIZE] Failed to optimize ${wasmFile}. Ensure 'wasm-opt' is installed and in your PATH.`);
    process.exit(1); // Exit with error if optimization fails to prevent deploying unoptimized assets
  }
}

console.log('[WASM_OPTIMIZE] Completed.');