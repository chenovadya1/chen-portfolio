"""Adds the new header / intro / footer (Figma "New" design) to the captured project pages.

Reads the intro texts extracted from each page (JSON from the captured intro), writes the new markup
into the page and links assets/v2-chrome.css, which hides the old header/intro/footer.
Run from the project root:  python3 -I tools/apply-v2-chrome.py <intro.json>
Safe to re-run: it replaces its own previously inserted blocks.
"""
import html
import json
import re
import sys

ORDER = ['project-arava', 'project-pepper', 'project-healthee', 'project-bituach-yashir-app', 'project-ffff-exebition', 'project-border-index']
DENSE = {'project-bituach-yashir-app'}  # paragraphs/lists sit tight, headings separate the groups

data = json.load(open(sys.argv[1]))
esc = html.escape


def build(slug, blocks):
    i = ORDER.index(slug)
    prev_slug, next_slug = ORDER[i - 1], ORDER[(i + 1) % len(ORDER)]
    title = next(b['t'] for b in blocks if b['fs'] == '60px')
    tags = [b['t'] for b in blocks if b['fs'] == '16px' and b['x'] < 287]
    meta = [b['t'] for b in blocks if re.match(r'^(Year \d{4}|Made in )', b['t'])]
    body = [b for b in blocks if b['x'] >= 287 and b['t'] not in meta]
    split = min((b['x'] for b in body if b['x'] > 400), default=10 ** 6)
    cols = [[b for b in body if b['x'] < split], [b for b in body if b['x'] >= split]]

    def col(items, with_meta):
        out, ul = [], []
        def flush():
            if ul:
                out.append('<ul>' + ''.join(f'<li>{esc(t)}</li>' for t in ul) + '</ul>')
                ul.clear()
        for b in items:
            if b['li']:
                ul.append(b['t']); continue
            flush()
            if 'Bold' in b['ff']:
                out.append(f'<h3>{esc(b["t"])}</h3>')
            else:
                out.append(f'<p>{esc(b["t"])}</p>')
        flush()
        if with_meta:
            out.append('<div class="meta">' + ''.join(f'<span>{esc(m)}</span>' for m in meta) + '</div>')
        cls = ' class="dense"' if slug in DENSE else ''
        return f'<div{cls}>' + ''.join(out) + '</div>'

    top = f'''<!--v2-top--><div class="v2 v2-top">
  <div class="p-head-slot"><header class="p-header">
    <a class="name" href="index.html"><p>Chen Ovadya</p><p class="it">Graphic Designer</p></a>
    <nav class="p-nav t14"><a href="{prev_slug}.html">Previous</a><a href="{next_slug}.html">Next</a></nav>
  </header></div>
  <section class="p-intro">
    <div class="p-title"><h1>{esc(title)}</h1><div class="tags t16">{''.join(f'<span>{esc(t)}</span>' for t in tags)}</div></div>
    <div class="p-text t16">{col(cols[0], True)}{col(cols[1], False) if cols[1] else ''}<div class="meta meta-m">{''.join(f'<span>{esc(m)}</span>' for m in meta)}</div></div>
  </section>
</div><!--/v2-top-->'''
    foot = f'''<!--v2-foot--><div class="v2"><footer class="p-footer t14"><a href="{prev_slug}.html">Previous</a><span>{esc(title)}</span><a href="{next_slug}.html">Next</a></footer></div><script src="assets/project-scroll.js"></script><!--/v2-foot-->'''
    return top, foot


for slug, d in data.items():
    path = f'{slug}.html'
    page = open(path, encoding='utf-8').read()
    page = re.sub(r'<!--v2-top-->.*?<!--/v2-top-->\n?', '', page, flags=re.S)
    page = re.sub(r'<!--v2-foot-->.*?<!--/v2-foot-->\n?', '', page, flags=re.S)
    top, foot = build(slug, d['blocks'])
    if 'v2-chrome.css' not in page:
        page = page.replace('</head>', '<link rel="stylesheet" href="assets/v2-chrome.css">\n</head>', 1)
    page = re.sub(r'(<body[^>]*>)', lambda m: m.group(1) + '\n' + top + '\n', page, count=1)
    page = page.replace('<script', foot + '\n<script', 1) if '<script' in page.split('<body', 1)[1] else page.replace('</body>', foot + '\n</body>')
    open(path, 'w', encoding='utf-8').write(page)
    print('updated', path)
