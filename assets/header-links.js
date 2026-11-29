// The original mobile layout from Figma has CV and Contact as plain text (not clickable).
// This wraps them in the same links the desktop layout uses. display:contents keeps the
// layout exactly as it was.
(function () {
  var cvLink = document.querySelector('a[href*="drive.google.com"]');
  var mailLink = document.querySelector('a[href^="mailto:"]');
  if (!cvLink || !mailLink) return;

  // the block whose whole text starts with `label` and isn't already inside a link
  function blockFor(label, mustContain) {
    var found = null;
    document.querySelectorAll('[data-breakpoint-id] *').forEach(function (e) {
      if (found || e.children.length || e.textContent.trim() !== label) return;
      if (e.closest('a[href]') || e.getBoundingClientRect === undefined) return;
      if (e.closest('[data-breakpoint-id]').querySelector('a[href^="mailto:"]')) return; // desktop variant already fine
      var b = e;
      while (b.parentElement && mustContain && b.textContent.indexOf(mustContain) === -1) b = b.parentElement;
      found = b;
    });
    return found;
  }

  function wrap(el, href, external) {
    if (!el) return;
    // Figma left an <a> with no address around some items: just give it the address
    var empty = el.closest('a:not([href])');
    if (empty) {
      empty.setAttribute('href', href);
      if (external) { empty.target = '_blank'; empty.rel = 'noopener'; }
      return;
    }
    var a = document.createElement('a');
    a.href = href;
    if (external) { a.target = '_blank'; a.rel = 'noopener'; }
    a.style.display = 'contents';
    a.style.color = 'inherit';
    a.style.textDecoration = 'none';
    el.parentNode.insertBefore(a, el);
    a.appendChild(el);
  }

  wrap(blockFor('CV'), cvLink.href, cvLink.target === '_blank');
  wrap(blockFor('Contact', '@'), mailLink.href, false);
})();
