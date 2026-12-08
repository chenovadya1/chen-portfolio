// Home page: hovering a project shows its preview image next to the cursor.
// Matches the original Figma Sites behavior: 300px wide, 20px offset from the
// cursor, 6px corners, soft shadow, 150ms fade.
(function () {
  if (!window.matchMedia('(hover: hover)').matches) return;

  // A list of images plays as a flipbook (like a GIF), FRAME_MS per image.
  var HX = 'assets/hover/healthee/';
  var IMAGES = {
    'project-healthee.html': ['01-babushka', '02-glasses', '03-flowers', '04-crocs', '05-locks', '06-pill', '07-juicer', '08-raspberry',
      '09-bottle', '10-ice-coffee', '11-pills-box', '12-binoculars']
      .map(function (n) { return HX + n + '.jpg'; }),
    'project-arava.html': 'assets/hover/62cad8cc0ace4241cc16d438421aeda64c6634f7.png',
    'project-pepper.html': 'assets/hover/965f2af1b405b200c7bb7aac35630d7fa03ffef4.png',
    'project-bituach-yashir-app.html': 'assets/hover/3fbd907497083751a46179f5ae3ea1c4ffd5161a.png',
    'project-ffff-exebition.html': 'assets/hover/934a3423c9afb53dea5d62abcc9719618e99bad3.png',
    'project-border-index.html': 'assets/hover/0f9971c3c046388b6d2ddab826d7c6ecc77dfdfa.png',
  };
  // Live previews: a looping video plus the Zoe flower laid on top, which spins once on each hover.
  var LIVE = {
    'project-healthee-app.html': { video: 'assets/hover/healthee-app.mp4', logo: 'assets/hover/zoe-flower.svg', logoX: 50, logoY: 24, logoSize: 14 },
  };
  // The illustration flipbook sits on the app's warm cream ground and is drawn a little larger.
  var CREAM = '#f9f4f1', FLIP_ZOOM = 1.4;
  var OFFSET = 20;
  var FRAME_MS = 550;
  var timer = null;
  var W = 300, H = 200;

  // Preload every image and remember its proportions, so the box always has its final
  // size before it is placed (no jump when the image arrives).
  var PICS = {}, RATIO = {};
  Object.keys(IMAGES).forEach(function (k) {
    [].concat(IMAGES[k]).forEach(function (s) {
      var im = new Image();
      im.onload = function () { RATIO[s] = im.naturalHeight / im.naturalWidth; if (im.decode) im.decode().catch(function () {}); };
      im.src = s;
      PICS[s] = im;
    });
  });

  var box = document.createElement('div');
  box.style.cssText =
    'position:fixed;left:0;top:0;width:300px;pointer-events:none;z-index:50;' +
    'border-radius:6px;overflow:hidden;opacity:0;background:#fff;' +
    'box-shadow:0 10px 15px -3px rgb(0 0 0/.1),0 4px 6px -4px rgb(0 0 0/.1);' +
    'transition:opacity .15s cubic-bezier(.4,0,.2,1);';
  // the picture is painted on a canvas: switching frames redraws in place, so the
  // browser never shows an empty or half-loaded frame and nothing can shift
  var canvas = document.createElement('canvas');
  canvas.style.cssText = 'display:block;width:100%;height:100%;';
  box.appendChild(canvas);
  document.body.appendChild(box);
  var ctx = canvas.getContext('2d');

  // live layer (video + spinning logo), shown instead of the canvas for LIVE projects
  var live = document.createElement('div');
  live.style.cssText = 'position:absolute;inset:0;display:none;background:' + CREAM + ';';
  var vid = document.createElement('video');
  vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = 'auto';
  vid.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;';
  var logo = document.createElement('img');
  logo.alt = '';
  logo.style.cssText = 'position:absolute;transform:translate(-50%,-50%);';
  live.appendChild(vid); live.appendChild(logo);
  box.appendChild(live);
  var spinCss = document.createElement('style');
  spinCss.textContent = '@keyframes zoe-spin{from{transform:translate(-50%,-50%) rotate(0)}to{transform:translate(-50%,-50%) rotate(360deg)}}' +
    '.zoe-spin{animation:zoe-spin 1.3s cubic-bezier(.6,0,.25,1) .12s 1 both}';
  document.head.appendChild(spinCss);
  Object.keys(LIVE).forEach(function (k) { var v = document.createElement('link'); v.rel = 'preload'; v.as = 'video'; v.href = LIVE[k].video; document.head.appendChild(v); new Image().src = LIVE[k].logo; });
  var flip = false;
  var current = null;

  function draw(src) {
    current = src;
    var im = PICS[src], dpr = window.devicePixelRatio || 1;
    var cw = Math.round(W * dpr), ch = Math.round(H * dpr);
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = flip ? CREAM : '#fff'; ctx.fillRect(0, 0, cw, ch);
    if (!im.complete || !im.naturalWidth) { im.addEventListener('load', function () { if (current === src) draw(src); }, { once: true }); return; }
    var s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight) * (flip ? FLIP_ZOOM : 1);   // cover (+ zoom)
    var w = im.naturalWidth * s, h = im.naturalHeight * s;
    ctx.imageSmoothingQuality = 'high';
    // multiply turns the renders' white ground into the cream one and leaves the objects as they are
    if (flip) ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }

  var EDGE = 16; // keep at least this far from the window edges
  // Above-right of the cursor; drops below the cursor only if there's no room above,
  // and flips to the left when it would run off the right edge.
  function move(e) {
    var vw = window.innerWidth, vh = window.innerHeight;
    var x = e.clientX + OFFSET;
    var y = e.clientY - OFFSET - H;
    if (y < EDGE) y = e.clientY + OFFSET;
    if (x + W > vw - EDGE) x = e.clientX - OFFSET - W;
    x = Math.max(EDGE, Math.min(x, vw - EDGE - W));
    y = Math.max(EDGE, Math.min(y, vh - EDGE - H));
    box.style.left = x + 'px';
    box.style.top = y + 'px';
  }

  document.querySelectorAll('.projects a[href^="project-"], .p-next a[href^="project-"]').forEach(function (a) {    var key = a.getAttribute('href');
    if (LIVE[key]) {
      var L = LIVE[key];
      a.addEventListener('mouseenter', function (e) {
        clearInterval(timer);
        W = 300; H = 300;
        box.style.width = W + 'px'; box.style.height = H + 'px'; box.style.borderRadius = '16px';
        canvas.style.display = 'none'; live.style.display = 'block';
        if (vid.getAttribute('src') !== L.video) vid.src = L.video;
        try { vid.currentTime = 0; } catch (err) {}
        var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {});
        logo.src = L.logo;
        logo.style.left = L.logoX + '%'; logo.style.top = L.logoY + '%'; logo.style.width = L.logoSize + '%';
        logo.classList.remove('zoe-spin'); void logo.offsetWidth; logo.classList.add('zoe-spin');
        move(e);
        box.style.opacity = '1';
      });
      a.addEventListener('mousemove', move);
      a.addEventListener('mouseleave', function () { box.style.opacity = '0'; vid.pause(); });
      return;
    }
    if (!IMAGES[key]) return;
    var frames = [].concat(IMAGES[key]);
    a.addEventListener('mouseenter', function (e) {
      clearInterval(timer);
      var i = 0;
      canvas.style.display = 'block'; live.style.display = 'none'; vid.pause();
      flip = frames.length > 1;
      // the flipbook gets a smaller, rounder, square frame
      if (frames.length > 1) { W = 240; H = 240; }
      else { W = 300; H = Math.round(300 * (RATIO[frames[0]] || 0.6)); }
      box.style.width = W + 'px';
      box.style.height = H + 'px';
      box.style.borderRadius = frames.length > 1 ? '16px' : '6px';
      draw(frames[0]);
      move(e);
      box.style.opacity = '1';
      if (frames.length > 1) {
        timer = setInterval(function () { i = (i + 1) % frames.length; draw(frames[i]); }, FRAME_MS);
      }
    });
    a.addEventListener('mousemove', move);
    a.addEventListener('mouseleave', function () { box.style.opacity = '0'; clearInterval(timer); });
  });
})();
