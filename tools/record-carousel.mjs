// Renders motion/healthee-carousel.html frame by frame (deterministic), then encodes to MP4 with tools/frames2mp4.swift.
// Usage: node tools/record-carousel.mjs <framesDir> [scale=2] [fps=30] [seconds=24]
import puppeteer from './node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
import fs from 'node:fs';
const [dir, scale = 2, fps = 30, secs = 24] = [process.argv[2], +process.argv[3] || 2, +process.argv[4] || 30, +process.argv[5] || 24];
fs.mkdirSync(dir, { recursive: true });
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); await p.setViewport({ width: 1440, height: 709, deviceScaleFactor: scale });
await p.goto('file://' + new URL('../motion/healthee-carousel.html', import.meta.url).pathname + '?render=1', { waitUntil: 'load' });
await p.evaluate(() => window.ready);
const N = Math.round(fps * secs), t0 = Date.now();
for (let i = 0; i < N; i++) {
  await p.evaluate((t) => window.setTime(t), i / fps);
  await p.screenshot({ path: `${dir}/f${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 });
  if (i % 60 === 0) console.log(`frame ${i}/${N} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
await b.close();
console.log('frames done');
