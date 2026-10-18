const { copyFileSync, existsSync, mkdirSync } = require('node:fs');
const { join } = require('node:path');

const targetDirectory = join(__dirname, '..', 'models');
const sourceDirectories = [
  join(__dirname, '..', 'models'),
  join(__dirname, '..', '..', 'public', 'models'),
];
const modelFiles = [
  'ssd_mobilenetv1_model-weights_manifest.json',
  'ssd_mobilenetv1_model-shard1',
  'ssd_mobilenetv1_model-shard2',
  'face_landmark_68_model-weights_manifest.json',
  'face_landmark_68_model-shard1',
  'face_recognition_model-weights_manifest.json',
  'face_recognition_model-shard1',
  'face_recognition_model-shard2',
];

mkdirSync(targetDirectory, { recursive: true });

let copied = 0;
for (const file of modelFiles) {
  const targetPath = join(targetDirectory, file);
  const existingLocalPath = join(sourceDirectories[0], file);
  const publicFallbackPath = join(sourceDirectories[1], file);

  if (existsSync(targetPath)) {
    console.log(`[copy-face-models] Found existing model asset in functions/models: ${targetPath}.`);
    copied += 1;
    continue;
  }

  const sourcePath = existsSync(existingLocalPath) ? existingLocalPath : publicFallbackPath;
  if (!existsSync(sourcePath)) {
    console.warn(`[copy-face-models] Missing model asset: ${sourcePath}. Skipping.`);
    continue;
  }

  copyFileSync(sourcePath, targetPath);
  copied += 1;
}

if (copied === 0) {
  console.warn('[copy-face-models] No model assets were copied because none were present in functions/models or public/models.');
}
