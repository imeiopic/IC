const { copyFileSync, mkdirSync } = require('node:fs');
const { join } = require('node:path');

const sourceDirectory = join(__dirname, '..', '..', 'public', 'models');
const targetDirectory = join(__dirname, '..', 'models');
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
for (const file of modelFiles) {
  copyFileSync(join(sourceDirectory, file), join(targetDirectory, file));
}
