// Render a motion source page (default tools/hover-healthee-app.html; set SRC, W, H for others) to JPEG frames for frames2mp4.swift.
// usage: node tools/render-hover.mjs <framesDir> [fps] [secs] [scale]
import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';
const [out, fps = 30, secs = 6, scale = 1] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--allow-file-access-from-files'] });
const p = await b.newPage();
await p.setViewport({ width: Number(process.env.W || 600), height: Number(process.env.H || 600), deviceScaleFactor: Number(scale) });
await p.goto('file://' + path.resolve('' + (process.env.SRC || 'hover-healthee-app.html') + '') + '?render=1', { waitUntil: 'load' });
await p.evaluate(() => window.ready);
const n = Math.round(fps * secs);
for (let i = 0; i < n; i++) {
  await p.evaluate(t => window.setTime(t), i / fps);
  await p.screenshot({ path: `${out}/f${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92, clip: { x: 0, y: 0, width: Number(process.env.W || 600), height: Number(process.env.H || 600) } });
}
console.log('frames', n);
await b.close();
