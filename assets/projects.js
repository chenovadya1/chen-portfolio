// ─────────────────────────────────────────────────────────────────────────────
//  PROJECTS ON / OFF
//  To hide a project from visitors, change  live: true  to  live: false.
//  To bring it back, change it to  live: true  again. That's all.
//
//  A hidden project:
//   • disappears from the home page list
//   • is skipped by the Previous / Next links on the other projects
//   • sends visitors who open its address straight back to the home page
//
//  To see hidden projects yourself, open the site once with ?preview=on
//  at the end of the address (for example  …/chen-portfolio/?preview=on).
//  That browser remembers it: hidden projects show on the home page faded,
//  with a small "Hidden" label on their page. ?preview=off turns it off.
//
//  Note: this hides projects from the site, but the files are still in the
//  public GitHub repo, so it is not a real lock for anything secret.
// ─────────────────────────────────────────────────────────────────────────────
window.PROJECTS = [
  { file: 'project-arava.html',              name: 'Arava Institute', live: true },
  { file: 'project-pepper.html',             name: 'PEPPER Bank',     live: true },
  { file: 'project-healthee-app.html',       name: 'Healthee App',    live: true },
  { file: 'project-healthee.html',           name: 'Healthee Illustrations', live: true },
  { file: 'project-bituach-yashir-app.html', name: 'Bituach Yashir',  live: false },
  { file: 'project-ffff-exebition.html',     name: 'FFFF Exhibition',  live: true },
  { file: 'project-border-index.html',       name: 'Border Index',    live: true },
];

(function () {
  var P = window.PROJECTS, KEY = 'chen-portfolio-preview';

  // ?preview=on / ?preview=off switches owner preview for this browser
  var q = location.search.match(/[?&]preview=(on|off)\b/);
  try { if (q) { if (q[1] === 'on') localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } } catch (e) {}
  var owner = false;
  try { owner = localStorage.getItem(KEY) === '1'; } catch (e) {}

  var here = location.pathname.split('/').pop() || 'index.html';
  var me = P.filter(function (p) { return p.file === here; })[0];
  var hidden = P.filter(function (p) { return !p.live; }).map(function (p) { return p.file; });

  if (me && !me.live) {
    var robots = document.createElement('meta');
    robots.name = 'robots'; robots.content = 'noindex';
    document.head.appendChild(robots);
    if (!owner) { location.replace('index.html'); return; }
  }
  if (!hidden.length) return;

  // home list: hide (or, for the owner, fade) the projects that are off, before the page paints
  var css = hidden.map(function (f) {
    return '.projects a[href="' + f + '"]' + (owner ? '{opacity:.3}' : '{display:none!important}');
  }).join('');
  if (me && !me.live) css += '.hidden-tag{position:fixed;left:50%;transform:translateX(-50%);bottom:16px;z-index:60;padding:6px 10px;border-radius:99px;background:#111;color:#fff;font:400 12px/1 Helvetica,Arial,sans-serif;letter-spacing:.02em}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  document.addEventListener('DOMContentLoaded', function () {
    // keep the home list's staggered entrance even when some rows are gone
    var i = 0;
    document.querySelectorAll('.projects a.project').forEach(function (a) {
      if (!owner && hidden.indexOf(a.getAttribute('href')) > -1) return;
      a.style.setProperty('--d', (0.15 + 0.07 * i++).toFixed(2) + 's');
    });

    if (!me) return;
    if (!me.live) {
      var tag = document.createElement('div');
      tag.className = 'hidden-tag'; tag.textContent = 'Hidden from visitors';
      document.body.appendChild(tag);
    }
    // Previous / Next: a link to a hidden neighbour jumps to the nearest live project in that direction
    var list = P.filter(function (p) { return p.live || p === me; });
    var n = list.length, k = list.indexOf(me), N = P.length, m = P.indexOf(me);
    var prev = list[(k - 1 + n) % n].file, next = list[(k + 1) % n].file;
    var staticPrev = P[(m - 1 + N) % N].file;
    document.querySelectorAll('a[href^="project-"]').forEach(function (a) {
      var t = a.getAttribute('href');
      if (hidden.indexOf(t) === -1 || t === here) return;
      a.setAttribute('href', t === staticPrev ? prev : next);
    });
  });
})();

