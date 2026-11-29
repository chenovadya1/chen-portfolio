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
  var OFFSET = 20;
  var FRAME_MS = 550;
  var timer = null;

  // preload
  Object.keys(IMAGES).forEach(function (k) { [].concat(IMAGES[k]).forEach(function (s) { new Image().src = s; }); });

  var box = document.createElement('div');
  box.style.cssText =
    'position:fixed;left:0;top:0;width:300px;pointer-events:none;z-index:50;' +
    'border-radius:6px;overflow:hidden;opacity:0;' +
    'box-shadow:0 10px 15px -3px rgb(0 0 0/.1),0 4px 6px -4px rgb(0 0 0/.1);' +
    'transition:opacity .15s cubic-bezier(.4,0,.2,1);';
  var img = document.createElement('img');
  img.alt = '';
  img.style.cssText = 'display:block;width:100%;height:auto;';
  box.appendChild(img);
  document.body.appendChild(box);

  var EDGE = 16; // keep at least this far from the window edges
  // Above-right of the cursor; drops below the cursor only if there's no room above,
  // and flips to the left when it would run off the right edge.
  function move(e) {
    var w = box.offsetWidth, h = box.offsetHeight;
    var vw = window.innerWidth, vh = window.innerHeight;
    var x = e.clientX + OFFSET;
    var y = e.clientY - OFFSET - h;
    if (y < EDGE) y = e.clientY + OFFSET;
    if (x + w > vw - EDGE) x = e.clientX - OFFSET - w;
    x = Math.max(EDGE, Math.min(x, vw - EDGE - w));
    y = Math.max(EDGE, Math.min(y, vh - EDGE - h));
    box.style.left = x + 'px';
    box.style.top = y + 'px';
  }

  document.querySelectorAll('a[href^="project-"]').forEach(function (a) {
    var src = IMAGES[a.getAttribute('href')];
    if (!src) return;
    var frames = [].concat(src);
    a.addEventListener('mouseenter', function (e) {
      clearInterval(timer);
      var i = 0;
      img.src = frames[0];
      // the flipbook gets a smaller, rounder frame
      box.style.width = frames.length > 1 ? '240px' : '300px';
      box.style.borderRadius = frames.length > 1 ? '16px' : '6px';
      move(e);
      box.style.opacity = '1';
      // size is known once the (preloaded) image is decoded: re-place it then
      if (!img.complete) img.onload = function () { move(e); };
      if (frames.length > 1) {
        timer = setInterval(function () { i = (i + 1) % frames.length; img.src = frames[i]; }, FRAME_MS);
      }
    });
    a.addEventListener('mousemove', move);
    a.addEventListener('mouseleave', function () { box.style.opacity = '0'; clearInterval(timer); });
  });
})();
