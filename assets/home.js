// Home page: bio words fade in one after another on landing; mobile CV link inside the contact row.
(function () {
  // --- bio word reveal ---
  var bio = document.querySelector('.bio');
  if (bio) {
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
            s.style.transitionDelay = (520 + i++ * 12) + 'ms';
            frag.appendChild(s);
          });
          n.parentNode.replaceChild(frag, n);
        } else {
          wrap(n);
        }
      });
    })(bio);
    var reveal = function () { requestAnimationFrame(function () { bio.classList.add('open'); }); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(reveal); else reveal();
  }

  // --- mobile: the CV sits inside the contact link; open the CV instead of the email ---
  document.querySelectorAll('.cv[data-href], .amp[data-href]').forEach(function (cv) {
    cv.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (cv.hasAttribute('data-same')) location.href = cv.getAttribute('data-href');   // the drawer opens in place
      else window.open(cv.getAttribute('data-href'), '_blank', 'noopener');
    });
  });
})();
