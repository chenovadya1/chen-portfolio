// Renders the For you feature tiles from tools/fy-tiles.html.
//   node tools/render-tiles.mjs            → assets/healthee-app/tiles/t1…t6.jpg (what the page uses)
//   node tools/render-tiles.mjs <dir> preview → previews with the motion clips drawn in, into <dir>
import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const preview = process.argv[3] === 'preview';
const outDir = preview ? process.argv[2] + '/' : ROOT + '/assets/healthee-app/tiles/';
fs.mkdirSync(outDir, { recursive: true });
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new',
  args: ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage(); await p.setViewport({ width: 1080, height: 1080, deviceScaleFactor: 1 });
for (let t = 1; t <= 6; t++) {
  await p.goto(`file://${ROOT}/tools/fy-tiles.html?t=${t}${preview ? '&preview' : ''}`, { waitUntil: 'load' });
  await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); });
  await new Promise(r => setTimeout(r, preview ? 1200 : 300));
  const el = await p.$('.tile');
  await el.screenshot({ path: outDir + `t${t}.jpg`, type: 'jpeg', quality: preview ? 80 : 86 });
}
// Ask / For you labels for the live glass toggle on the page (app font, rasterized; black, the page inverts the active one)
if (!preview) {
  for (const [name, text] of [['ask', 'Ask'], ['foryou', 'For you']]) {
    await p.goto(`file://${ROOT}/tools/fy-tiles.html?t=1`, { waitUntil: 'load' });   // a file page, so the local font may load
    await p.evaluate(h => { document.documentElement.innerHTML = h; }, `<style>@font-face{font-family:F;src:url('file:///Users/chen.ovadya/Healthee%20Projects/bolt-ds/assets/fonts/FoundersGrotesk-Medium.otf')}
      body{margin:0;background:transparent}span{display:inline-block;font:500 108px/1 F;letter-spacing:-0.01em;color:#000;padding:8px 4px}</style><span>${text}</span>`);
    await p.evaluate(async () => {   // load the face explicitly so the label can never fall back to another font
      const f = new FontFace('F', "url('file:///Users/chen.ovadya/Healthee%20Projects/bolt-ds/assets/fonts/FoundersGrotesk-Medium.otf')");
      document.fonts.add(await f.load());
    });
    const el = await p.$('span');
    await el.screenshot({ path: outDir + `toggle-${name}.png`, omitBackground: true });
  }
}
await b.close();
console.log('rendered to', outDir);
