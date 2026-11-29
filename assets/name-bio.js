// Home page bio + bottom-aligned layout.
// - The project list and the bio sit together at the bottom of the screen, bottoms aligned
//   (list on the left, bio on the right). If the window is too narrow for both side by side,
//   the bio drops under the list.
// - The bio is always visible; on page load its words fade in one after another.
// Edit the text in BIO below — wrap words in <em> for italics.
(function () {
  var BIO =
    'I’m <em>Chen</em>, a <em>graphic designer</em> living in Tel Aviv. ' +
    'I work across <em>brand identity</em>, digital products and print, ' +
    'with a soft spot for <em>beautiful things</em> and the small details that make them work. ' +
    'Always happy to hear about <em>interesting</em>, <em>creative</em> opportunities.';

  var EASE = 'cubic-bezier(.4,0,.2,1)';

  // ---- font + styles ----
  var font = document.createElement('link');
  font.rel = 'stylesheet';
  font.href = 'assets/fonts/eb-garamond.css'; // EB Garamond, free (OFL), stored locally
  document.head.appendChild(font);

  var css = document.createElement('style');
  css.textContent =
    // page = full screen height, header on top, list + bio pushed to the bottom
    '[data-breakpoint-id].home-page{height:auto !important;min-height:100vh;min-height:100svh}' +
    '.home-bottom{margin-top:auto;align-self:stretch;display:flex;flex-wrap:wrap;align-items:flex-end;' +
    'justify-content:space-between;column-gap:48px;row-gap:40px;padding-right:16px}' +
    '.home-bottom > :first-child{flex:0 0 auto;width:max-content !important;height:auto !important;max-width:100%}' +
    // bio is 440px, shrinks down to 300px before it drops under the list
    '.bio{margin:0;flex:0 1 440px;min-width:300px;margin-left:auto;' +
    'font-family:"EB Garamond",Garamond,"Times New Roman",serif;font-size:28px;font-weight:450;line-height:1.02;' +
    'letter-spacing:-0.005em;color:rgb(20,20,20);font-feature-settings:"liga","kern"}' +
    '.bio .w{display:inline-block;opacity:0;transform:translateY(6px);' +
    'transition:opacity .45s ' + EASE + ',transform .45s ' + EASE + '}' +
    '.bio.open .w{opacity:1;transform:none}' +
    '@media (width < 1000px){.home-bottom{row-gap:48px}.bio{font-size:23px;flex:1 1 100%;min-width:0;margin-left:16px}}';
  document.head.appendChild(css);

  // ---- build the paragraph, split into words for the staggered reveal ----
  function makeBio() {
    var p = document.createElement('p');
    p.className = 'bio';
    p.innerHTML = BIO;
    var i = 0;
    (function wrap(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var s = document.createElement('span');
            s.className = 'w';
            s.textContent = part;
            s.style.transitionDelay = (520 + i++ * 12) + 'ms'; // starts as the project list lands
            frag.appendChild(s);
          });
          n.parentNode.replaceChild(frag, n);
        } else {
          wrap(n);
        }
      });
    })(p);
    return p;
  }

  // ---- in each layout variant (desktop / mobile): wrap list + bio in a bottom row ----
  var bios = [];
  document.querySelectorAll('[data-breakpoint-id]').forEach(function (page) {
    var first = page.querySelector('a[href^="project-"]');
    if (!first) return;
    var listBlock = first;
    while (listBlock.parentElement && listBlock.parentElement !== page) listBlock = listBlock.parentElement;
    if (listBlock.parentElement !== page) return;

    page.classList.add('home-page');
    var row = document.createElement('div');
    row.className = 'home-bottom';
    page.insertBefore(row, listBlock);
    row.appendChild(listBlock);
    var bio = makeBio();
    row.appendChild(bio);
    bios.push(bio);
  });

  // ---- name block in the header: same serif + size as the bio, title in italic ----
  css.textContent +=
    '.name-serif p{font-family:"EB Garamond",Garamond,"Times New Roman",serif !important;' +
    'font-size:28px !important;font-weight:450 !important;line-height:1.02 !important;' +
    'letter-spacing:-0.005em !important;color:rgb(20,20,20) !important}' +
    '.name-serif{gap:0 !important}' +
    '.name-serif > :last-child{gap:.3em !important}' +
    '.name-serif p.title{font-style:italic !important}' +
    '@media (width < 1000px){.name-serif p{font-size:23px !important}}';
  document.querySelectorAll('[data-breakpoint-id] p').forEach(function (p) {
    if (p.textContent.trim() !== 'Chen Ovadya') return;
    var block = p;
    while (block.parentElement && block.textContent.indexOf('Tel Aviv') === -1) block = block.parentElement;
    block.classList.add('name-serif');
    block.querySelectorAll('p').forEach(function (q) {
      var t = q.textContent.trim();
      if (/^Graphi[cg] Designer$/.test(t)) { q.textContent = 'Graphic Designer,'; q.classList.add('title'); }
    });
  });

  // reveal on load
  function reveal() { bios.forEach(function (b) { b.classList.add('open'); }); }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { requestAnimationFrame(reveal); });
  } else {
    requestAnimationFrame(reveal);
  }
})();
