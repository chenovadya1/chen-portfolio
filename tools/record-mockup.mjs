// Renders motion/healthee-mockup.html frame by frame for the full length of the welcome recording.
// Usage: node tools/record-mockup.mjs <framesDir> [fps=30]   then: swift tools/frames2mp4.swift <framesDir> motion/healthee-mockup.mp4 30
import puppeteer from './node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
import fs from 'node:fs';
const dir = process.argv[2], fps = +process.argv[3] || 30;
fs.mkdirSync(dir, { recursive: true });
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); await p.setViewport({ width: 928, height: 1152, deviceScaleFactor: 2 });
await p.goto('file://' + new URL('../motion/healthee-mockup.html', import.meta.url).pathname + '?render=1', { waitUntil: 'load' });
await p.evaluate(() => window.ready);
const N = Math.floor(fps * await p.evaluate(() => document.getElementById('v').duration));
for (let i = 0; i < N; i++) {
  await p.evaluate((t) => window.setTime(t), i / fps);
  await p.screenshot({ path: `${dir}/f${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 });
}
await b.close();
console.log('frames', N);
