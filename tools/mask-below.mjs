// Paint the app ground over everything from the first "insurance blue" row down, frame by frame,
// so a cropped recording shows only the block above it. Writes JPEG frames for frames2mp4.swift.
// usage: node tools/mask-below.mjs <in.mp4> <framesDir> [fps] [secs]
import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';
const [src, out, fps = 30, secs = 3] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); await p.goto('file:///tmp');
const n = Math.round(fps * secs);
for (let i = 0; i < n; i++) {
  const data = await p.evaluate(async (src, t) => {
    const v = window.__v || (window.__v = Object.assign(document.createElement('video'), { muted: true, src: 'file://' + src }));
    if (v.readyState < 2) await new Promise(r => v.addEventListener('loadeddata', r, { once: true }));
    v.currentTime = Math.min(t, v.duration - 0.001); await new Promise(r => v.addEventListener('seeked', r, { once: true }));
    const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
    const g = c.getContext('2d'); g.drawImage(v, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data, W = c.width;
    let cut = c.height;
    for (let y = 0; y < c.height; y++) { const i = (y * W + Math.round(W * 0.5)) * 4; if (d[i + 2] > 200 && d[i + 2] - d[i] > 18) { cut = y; break; } }
    if (cut < c.height) { g.fillStyle = 'rgb(249,244,241)'; g.fillRect(0, Math.max(0, cut - 14), c.width, c.height); }
    return c.toDataURL('image/jpeg', 0.92);
  }, path.resolve(src), i / fps);
  fs.writeFileSync(`${out}/f${String(i).padStart(4, '0')}.jpg`, Buffer.from(data.split(',')[1], 'base64'));
}
console.log('frames', n);
await b.close();
