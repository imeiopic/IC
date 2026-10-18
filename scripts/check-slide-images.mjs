import { existsSync } from 'node:fs';
import path from 'node:path';

const imagePaths = [
  'public/images/iopicworld.jpg',
  'public/images/together.jpg',
  'public/images/constructing.jpg',
  'public/images/image1.png',
  'public/images/image2.png',
  'public/images/image3.png',
  'public/images/tockenomics.jpg',
  'public/images/noisestop.png',
  'public/images/reslogistic.jpg',
  'public/images/need&greed.jpg',
  'public/images/image6.gif',
  'public/images/image7.png',
  'public/images/image8.png',
  'public/images/image9.png',
  'public/images/image10.png',
  'public/images/image11.png',
  'public/images/image12.png',
];

const missing = imagePaths.filter((filePath) => !existsSync(path.resolve(filePath)));

if (missing.length > 0) {
  console.error('Missing slide images detected:');
  for (const item of missing) {
    console.error(`- ${item}`);
  }
  process.exit(1);
}

console.log(`All ${imagePaths.length} slide images exist in the repo.`);
