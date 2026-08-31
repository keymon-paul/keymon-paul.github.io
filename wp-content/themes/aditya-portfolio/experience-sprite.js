/* ============================================================
   Experience sprite — injection shim (modifies EXISTING section)
   Finds the "From designer to builder" section and swaps its columns:
     LEFT  -> 3:4 background + animated 16-frame sprite
     RIGHT -> bio + "Experience — Latest First" list + Toolkit
   The Toolkit block (originally Figma / WordPress / Elementor) sat at the
   bottom of the left column in the React source; it is rebuilt explicitly
   here so it is not lost to timing or DOM mutation. Tool list was replaced
   with the owner's real stack (design + AI tools) — see TOOLKIT_PILLS.
   No React/bundle changes; existing copy is moved, not altered.
   ============================================================ */
(function () {
  'use strict';

  function buildVisual() {
    var stage = document.createElement('div');
    stage.className = 'ap-exp-stage';
    stage.setAttribute('aria-hidden', 'true');
    stage.innerHTML =
      '<div class="ap-exp-bg"></div>' +
      '<div class="ap-exp-sheen"></div>' +
      '<div class="ap-exp-glow"></div>' +
      '<div class="ap-exp-sprite"></div>' +
      '<div class="ap-exp-tag">REEL · 2026</div>';
    return stage;
  }

  // Recreate the Toolkit block that the React source originally had at the
  // bottom of the left column. Keeps the design language identical to the
  // bundle (gold dot + rounded-full pill, gold mono heading).
  // Tool list supplied by the site owner (2026-08-30): design tools + AI tools.
  var TOOLKIT_HEADING = 'Toolkit — Design & Build';
  var TOOLKIT_PILLS = ['Figma', 'Framer', 'FigJam', 'Claude', 'OpenCode', 'n8n', 'Notion'];
  function buildToolkit() {
    var wrap = document.createElement('div');
    wrap.className = 'ap-exp-toolkit';
    var h = document.createElement('div');
    h.className = 'font-mono text-[9px] tracking-[0.14em] text-[#FFD700] uppercase mt-8 mb-3';
    h.textContent = TOOLKIT_HEADING;
    var pills = document.createElement('div');
    pills.className = 'flex flex-wrap gap-2';
    TOOLKIT_PILLS.forEach(function (name) {
      var span = document.createElement('span');
      span.className = 'px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[11px] text-white/60 flex items-center gap-1.5';
      var dot = document.createElement('span');
      dot.className = 'w-1.5 h-1.5 rounded-full bg-[#FFD700]';
      span.appendChild(dot);
      span.appendChild(document.createTextNode(name));
      pills.appendChild(span);
    });
    wrap.appendChild(h);
    wrap.appendChild(pills);
    return wrap;
  }

  function findSection() {
    var secs = document.querySelectorAll('section.relative.z-10.px-6.py-20');
    for (var i = 0; i < secs.length; i++) {
      if (secs[i].textContent.indexOf('Experience — Latest First') !== -1) return secs[i];
    }
    for (var j = 0; j < secs.length; j++) {
      if (secs[j].textContent.indexOf('From designer to builder') !== -1) return secs[j];
    }
    return null;
  }

  function stripReveal(el) {
    var nodes = el.querySelectorAll('[data-mv]');
    Array.prototype.forEach.call(nodes, function (n) {
      n.removeAttribute('data-mv');
      n.style.opacity = '';
      n.style.transform = '';
    });
  }

  // React may render the Toolkit into the left column after our swap (the
  // left column is still React-owned). Remove it from there so it only
  // shows in the right column under the experience list.
  function removeToolkitFrom(el) {
    var all = el.querySelectorAll('*');
    for (var k = 0; k < all.length; k++) {
      var node = all[k];
      // Match on the "Toolkit" prefix, not the full heading, so this keeps
      // working when the heading text changes (it is now "Design & Build").
      if (node.children.length && node.textContent.indexOf('Toolkit') !== -1) {
        var wrap = node;
        while (wrap.parentNode && wrap.parentNode !== el) wrap = wrap.parentNode;
        if (wrap.parentNode === el) { wrap.parentNode.removeChild(wrap); return; }
      }
    }
  }

  function run() {
    var sec = findSection();
    if (!sec) return false;
    var grid = sec.querySelector('.grid');
    if (!grid || grid.children.length < 2) return false;
    var left = grid.children[0];
    var right = grid.children[1];

    if (!sec.dataset.apxs) {
      var textBlock = left.innerHTML;
      left.innerHTML = '';
      left.appendChild(buildVisual());
      stripReveal(left);
      right.innerHTML = textBlock;
      stripReveal(right);
      right.appendChild(buildToolkit());
      sec.dataset.apxs = '1';

      var sprite = sec.querySelector('.ap-exp-sprite');
      if ('IntersectionObserver' in window && sprite) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting) sprite.classList.remove('ap-paused');
            else sprite.classList.add('ap-paused');
          });
        }, { threshold: 0.1 });
        io.observe(sec);
      }
    } else {
      if (!right.querySelector('.ap-exp-toolkit')) right.appendChild(buildToolkit());
    }

    removeToolkitFrom(left);
    return true;
  }

  function tryRun() { try { run(); } catch (e) { /* no-op */ } }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(tryRun, 80); });
  } else {
    setTimeout(tryRun, 80);
  }
  window.addEventListener('load', function () { setTimeout(tryRun, 500); });
  [400, 1000, 1800, 3000].forEach(function (t) { setTimeout(function () {
    var sec = findSection(); if (sec) { var g = sec.querySelector('.grid'); if (g && g.children[0]) removeToolkitFrom(g.children[0]); }
  }, t); });
})();
