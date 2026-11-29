// Project pages: as you start scrolling, the name in the fixed header shrinks smoothly
// (scroll-linked, over the first ~140px). Previous/Next stay fixed at full size.
// Colour flips with the background via mix-blend-mode in CSS (white on dark, black on light).
(function () {
  var header = document.querySelector('.p-header');
  if (!header) return;
  var RANGE = 140;
  var ticking = false;
  function update() {
    ticking = false;
    var p = Math.min(Math.max(window.scrollY / RANGE, 0), 1);
    p = p * p * (3 - 2 * p); // ease in-out
    header.style.setProperty('--p', p.toFixed(4));
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
})();
