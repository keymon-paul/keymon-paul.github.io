/* ============================================================
   Aditya Paul — Sections typography shim (runtime only)
   - Hides the "VIEW CASE ->" label on #work case cards
   - Adds an About marquee band + promotes the About title
   - Adds logo + index slots to the Experience list
   - Gives the Toolkit pills an anti-gravity hover/float
   All mutations are idempotent and re-applied on React
   re-renders via a (disconnected-while-running) observer.
   ============================================================ */
(function () {
  'use strict';

  var ABOUT_TITLE = 'From designer to builder';
  var EXP_EYEBROW = 'Experience — Latest First';   // em dash
  var TK_EYEBROW  = 'Toolkit — Design & Build';    // em dash

  /* ---- helpers ---------------------------------------------------------- */
  function elByText(txt, scope) {
    var nodes = (scope || document).querySelectorAll('*');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.children.length === 0 && n.textContent.trim() === txt) return n;
    }
    return null;
  }
  function eyebrowColumn(txt) {
    var e = elByText(txt);
    return e ? e.parentElement : null;
  }
  function monogram(row) {
    var bold = row.querySelector('.text-xs.font-bold') || row.querySelector('div div');
    var txt = bold ? bold.textContent : '';
    var parts = txt.split('·');
    var last = parts[parts.length - 1].trim();
    return (last.charAt(0) || '?').toUpperCase();
  }

  /* ---- VIEW CASE hide -------------------------------------------------- */
  function hideViewCase() {
    var all = document.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      var n = all[i];
      if (n.children.length === 0 && /VIEW CASE/i.test(n.textContent || '')) {
        n.classList.add('ap-vc-hidden');
      }
    }
  }

  /* ---- About marquee band --------------------------------------------- */
  function buildAboutBand() {
    var about = document.getElementById('about');
    if (!about || about.querySelector('.ap-about-band')) return;
    var band = document.createElement('div');
    band.className = 'ap-about-band';
    var track = document.createElement('div');
    track.className = 'ap-about-track';
    var words = ['FROM DESIGNER TO BUILDER', 'FROM DESIGNER TO BUILDER',
                 'FROM DESIGNER TO BUILDER', 'FROM DESIGNER TO BUILDER'];
    function group() {
      var g = document.createElement('div');
      g.style.display = 'inline-flex';
      words.forEach(function (w, idx) {
        var s = document.createElement('span');
        s.className = 'ap-about-word' + (idx % 2 ? ' ap-about-word--solid' : '');
        s.textContent = w;
        g.appendChild(s);
      });
      return g;
    }
    track.appendChild(group());
    track.appendChild(group());
    band.appendChild(track);
    about.insertBefore(band, about.firstChild);
  }

  /* ---- About title + lede --------------------------------------------- */
  function styleAbout() {
    var t = elByText(ABOUT_TITLE);
    if (t && !t.classList.contains('ap-about-title')) t.classList.add('ap-about-title');
    var about = document.getElementById('about');
    if (about) {
      var p = about.querySelector('p');
      if (p && !p.classList.contains('ap-about-lede')) p.classList.add('ap-about-lede');
    }
  }

  /* ---- Experience list: logo + index ---------------------------------- */
  function styleExperience() {
    var col = eyebrowColumn(EXP_EYEBROW);
    if (!col) return;
    var list = col.querySelector('.flex.flex-col.divide-y');
    if (!list || list.querySelector('.ap-exp-logo')) return;
    var rows = list.children;
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (row.querySelector('.ap-exp-logo')) continue;
      var idx = document.createElement('div');
      idx.className = 'ap-exp-index';
      idx.textContent = ('0' + (i + 1));
      var logo = document.createElement('div');
      logo.className = 'ap-exp-logo';
      logo.textContent = monogram(row);
      logo.title = logo.textContent;
      row.classList.add('ap-exp-row');
      row.insertBefore(logo, row.firstChild);
      row.insertBefore(idx, row.firstChild);
    }
  }

  /* ---- Toolkit pills: anti-gravity ------------------------------------ */
  function styleToolkit() {
    var col = eyebrowColumn(TK_EYEBROW);
    if (!col) return;
    var pills = col.querySelectorAll('.flex.flex-wrap.gap-2 > *');
    for (var i = 0; i < pills.length; i++) {
      var pill = pills[i];
      if (pill.classList.contains('ap-pill')) continue;
      pill.classList.add('ap-pill');
      pill.style.animationDelay = (i * 0.45).toFixed(2) + 's';
    }
  }

  /* ---- apply (idempotent) --------------------------------------------- */
  var mo = null;
  function apply() {
    if (mo) mo.disconnect();           // don't observe our own writes
    try {
      hideViewCase();
      buildAboutBand();
      styleAbout();
      styleExperience();
      styleToolkit();
    } catch (e) { /* never let one failure block the rest */ }
    if (mo) mo.observe(document.body, { childList: true, subtree: true });
  }

  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () { scheduled = false; apply(); });
  }

  /* ---- boot + retry + observe ----------------------------------------- */
  var tries = [80, 300, 800, 1500, 2600, 4200, 6500];
  tries.forEach(function (t) { setTimeout(apply, t); });

  if (document.readyState !== 'loading') apply();
  else document.addEventListener('DOMContentLoaded', apply);

  if (document.body) {
    mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });
  }
  window.addEventListener('load', apply);
})();
