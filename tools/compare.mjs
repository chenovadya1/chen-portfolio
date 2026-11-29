// Screenshots the local copy and the live site side by side for comparison.
// Usage: node tools/compare.mjs <outDir>
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import fs from 'node:fs';

const ORIGIN = 'https://glue-equal-32005437.figma.site';
const ROOT = path.resolve('.');
const OUT = path.resolve(process.argv[2] || 'compare-out');
fs.mkdirSync(OUT, { recursive: true });
const PAGES = ['', 'project-arava', 'project-pepper', 'project-bituach-yashir-app', 'project-ffff-exebition', 'project-border-index'];

const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required'],
});
const page = await browser.newPage();
const report = {};
for (const width of [1440, 390]) {
  await page.setViewport({ width, height: 900 });
  for (const slug of PAGES) {
    const local = 'file://' + path.join(ROOT, (slug || 'index') + '.html');
    for (const [kind, url] of [['local', local], ['live', `${ORIGIN}/${slug}`]]) {
      await page.goto(url, { waitUntil: 'load', timeout: 60000 });
      await page.evaluate(async () => {
        for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 100)); }
        window.scrollTo(0, 0);
      });
      await new Promise((r) => setTimeout(r, 2500));
      const info = await page.evaluate(() => ({
        H: document.documentElement.scrollHeight,
        brokenImgs: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).length,
        videos: [...document.querySelectorAll('video')].map((v) => v.readyState).join(','),
      }));
      report[`${width} ${slug || 'home'} ${kind}`] = info;
      await page.screenshot({ path: path.join(OUT, `${width}-${slug || 'home'}-${kind}.jpg`), fullPage: true, type: 'jpeg', quality: 50 });
    }
  }
}
console.log(JSON.stringify(report, null, 1));
await browser.close();
