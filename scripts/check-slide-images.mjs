import https from 'node:https';
import { URL } from 'node:url';

const imageUrls = [
  'https://iopic.world/images/iopicworld.jpg',
  'https://iopic.world/images/together.jpg',
  'https://iopic.world/images/constructing.jpg',
  'https://iopic.world/images/inislogical.jpg',
  'https://iopic.world/images/itfly.jpg',
  'https://iopic.world/images/relogistic.jpg',
  'https://iopic.world/images/image1.png',
  'https://iopic.world/images/image2.png',
  'https://iopic.world/images/image3.png',
  'https://iopic.world/images/noisestop.png',
  'https://iopic.world/images/reslogistic.jpg',
  'https://iopic.world/images/need&greed.jpg',
  'https://iopic.world/images/image6.png',
  'https://iopic.world/images/image7.png',
  'https://iopic.world/images/image8.png',
  'https://iopic.world/images/image9.png',
];

const checkUrl = (url) =>
  new Promise((resolve) => {
    const req = https.get(url, { method: 'HEAD' }, (res) => {
      res.resume();
      resolve({ url, ok: res.statusCode >= 200 && res.statusCode < 400 });
    });

    req.on('error', () => resolve({ url, ok: false }));
    req.setTimeout(15000, () => {
      req.destroy();
      resolve({ url, ok: false });
    });
  });

const run = async () => {
  const results = await Promise.all(imageUrls.map(checkUrl));
  const missing = results.filter((result) => !result.ok);

  if (missing.length > 0) {
    console.error('Missing slide images detected:');
    for (const item of missing) {
      console.error(`- ${item.url}`);
    }
    process.exit(1);
  }

  console.log(`All ${results.length} slide images are reachable.`);
};

run();
