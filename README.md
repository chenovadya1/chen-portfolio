# Chen Ovadya — portfolio

A local copy of the Figma Sites portfolio (https://glue-equal-32005437.figma.site/), taken 2026-11-15.

## Open it
Double-click `index.html`. Or serve it locally:

```bash
python3 -m http.server 5210
```
then open http://localhost:5210

## Pages
- `index.html` and `project-arava.html` are hand-built from the Figma design (Portfolio file, section "New"),
  styled by `assets/v2.css`. Home scripts: `assets/home.js` (bio reveal), `assets/home-hover.js` (hover image).
- The other project pages are still the captured Figma Sites copies.

## What's here
- `index.html` + `project-*.html` — the 6 pages, desktop and mobile layouts both in each file (switch at 1000px)
- `assets/` — all images (original resolution), `assets/video/` — all videos, `assets/site.css`
- `reference/` — the raw HTML as Figma served it, for reference
- `tools/capture.mjs` — re-captures the live site (`cd tools && npm i`, then `node tools/capture.mjs .` from the root)
- `tools/compare.mjs` — screenshots local vs live to check they match

## Known (copied as is)
Typos from the original: "Graphig Designer", "Arava Institue", "Exebition" (fixed 2026-12-08), "Teal Geeen"/"Lime Geeen" in the Pepper palette,
and the Bituach Yashir page footer says "Project Name".
