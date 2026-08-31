/* ============================================================
   Let's Talk — runtime shim (rebuilds the EXISTING #contact
   section in place). No React/bundle changes.

   Treatment is adapted from the Mauricio Juba reference
   (https://mauriciojuba.com): full-bleed LET'S TALK marquee over
   dashed contact rows showing the real handle.

   CONTENT RULES OBSERVED
   - Every string is read OUT of the existing DOM, not authored
     here, so editing the copy later still works.
   - PORTFOLIO is dropped on purpose: the visitor is already on the
     portfolio, so the link is noise.
   - The LinkedIn URL is the one constant. It exists only inside the
     compiled bundle as a window.open() call and cannot be read back
     from the DOM at runtime.
   ============================================================ */
(function () {
  'use strict';

  /* From dist/assets/main-Z5WfDhRA.js:
     onClick:()=>window.open(`https://linkedin.com/in/aditya-paul-458b5718b`,...) */
  var LINKEDIN_URL = 'https://linkedin.com/in/aditya-paul-458b5718b';
  var LINKEDIN_DISPLAY = 'linkedin.com/in/aditya-paul-458b5718b';

  var RETRIES = [80, 500, 1200, 2400, 4000];

  /* ---------- read the existing copy ---------- */

  function pick(sec) {
    var mail = sec.querySelector('a[href^="mailto:"]');
    if (!mail) { return null; }                 // section not rendered yet

    var out = {
      email: mail.getAttribute('href').replace(/^mailto:/i, ''),
      num: '',
      status: ''
    };
    if (!out.email) { return null; }

    // the small gold section number, e.g. "05"
    var spans = sec.querySelectorAll('span');
    for (var i = 0; i < spans.length && !out.num; i++) {
      var t = (spans[i].textContent || '').trim();
      if (/^\d{2}$/.test(t)) { out.num = t; }
    }

    // the status line, e.g. "OPEN TO ROLES · FREELANCE · COLLABORATIONS"
    var divs = sec.querySelectorAll('div');
    for (var j = 0; j < divs.length && !out.status; j++) {
      if (divs[j].children.length) { continue; }        // leaf only
      var d = (divs[j].textContent || '').trim();
      if (d && d.indexOf('OPEN TO') !== -1) { out.status = d; }
    }
    return out;
  }

  /* ---------- builders ---------- */

  function marqueeWord() {
    var w = document.createElement('span');
    w.className = 'ap-lt-word';
    var a = document.createElement('span');
    a.className = 'ap-lt-outline';
    /* straight apostrophe: Rubik Variable is subset to U+0000-00FF */
    a.textContent = "LET'S";
    var b = document.createElement('span');
    b.className = 'ap-lt-solid';
    b.textContent = 'TALK';
    w.appendChild(a);
    w.appendChild(b);
    return w;
  }

  function marquee() {
    var mq = document.createElement('div');
    mq.className = 'ap-lt-marquee';
    mq.setAttribute('aria-hidden', 'true');      // decorative

    var track = document.createElement('div');
    track.className = 'ap-lt-track';
    /* two identical groups so the -50% loop is seamless */
    for (var g = 0; g < 2; g++) {
      var group = document.createElement('div');
      group.className = 'ap-lt-group';
      for (var i = 0; i < 4; i++) { group.appendChild(marqueeWord()); }
      track.appendChild(group);
    }
    mq.appendChild(track);
    return mq;
  }

  function contactRow(label, handle, href, newTab) {
    var a = document.createElement('a');
    a.className = 'ap-lt-row ap-lt-reveal';
    a.href = href;
    if (newTab) { a.target = '_blank'; a.rel = 'noopener'; }

    var l = document.createElement('span');
    l.className = 'ap-lt-label';
    l.textContent = label;

    var value = document.createElement('span');
    value.className = 'ap-lt-value';

    var h = document.createElement('span');
    h.className = 'ap-lt-handle';
    h.textContent = handle;

    var arrow = document.createElement('span');
    arrow.className = 'ap-lt-arrow';
    arrow.textContent = '↗';

    value.appendChild(h);
    value.appendChild(arrow);
    a.appendChild(l);
    a.appendChild(value);
    return a;
  }

  function build(p) {
    var wrap = document.createElement('div');
    wrap.className = 'ap-letstalk';

    var eb = document.createElement('div');
    eb.className = 'ap-lt-eyebrow ap-lt-reveal';
    if (p.num) {
      var n = document.createElement('span');
      n.className = 'ap-lt-num';
      n.textContent = p.num;
      eb.appendChild(n);
    }
    if (p.status) {
      var s = document.createElement('span');
      s.className = 'ap-lt-status';
      s.textContent = p.status;
      eb.appendChild(s);
    }
    if (eb.children.length) { wrap.appendChild(eb); }

    wrap.appendChild(marquee());

    /* the marquee is decorative, so keep a real heading for structure */
    var h = document.createElement('h2');
    h.className = 'ap-lt-sr';
    h.textContent = "Let's Talk";
    wrap.appendChild(h);

    var rows = document.createElement('div');
    rows.className = 'ap-lt-rows';
    rows.appendChild(contactRow('EMAIL', p.email, 'mailto:' + p.email, false));
    rows.appendChild(contactRow('LINKEDIN', LINKEDIN_DISPLAY, LINKEDIN_URL, true));
    wrap.appendChild(rows);

    return wrap;
  }

  /* ---------- reveal (self-contained, see the CSS comment) ---------- */

  function reveal(root) {
    var items = root.querySelectorAll('.ap-lt-reveal');
    var i;
    if (!('IntersectionObserver' in window)) {
      for (i = 0; i < items.length; i++) { items[i].classList.add('ap-lt-in'); }
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) { return; }
        var idx = parseInt(e.target.getAttribute('data-aplt-idx') || '0', 10);
        e.target.style.transitionDelay = (idx * 70) + 'ms';
        e.target.classList.add('ap-lt-in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.15 });
    for (i = 0; i < items.length; i++) {
      items[i].setAttribute('data-aplt-idx', i);
      io.observe(items[i]);
    }
  }

  /* If the motion shim ran after us it will have tagged these nodes with
     data-mv (opacity 0) and nothing will ever reveal them, because its
     build() has already been through this section. Strip it and own the
     reveal here. */
  function stripReveal(root) {
    var nodes = root.querySelectorAll('[data-mv]');
    Array.prototype.forEach.call(nodes, function (n) {
      n.removeAttribute('data-mv');
      n.style.opacity = '';
      n.style.transform = '';
    });
  }

  function run() {
    var sec = document.getElementById('contact');
    if (!sec || sec.getAttribute('data-aplt')) { return false; }
    var box = sec.firstElementChild;
    if (!box) { return false; }

    var p = pick(sec);
    if (!p) { return false; }

    var built = build(p);
    box.innerHTML = '';
    box.appendChild(built);
    sec.setAttribute('data-aplt', '1');
    stripReveal(box);
    reveal(built);
    return true;
  }

  function tryRun() { try { run(); } catch (e) { /* no-op */ } }

  RETRIES.forEach(function (t) { setTimeout(tryRun, t); });
  window.addEventListener('load', function () { setTimeout(tryRun, 600); });
})();
