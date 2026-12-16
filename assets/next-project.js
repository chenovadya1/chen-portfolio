// Project pages: the bottom of every project becomes a big link to the next project:
// a small "Next project" over its name, in the title column. Previous / Next in the top bar stay as they are.
// Load after projects.js and before home-hover.js (which adds the hover preview to it).
(function () {
  var foot = document.querySelector('.p-footer');
  var P = window.PROJECTS;
  if (!foot || !P) return;

  var owner = false;
  try { owner = localStorage.getItem('chen-portfolio-preview') === '1'; } catch (e) {}
  var here = location.pathname.split('/').pop();
  var list = P.filter(function (p) { return p.live || owner || p.file === here; });
  var k = -1;
  list.forEach(function (p, i) { if (p.file === here) k = i; });
  if (k < 0) return;
  var next = list[(k + 1) % list.length];

  var css = document.createElement('style');
  css.textContent =
    '.p-next{padding:200px 16px 64px}' +
    '.p-next a{display:inline-flex;flex-direction:column;gap:12px;color:inherit;text-decoration:none}' +
    '.p-next .lbl{font-size:16px;line-height:17.92px;letter-spacing:-.02em}' +
    '.p-next .ttl{font-size:var(--title,80px);line-height:calc(var(--title,80px) * .7);letter-spacing:-.02em;white-space:nowrap;transition:transform .45s cubic-bezier(.2,.7,.2,1)}' +
    '@media (hover:hover){.p-next a:hover .ttl{transform:translateX(14px)}}' +
    '@media (width < 1000px){.p-next{padding:120px 16px 40px}.p-next a{gap:8px}' +
      '.p-next .lbl{font-size:14px;line-height:16.8px}.p-next .ttl{font-size:var(--title,32px);line-height:calc(var(--title,32px) * .95);white-space:normal}}';
  document.head.appendChild(css);

  // small "Next project" over the next project's name, in the title column
  var nav = document.createElement('nav');
  nav.className = 'p-next';
  nav.setAttribute('aria-label', 'Next project');
  nav.innerHTML = '<a href="' + next.file + '"><span class="lbl">Next project</span><span class="ttl"></span></a>';
  nav.querySelector('.ttl').textContent = next.name;
  foot.replaceWith(nav);
})();
