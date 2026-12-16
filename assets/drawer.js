// The drawer: click a picture to see it large. Arrows (or ← →) move within the same set; Esc / click outside closes.
(function () {
  // masonry: each figure goes into the shortest column, directly under the one above it (no holes).
  // A .wide figure takes two columns; it sits first, at the top, where both columns start level.
  var grid = document.querySelector('.drawer-grid');
  function pack() {
    var n = getComputedStyle(grid).gridTemplateColumns.split(' ').length, h = [];
    for (var c = 0; c < n; c++) h.push(1);
    [].forEach.call(grid.children, function (f) {
      f.style.gridRow = f.style.gridColumn = '';
      var span = Math.ceil(f.scrollHeight / 4), w = f.classList.contains('wide') ? Math.min(2, n) : 1, best = 0, top = Infinity;
      for (var c = 0; c + w <= n; c++) {
        var t = Math.max.apply(null, h.slice(c, c + w));
        if (t < top) { top = t; best = c; }
      }
      f.style.gridColumn = (best + 1) + ' / span ' + w;
      f.style.gridRow = top + ' / span ' + span;
      for (var c = best; c < best + w; c++) h[c] = top + span;
    });
  }
  pack();
  addEventListener('resize', pack);
  if (document.fonts) document.fonts.ready.then(pack);

  // films that loop inside their tile play only while on screen
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) e.target.play().catch(function () {}); else e.target.pause(); });
    }, { threshold: .15 });
    grid.querySelectorAll('.ph video').forEach(function (v) { io.observe(v); });
  }

  var all = [].slice.call(document.querySelectorAll('.drawer-grid .ph'));
  var items = function (ph) {   // the pictures of the same project, in reading order
    return all.filter(function (p) { return p.dataset.set === ph.dataset.set; })
              .sort(function (a, b) { return a.dataset.n - b.dataset.n; });
  };
  var lb = document.createElement('div');
  lb.className = 'lb';
  lb.innerHTML = '<span class="n"></span><button class="x">Close</button><button class="prev">Previous</button><button class="next">Next</button><div class="stage"></div>';
  document.body.appendChild(lb);
  var stage = lb.querySelector('.stage'), n = lb.querySelector('.n'), list = [], i = 0;

  function show(k) {
    i = (k + list.length) % list.length;
    var el = list[i], pic = el.querySelector('img, video');
    stage.innerHTML = '';
    if (el.dataset.video) {
      var v = document.createElement('video');
      v.src = el.dataset.video; v.controls = true; v.autoplay = true; v.playsInline = true;
      v.poster = pic.poster || pic.src;
      stage.appendChild(v);
    } else {
      var im = document.createElement('img');
      im.src = pic.src; im.alt = pic.alt;
      stage.appendChild(im);
    }
    n.textContent = list.length > 1 ? (i + 1) + ' / ' + list.length : '';
    lb.querySelector('.prev').style.display = lb.querySelector('.next').style.display = list.length > 1 ? '' : 'none';
  }
  function open(el) {
    list = items(el);
    show(list.indexOf(el));
    lb.classList.add('on');
    document.documentElement.style.overflow = 'hidden';
  }
  function close() {
    lb.classList.remove('on');
    document.documentElement.style.overflow = '';
    var v = stage.querySelector('video'); if (v) v.pause();
  }

  all.forEach(function (el) {
    el.addEventListener('click', function () { open(el); });
  });
  lb.addEventListener('click', function (e) {
    if (e.target.closest('.prev')) return show(i - 1);
    if (e.target.closest('.next')) return show(i + 1);
    if (e.target.closest('img, video')) return;
    close();
  });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('on')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });
})();
