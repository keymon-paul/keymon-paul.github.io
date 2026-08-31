/* ============================================================
   loader.js — drives #ap-loader, then reveals the page (v1.0)

   Progress model
   ---------------
   A smooth eased ramp runs 0 -> ~98% so the count always feels
   alive. It only completes to 100% and lifts the overlay once
   BOTH are true:
     (a) window 'load' has fired (real assets settled), AND
     (b) the hero is ready (documentElement[data-hero=ready]),
         OR we have blown past the hard CAP and reveal anyway.
   A separate hard-timeout guarantees the page is never trapped,
   even if an event never fires (e.g. a stalled sub-resource).

   Reduced motion: no animation — snap to 100 on load, then lift.

   Scroll is locked on <html> while the loader is up so the page
   behind cannot shift underneath it, and restored on lift.
   ============================================================ */
(function () {
  'use strict';

  var loader = document.getElementById('ap-loader');
  if (!loader) return;

  var root   = document.documentElement;
  var bar    = loader.querySelector('.ap-load-fill');
  var numEl  = loader.querySelector('.ap-n');
  var status = loader.querySelector('.ap-load-status');

  var reduce = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var prevOverflow = root.style.overflow;
  root.style.overflow = 'hidden';           // lock scroll during load

  var loadFired = false;
  window.addEventListener('load', function () { loadFired = true; });

  var MIN = 900;        // ms — keep the loader up at least this long
  var CAP = 4200;       // ms — hard ceiling; reveal regardless after this
  var start = (window.performance && performance.now) ? performance.now() : Date.now();
  var done  = false;

  function heroReady() {
    var h = root.getAttribute('data-hero');
    return h === 'ready' || h === 'done';
  }

  function setP(p) {
    p = Math.max(0, Math.min(100, p));
    if (bar)  bar.style.width = p.toFixed(2) + '%';
    if (numEl) numEl.textContent = String(Math.round(p));
  }

  function hide() {
    if (loader.dataset.hidden) return;
    loader.dataset.hidden = '1';
    root.style.overflow = prevOverflow;
    root.setAttribute('data-loaded', '1');
    loader.classList.add('ap-load-out');
    var remove = function () {
      if (loader && loader.parentNode) loader.parentNode.removeChild(loader);
    };
    loader.addEventListener('transitionend', remove, { once: true });
    setTimeout(remove, 1000);              // fallback if no transition event
  }

  function loop(now) {
    var el = now - start;
    var t = Math.min(el / 1400, 1);
    var eased = 1 - Math.pow(1 - t, 3);    // easeOutCubic
    var p = 4 + eased * 94;                // approaches 98

    var ready = (loadFired && (heroReady() || el > CAP)) || el > CAP;

    if (ready && el > MIN) {
      setP(100);
      if (!done) { done = true; hide(); }
      return;
    }
    if (p > 98) p = 98;
    setP(p);

    if (status && loadFired) status.textContent = 'Almost there';
    requestAnimationFrame(loop);
  }

  if (reduce) {
    var finishR = function () {
      setP(100);
      if (status) status.textContent = 'Ready';
      setTimeout(hide, 140);
    };
    if (document.readyState === 'complete') finishR();
    else window.addEventListener('load', finishR);
    setTimeout(finishR, CAP);              // hard safety for no-load case
  } else {
    requestAnimationFrame(loop);
    setTimeout(function () { if (!done) { done = true; hide(); } }, CAP + 600);
  }
})();
