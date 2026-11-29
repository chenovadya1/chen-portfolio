// Captures the live Figma Sites pages as static HTML with local assets.
// Each page is captured twice (desktop 1440px + mobile 390px) and both layout
// variants are merged into one file; the site's own breakpoint CSS (1000px)
// shows the right one.
// Usage: node tools/capture.mjs   (run from the project root)
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

const ORIGIN = 'https://glue-equal-32005437.figma.site';
const ROOT = path.resolve(process.argv[2] || '.');
// index.html and project-arava.html are now hand-built from the Figma "New" design
// (assets/v2.css) — don't re-capture them. Old captured versions: reference/captured/.
const PAGES = {
  'project-pepper': 'project-pepper.html',
  'project-bituach-yashir-app': 'project-bituach-yashir-app.html',
  'project-ffff-exebition': 'project-ffff-exebition.html',
  'project-border-index': 'project-border-index.html',
};

const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});
const page = await browser.newPage();

async function grab(url, width) {
  await page.setViewport({ width, height: 900 });
  await page.goto(url, { waitUntil: 'load', timeout: 60000 });
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  });
  await new Promise((r) => setTimeout(r, 3000));
  return page.evaluate(() => {
    const d = document.documentElement.cloneNode(true);
    d.querySelectorAll('script, link[rel=preload], link[rel=modulepreload], noscript').forEach((e) => e.remove());
    d.querySelectorAll('body *').forEach((e) => {
      if (e.children.length === 0 && /This site requires JavaScript/.test(e.textContent)) {
        let n = e; while (n.parentElement && n.parentElement.tagName !== 'BODY') n = n.parentElement; n.remove();
      }
    });
    d.querySelectorAll('video').forEach((v) => {
      const src = v.currentSrc || v.getAttribute('src');
      if (src) v.setAttribute('src', src);
      ['autoplay', 'muted', 'loop', 'playsinline'].forEach((a) => v.setAttribute(a, ''));
      v.removeAttribute('crossorigin');
    });
    const variant = d.querySelector('[data-breakpoint-id]');
    return {
      html: d.outerHTML,
      variant: variant ? variant.outerHTML : '',
      variantId: variant ? variant.getAttribute('data-breakpoint-id') : '',
      styles: [...d.querySelectorAll('head style')].map((s) => s.outerHTML),
    };
  });
}

for (const [slug, file] of Object.entries(PAGES)) {
  const url = `${ORIGIN}/${slug}`;
  const desk = await grab(url, 1440);
  const mob = await grab(url, 390);

  let html = desk.html;
  if (mob.variantId && mob.variantId !== desk.variantId) {
    // put the mobile variant right after the desktop one
    html = html.replace(desk.variant, desk.variant + mob.variant);
    // add any mobile-only style blocks
    const extra = mob.styles.filter((s) => !desk.styles.includes(s)).join('\n');
    const bp =
      `<style id="local-breakpoints">` +
      `@media (width < 1000px){[data-breakpoint-id="${desk.variantId}"]{display:none !important}}` +
      `@media (width >= 1000px){[data-breakpoint-id="${mob.variantId}"]{display:none !important}}` +
      `</style>`;
    html = html.replace('</head>', extra + '\n' + bp + '\n</head>');
  }
  html = '<!doctype html>\n' + html;

  html = html
    .replaceAll(ORIGIN, '')
    .replace(/\/_assets\/v11\/([0-9a-f]+\.(?:png|svg))(\?[wh]=\d+)?/g, 'assets/$1')
    .replace(/\/_videos\/v1\/([0-9a-f]+)/g, 'assets/video/$1.mp4')
    .replace(/\/_components\/v2\/[0-9a-f]+\.css/g, 'assets/site.css')
    .replace(/href="\/(project-[a-z-]+)"/g, 'href="$1.html"')
    .replace(/href="\/"/g, 'href="index.html"');

  // Header hover (all pages): hovering CV / Contact / Back keeps it dark and fades
  // the other header items to 15% — same as the home project list (replaces Figma's green hover).
  const H = `div:has(> a[href^="mailto:"])`;
  html = html.replace(
    '</head>',
    `<style id="local-header-hover">` +
      `${H} > *{transition:opacity .3s cubic-bezier(.4,0,.2,1)}` +
      `@media (hover:hover){${H}:has(> a:hover) > :not(:hover){opacity:.15}}` +
      `</style>\n</head>`
  );

  if (file === 'index.html') {
    // Home hover (Figma did this with JS): hovering a project fades the others to 15%.
    const hover =
      `<style id="local-home-hover">` +
      `a[href^="project-"] > div{transition:opacity .3s cubic-bezier(.4,0,.2,1)}` +
      `@media (hover:hover){` +
      `div:has(> a[href^="project-"]:hover) > a[href^="project-"]:not(:hover) > div{opacity:.15}` +
      `}</style>`;
    // Project titles a bit smaller than the original (108px -> 90px desktop, 52px -> 44px mobile)
    const titles =
      `<style id="local-home-titles">` +
      `p.text-\\[108px\\]{font-size:90px;letter-spacing:-1.8px}` +
      `p.text-\\[52px\\]{font-size:44px;letter-spacing:-0.88px}` +
      `</style>`;
    // Entrance on landing: header items, then the project titles, rise in one after another
    // (the bio's words follow, see assets/name-bio.js). fill-mode "backwards" so the
    // animation lets go when done and the hover fades keep working.
    const E = 'cubic-bezier(.2,.7,.2,1)';
    const intro =
      `<style id="local-home-intro">` +
      `@keyframes home-in{from{opacity:0;transform:translateY(10px)}}` +
      `@media (prefers-reduced-motion:no-preference){` +
      `[data-breakpoint-id] > :first-child > *{animation:home-in .5s ${E} backwards}` +
      `[data-breakpoint-id] > :first-child > :nth-child(2){animation-delay:.06s}` +
      `[data-breakpoint-id] > :first-child > :nth-child(3){animation-delay:.12s}` +
      `a[href^="project-"]{animation:home-in .6s ${E} backwards}` +
      [1, 2, 3, 4, 5].map((n) => `a[href^="project-"]:nth-child(${n}){animation-delay:${(0.18 + n * 0.07).toFixed(2)}s}`).join('') +
      `}</style>`;
    html = html.replace('</head>', hover + '\n' + titles + '\n' + intro + '\n</head>');
    // cursor-following preview image (assets/home-hover.js, images in assets/hover/)
    html = html.replace('</body>', '<script src="assets/home-hover.js"></script>\n<script src="assets/name-bio.js"></script>\n</body>');
  }

  // make CV / Contact clickable in the mobile layout (plain text in the original)
  html = html.replace('</body>', '<script src="assets/header-links.js"></script>\n</body>');

  fs.writeFileSync(path.join(ROOT, file), html);
  console.log('saved', file, html.length, desk.variantId, mob.variantId);
}

await browser.close();