// ─────────────────────────────────────────────────────────────────────────────
//  Switch panel — only when the site is opened with "Portfolio editor.command"
//  on this computer. Visitors on the live site never see it.
// ─────────────────────────────────────────────────────────────────────────────
(function () {
  if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
  var KEY = 'chen-portfolio-preview';
  var owner = false;
  try { owner = localStorage.getItem(KEY) === '1'; } catch (e) {}

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }
  function post(path, body) {
    return fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json(); });
  }

  fetch('/__status').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (state) {
    var css = el('style');
    css.textContent =
      '.pp{position:fixed;left:16px;bottom:16px;z-index:9999;direction:rtl;font:400 14px/1.3 -apple-system,BlinkMacSystemFont,Helvetica,Arial,sans-serif;color:#111}' +
      '.pp-open{border:0;border-radius:99px;background:#111;color:#fff;padding:10px 16px;font:inherit;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.18)}' +
      '.pp-card{width:300px;background:#fff;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.2);padding:16px;display:none}' +
      '.pp.open .pp-card{display:block}.pp.open .pp-open{display:none}' +
      '.pp-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-weight:600}' +
      '.pp-x{border:0;background:none;font-size:20px;line-height:1;cursor:pointer;color:#888;padding:0}' +
      '.pp-row{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-top:1px solid #eee}' +
      '.pp-row span{direction:ltr}.pp-row.off span{color:#aaa}' +
      '.pp-sw{position:relative;width:40px;height:24px;border-radius:99px;border:0;background:#ccc;cursor:pointer;flex:none;transition:background .2s}' +
      '.pp-sw::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:left .2s}' +
      '.pp-sw.on{background:#2fa84f}.pp-sw.on::after{left:19px}' +
      '.pp-view{display:flex;gap:6px;margin:12px 0 4px}.pp-view button{flex:1;border:1px solid #ddd;background:#fff;border-radius:8px;padding:7px;font:inherit;cursor:pointer}' +
      '.pp-view button.sel{background:#111;color:#fff;border-color:#111}' +
      '.pp-note{font-size:12px;color:#777;margin:10px 0}' +
      '.pp-pub{width:100%;border:0;border-radius:10px;background:#111;color:#fff;padding:11px;font:inherit;cursor:pointer}' +
      '.pp-pub:disabled{background:#ddd;color:#888;cursor:default}';
    document.head.appendChild(css);

    var box = el('div', { 'class': 'pp' });
    var openBtn = el('button', { 'class': 'pp-open', type: 'button' }, 'ניהול פרויקטים');
    var card = el('div', { 'class': 'pp-card' });
    var head = el('div', { 'class': 'pp-head' }, 'אילו פרויקטים מוצגים באתר');
    var x = el('button', { 'class': 'pp-x', type: 'button', 'aria-label': 'סגירה' }, '×');
    head.appendChild(x);
    var rows = el('div');
    var view = el('div', { 'class': 'pp-view' });
    var asMe = el('button', { type: 'button' }, 'התצוגה שלי');
    var asVisitor = el('button', { type: 'button' }, 'כמו מבקר');
    (owner ? asMe : asVisitor).className = 'sel';
    view.appendChild(asMe); view.appendChild(asVisitor);
    var note = el('div', { 'class': 'pp-note' });
    var pub = el('button', { 'class': 'pp-pub', type: 'button' }, 'פרסום לאתר החי');
    card.appendChild(head); card.appendChild(rows); card.appendChild(view); card.appendChild(note); card.appendChild(pub);
    box.appendChild(openBtn); box.appendChild(card);
    document.body.appendChild(box);

    var remember = function (v) { try { sessionStorage.setItem('pp-open', v ? '1' : ''); } catch (e) {} };
    try { if (sessionStorage.getItem('pp-open') === '1') box.classList.add('open'); } catch (e) {}
    openBtn.onclick = function () { box.classList.add('open'); remember(true); };
    x.onclick = function () { box.classList.remove('open'); remember(false); };

    function setView(me) {
      try { if (me) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch (e) {}
      location.replace(location.pathname + (me ? '?preview=on' : '?preview=off'));
    }
    asMe.onclick = function () { setView(true); };
    asVisitor.onclick = function () { setView(false); };

    function render(s) {
      rows.textContent = '';
      s.projects.forEach(function (p) {
        var row = el('div', { 'class': 'pp-row' + (p.live ? '' : ' off') });
        row.appendChild(el('span', {}, p.name));
        var sw = el('button', { 'class': 'pp-sw' + (p.live ? ' on' : ''), type: 'button', 'aria-label': (p.live ? 'להסתיר את ' : 'להציג את ') + p.name });
        sw.onclick = function () {
          sw.disabled = true;
          post('/__toggle', { file: p.file, live: !p.live }).then(function () { location.reload(); });
        };
        row.appendChild(sw);
        rows.appendChild(row);
      });
      note.textContent = s.unpublished
        ? 'יש שינויים שנשמרו רק במחשב שלך. לחצי "פרסום" כדי שיופיעו באתר החי.'
        : 'האתר החי מעודכן.';
      pub.disabled = !s.unpublished;
    }
    render(state);

    pub.onclick = function () {
      pub.disabled = true; pub.textContent = 'מפרסם…';
      post('/__publish').then(function (r) {
        pub.textContent = 'פרסום לאתר החי';
        note.textContent = r.ok ? 'פורסם. האתר החי יתעדכן תוך דקה בערך.' : 'הפרסום לא הצליח: ' + r.message;
        if (!r.ok) pub.disabled = false;
      }).catch(function () { pub.textContent = 'פרסום לאתר החי'; pub.disabled = false; note.textContent = 'הפרסום לא הצליח. בדקי שחלון העורך עדיין פתוח.'; });
    };
  }).catch(function () { /* plain server: no panel */ });
})();
