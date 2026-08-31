/* ============================================================
   motion-shim.js — v1.1

   Adds motion to the site without touching the React bundle.

   Why a shim: the compiled bundle ships no source (no src/, no
   package.json), so JSX edits are impossible. Everything here is
   runtime DOM work. Reveals are IntersectionObserver + CSS
   transitions rather than rAF loops, so they survive frame drops
   and cannot get stuck mid-flight.

   Hard rules:
     1. HERO IS FROZEN. #top and its subtree are never queried.
     2. CONTENT IS NEVER CHANGED. Scramble and counters restore the
        exact original string on completion.
     3. FAIL OPEN. Every hidden state is written by this file, so if
        it never runs, nothing is hidden and the site still reads.

   Companion stylesheet: motion-shim.css
   ============================================================ */

(function () {
  'use strict';

  /* ---------------- config ---------------- */

  var CFG = {
    readyId:    'career',   // poll for this: proof React has mounted
    readyTries: 120,
    readyGap:   100,        // ms

    dur:        720,        // ms, reveal duration
    stagger:    70,         // ms between siblings in a group
    staggerMax: 420,        // clamp so big groups don't crawl

    /* Reveal trigger geometry. Mirrored by inView() so the
       IntersectionObserver and the rect fallback agree. */
    threshold:  0.10,       // fraction of the element that must show
    rootMargin: '0px 0px -10% 0px',
    minVisible: 40,         // px, floor so tall blocks still trigger
    checkThrottle: 90,      // ms, rect-fallback cadence

    sweepMs:    3000,       // final rect sweep after boot

    scramble:   true,
    counters:   true,
    magnet:     true,
    lift:       true,

    scrambleMs: 620,        // total scramble time
    countMs:    1100
  };

  /* ---------------- reveal groups ----------------
     Structural :nth-child selectors, not Tailwind class matching.
     The #about column wrappers carry NO classes, so class-based
     selection is impossible there. Verified against the live DOM. */

  var GROUPS = [
    { sec: 'career',  sel: ':scope > div:nth-child(1)',
      v: 'left', lift: false },
    { sec: 'career',  sel: ':scope > p',
      v: 'up',   lift: false },
    { sec: 'career',  sel: ':scope > div.grid > *',
      v: 'up',   lift: true  },

    { sec: 'work',    sel: ':scope > div:nth-child(1)',
      v: 'left', lift: false },
    { sec: 'work',    sel: ':scope > div.grid > *',
      v: 'up',   lift: false },

    { sec: 'skills',  sel: ':scope > div:nth-child(1)',
      v: 'left', lift: false },
    { sec: 'skills',  sel: ':scope > div.grid > *',
      v: 'up',   lift: false },

    { sec: 'about',   sel: ':scope > div:nth-child(1) > *:nth-child(-n+4)',
      v: 'up',   lift: false },
    { sec: 'about',   sel: ':scope > div:nth-child(1) > *:nth-child(5) > *',
      v: 'left', lift: false },
    { sec: 'about',   sel: ':scope > div:nth-child(2) > *',
      v: 'up',   lift: false },

    { sec: 'contact', sel: ':scope > *',
      v: 'up',   lift: false }
  ];

  /* ---------------- scramble targets ---------------- */

  var SCRAM = [
    { sec: 'career',  sel: ':scope > div:nth-child(1) > span:nth-child(2)' },
    { sec: 'work',    sel: ':scope > div:nth-child(1) > span:nth-child(2)' },
    { sec: 'skills',  sel: ':scope > div:nth-child(1) > span:nth-child(2)' },
    { sec: 'about',   sel: ':scope > div:nth-child(1) > div:nth-child(1)' },
    { sec: 'contact', sel: ':scope > div:nth-child(2)' }
  ];

  var GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!<>-_/\\+=*^?#';

  /* ---------------- tiny helpers ---------------- */

  function inner(sec) { return sec.querySelector(':scope > div'); }

  function qsa(root, sel) {
    try { return root.querySelectorAll(sel); }
    catch (e) { return null; }
  }

  function reduceMotion() {
    try { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
    catch (e) { return false; }
  }

  /* Debug surface — used by the headless verification harness. */
  var stats = {
    groups: 0, revealed: 0, scrambled: 0,
    counterCandidates: 0, counters: 0, magnets: 0,
    checks: 0, pendingEnd: -1
  };
  window.__mv = stats;

  /* ============================================================
     1. Wait for React
     ============================================================ */

  function ready(cb, tries) {
    if (document.getElementById(CFG.readyId)) { cb(); return; }
    if (tries <= 0) { return; }
    setTimeout(function () { ready(cb, tries - 1); }, CFG.readyGap);
  }

  /* ============================================================
     2. Trigger plumbing
     IntersectionObserver is the primary trigger. A rect sweep on
     scroll/resize is the fallback: IO delivery is tied to the
     rendering lifecycle, so a page that never paints (background
     tab, some headless runs) can drop notifications. Losing content
     to a missed notification is never acceptable, so fallback it is.
     ============================================================ */

  var io = null;
  var pending = [];
  var lastCheck = 0;
  var checkTimer = null;

  function nowMs() {
    return (window.performance && performance.now) ? performance.now() : Date.now();
  }

  function onEnter(el, fn) {
    for (var i = 0; i < pending.length; i++) {
      if (pending[i].el === el) { pending[i].fns.push(fn); return; }
    }
    pending.push({ el: el, fns: [fn] });
    if (io) { io.observe(el); }
  }

  function inView(el) {
    var r = el.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight || 0;
    if (!r.height || !vh) { return false; }

    var top = 0;
    var bot = vh * 0.9;                       // mirrors rootMargin -10%
    var vis = Math.min(r.bottom, bot) - Math.max(r.top, top);
    if (vis <= 0) { return false; }

    return vis >= Math.min(r.height * CFG.threshold, CFG.minVisible);
  }

  function resolve(p) {
    var idx = pending.indexOf(p);
    if (idx === -1) { return; }
    pending.splice(idx, 1);
    if (io) { io.unobserve(p.el); }
    for (var j = 0; j < p.fns.length; j++) {
      try { p.fns[j](); } catch (e) { /* one bad effect must not stop the rest */ }
    }
  }

  function check() {
    stats.checks++;
    for (var i = pending.length - 1; i >= 0; i--) {
      if (inView(pending[i].el)) { resolve(pending[i]); }
    }
  }

  /* Time-throttled, deliberately NOT rAF-throttled. rAF is tied to
     the rendering lifecycle and can all but stop on a background tab
     or a non-painting run, which would strand the fallback too. */
  function scheduleCheck() {
    var now = nowMs();
    var wait = CFG.checkThrottle - (now - lastCheck);

    if (wait <= 0) {
      lastCheck = now;
      if (checkTimer) { clearTimeout(checkTimer); checkTimer = null; }
      check();
      return;
    }
    if (!checkTimer) {
      checkTimer = setTimeout(function () {
        checkTimer = null;
        lastCheck = nowMs();
        check();
      }, wait);
    }
  }

  /* ============================================================
     3. Reveal
     ============================================================ */

  /* The experience sprite stage is injected by experience-sprite.js and
     owns its own children (bg, sheen, glow, sprite, tag). Nothing in this
     file may target it or anything inside it: scramble() writes
     textContent and would wipe those children, and the reveal would park
     the card at opacity 0. Selectors here match by DOM position, which is
     exactly why the stage started colliding with them once it replaced
     the left column's contents. */
  function isSpriteStage(el) {
    return !!el && typeof el.closest === 'function' &&
           !!el.closest('.ap-exp-stage');
  }

  function build() {
    var items = [], seen = [];

    GROUPS.forEach(function (g) {
      var sec = document.getElementById(g.sec);
      if (!sec || sec.id === 'top') { return; }        // rule 1
      var box = inner(sec);
      if (!box) { return; }
      var els = qsa(box, g.sel);
      if (!els) { return; }

      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (isSpriteStage(el)) { continue; }           // injected card
        if (seen.indexOf(el) !== -1) { continue; }     // dedupe
        seen.push(el);
        items.push({
          el:    el,
          v:     g.v,
          lift:  !!g.lift,
          delay: Math.min(i * CFG.stagger, CFG.staggerMax)
        });
      }
    });

    return items;
  }

  function mark(items) {
    /* Take over from Framer in one synchronous batch.
       These five career cards are stranded at opacity:0 /
       translateY(14px) because the bundle's whileInView never
       resolves for them. Stripping the inline styles in the same
       frame we write our own hidden state means no flash: the
       element is hidden before and hidden after. */
    items.forEach(function (it) {
      var el = it.el;
      el.style.transition = 'none';
      el.style.removeProperty('opacity');
      el.style.removeProperty('transform');
      el.style.setProperty('--mv-delay', it.delay + 'ms');
      el.style.setProperty('--mv-dur', CFG.dur + 'ms');
      el.setAttribute('data-mv', it.v);
    });

    /* Flush so the hidden state is committed before anything else can
       observe these elements. */
    void document.body.offsetHeight;

    items.forEach(function (it) {
      it.el.style.removeProperty('transition');
    });
  }

  var VARIANT_FROM = {
    up:    'translate3d(0, 20px, 0)',
    left:  'translate3d(-18px, 0, 0)',
    right: 'translate3d(18px, 0, 0)',
    scale: 'scale(.965)',
    fade:  'none'
  };

  /* WAAPI, not a CSS transition — see the note in motion-shim.css. */
  function playReveal(el, it) {
    return el.animate(
      [
        { opacity: 0, transform: VARIANT_FROM[it.v] || VARIANT_FROM.up },
        { opacity: 1, transform: 'none' }
      ],
      {
        duration: CFG.dur,
        delay:    it.delay,
        easing:   'cubic-bezier(.22, .61, .36, 1)',
        fill:     'both'
      }
    );
  }

  function settle(el, lift) {
    if (el.__mvSettled) { return; }
    el.__mvSettled = true;

    /* Hand the element back to its natural state so Tailwind's own
       hover transitions work again at their own speed. */
    el.removeAttribute('data-mv');

    /* Outlive Framer. It keeps re-writing inline opacity:0 on the
       career cards, so the settled value has to be pinned from the
       stylesheet. Opacity only — transform stays free for hover. */
    el.classList.add('mv-shown');
    el.style.removeProperty('--mv-delay');
    el.style.removeProperty('--mv-dur');
    el.style.removeProperty('will-change');

    if (CFG.lift && lift) { el.classList.add('mv-lift'); }
  }

  function armReveals() {
    var items = build();
    stats.groups = items.length;

    mark(items);

    items.forEach(function (it) {
      var el = it.el;
      onEnter(el, function () {
        stats.revealed++;

        /* No Web Animations API: show it and move on rather than
           leaving content hidden. Fail open, always. */
        if (typeof el.animate !== 'function') { settle(el, it.lift); return; }

        var anim = playReveal(el, it);
        var once = false;

        var done = function () {
          if (once) { return; }
          once = true;
          try { anim.cancel(); } catch (e) { /* already gone */ }
          settle(el, it.lift);
        };

        /* Preferred path: the animation tells us when it is done. */
        if (anim.finished && typeof anim.finished.then === 'function') {
          anim.finished.then(done, done);
        }

        /* Hard net. finish() forces the end state even when the
           timeline never advanced, so the element can never be left
           stranded at its start value. */
        setTimeout(function () {
          try { anim.finish(); } catch (e) { /* not cancellable, fine */ }
          done();
        }, CFG.dur + it.delay + 500);
      });
    });
  }

  /* ============================================================
     4. Text scramble (vanilla port of ReactBits DecryptedText)
     ============================================================ */

  function scramble(el) {
    if (el.__mvBusy) { return; }

    /* This is a TEXT effect: it writes el.textContent, which destroys
       every child element. Never run it on a container.
       It used to match the experience-sprite stage (.ap-exp-stage) in
       #about, so the moment that card scrolled into view its
       bg / sheen / glow / sprite / tag children were replaced by
       scrambled text and the card rendered blank. */
    if (el.children.length) { return; }

    var final = el.getAttribute('data-mv-text');
    if (final === null) {
      final = el.textContent;
      el.setAttribute('data-mv-text', final);
    }
    var chars = final.split('');
    var n = chars.length;
    if (!n) { return; }

    el.__mvBusy = true;
    stats.scrambled++;

    /* Pin the width so proportional text does not reflow while the
       glyphs churn. Released at the end. */
    var w = el.getBoundingClientRect().width;
    if (w) { el.style.minWidth = Math.ceil(w) + 'px'; }

    var frames = Math.max(6, Math.round(CFG.scrambleMs / 38));
    var iter = 0;

    var timer = setInterval(function () {
      var settled = Math.floor((iter / frames) * n);
      var out = '';

      for (var i = 0; i < n; i++) {
        var c = chars[i];
        if (c === ' ' || c === '\n' || c === '\t') { out += c; continue; }
        if (i < settled) { out += c; continue; }
        out += GLYPHS.charAt((Math.random() * GLYPHS.length) | 0);
      }
      el.textContent = out;
      iter++;

      if (settled >= n) {
        clearInterval(timer);
        el.textContent = final;          // rule 2: exact restore
        el.style.minWidth = '';
        el.__mvBusy = false;
      }
    }, 38);
  }

  function armScramble() {
    if (!CFG.scramble) { return; }

    SCRAM.forEach(function (s) {
      var sec = document.getElementById(s.sec);
      if (!sec || sec.id === 'top') { return; }
      var box = inner(sec);
      if (!box) { return; }
      var els = qsa(box, s.sel);
      if (!els || !els.length) { return; }

      for (var i = 0; i < els.length; i++) {
        if (isSpriteStage(els[i])) { continue; }       // injected card
        /* closure-safe registration */
        (function (node) { onEnter(node, function () { scramble(node); }); })(els[i]);
      }
    });
  }

  /* ============================================================
     5. Stat counters
     ============================================================ */

  var NUM_RE = /^(\d[\d,]*)([+\s][\s\S]*)?$/;

  function collectCounters() {
    var out = [];
    ['career', 'work', 'skills', 'about', 'contact'].forEach(function (id) {
      var sec = document.getElementById(id);
      if (!sec) { return; }
      var all = sec.querySelectorAll('*');

      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (el.children.length) { continue; }          // leaf nodes only

        var t = (el.textContent || '').trim();
        if (!t || t.length > 32) { continue; }

        var m = NUM_RE.exec(t);
        if (!m) { continue; }

        var v = parseInt(m[1].replace(/,/g, ''), 10);
        if (!isFinite(v) || v < 2) { continue; }
        if (v >= 1900 && v <= 2100) { continue; }      // years, don't count
        /* Leading zero means it is a label, not a quantity. The "02" /
           "03" / "05" section eyebrows would otherwise count up to
           "2" / "3" / "5" and silently edit real content. */
        if (m[1].charAt(0) === '0') { continue; }

        out.push({
          el:     el,
          value:  v,
          suffix: m[2] || '',
          comma:  m[1].indexOf(',') !== -1,
          text:   t                 // exact original, restored verbatim
        });
      }
    });
    return out;
  }

  function fmt(v, comma) {
    return comma ? v.toLocaleString('en-US') : String(v);
  }

  function countUp(item) {
    var el = item.el;
    if (el.__mvCounted) { return; }
    el.__mvCounted = true;
    stats.counters++;

    /* Restore the captured original, never a reconstruction, so the
       resting text is byte-identical to what the bundle rendered. */
    var finalText = item.text;
    var t0 = 0;
    var stopped = false;

    function tick(now) {
      if (stopped) { return; }
      if (!t0) { t0 = now; }
      var p = Math.min(1, (now - t0) / CFG.countMs);
      var e = 1 - Math.pow(1 - p, 3);                  // easeOutCubic
      el.textContent = fmt(Math.round(item.value * e), item.comma) + item.suffix;
      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        stopped = true;
        el.textContent = finalText;                    // rule 2
      }
    }
    requestAnimationFrame(tick);

    /* Content guarantee. If rAF stalls (backgrounded tab, throttled
       timeline) the loop is still queued and would overwrite the
       final value with a half-counted one — so stop it first, then
       write the original. */
    setTimeout(function () {
      stopped = true;
      el.textContent = finalText;
    }, CFG.countMs + 800);
  }

  function armCounters() {
    if (!CFG.counters) { return; }
    var found = collectCounters();
    stats.counterCandidates = found.length;
    found.forEach(function (item) {
      onEnter(item.el, function () { countUp(item); });
    });
  }

  /* ============================================================
     6. Magnetic hover
     ============================================================ */

  function armMagnet() {
    if (!CFG.magnet) { return; }
    try {
      if (!matchMedia('(hover: hover) and (pointer: fine)').matches) { return; }
    } catch (e) { return; }

    var sec = document.getElementById('contact');
    if (!sec) { return; }

    var els = sec.querySelectorAll('a, button');
    for (var i = 0; i < els.length; i++) {
      (function (el) {
        if (el.classList.contains('mv-magnet')) { return; }
        el.classList.add('mv-magnet');
        stats.magnets++;

        var strength = 7;

        el.addEventListener('pointermove', function (ev) {
          var r = el.getBoundingClientRect();
          if (!r.width || !r.height) { return; }
          var x = (ev.clientX - (r.left + r.width / 2)) / (r.width / 2);
          var y = (ev.clientY - (r.top + r.height / 2)) / (r.height / 2);
          x = Math.max(-1, Math.min(1, x));
          y = Math.max(-1, Math.min(1, y));
          el.style.transform =
            'translate3d(' + (x * strength).toFixed(2) + 'px,' +
                             (y * strength).toFixed(2) + 'px,0)';
        });

        el.addEventListener('pointerleave', function () {
          el.style.transform = '';
        });
      })(els[i]);
    }
  }

  /* ============================================================
     boot
     ============================================================ */

  function boot() {
    /* Reduced motion: leave the page exactly as the bundle made it. */
    if (reduceMotion()) {
      /* Still rescue the stranded career cards — they are invisible
         regardless of motion preference, and that is a bug, not
         an aesthetic choice. */
      var rescue = qsa(document.getElementById('career'), 'div[style*="opacity"]');
      if (rescue) {
        for (var i = 0; i < rescue.length; i++) {
          rescue[i].style.removeProperty('opacity');
          rescue[i].style.removeProperty('transform');
        }
      }
      return;
    }

    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (!entries[i].isIntersecting) { continue; }
          var el = entries[i].target;
          for (var j = 0; j < pending.length; j++) {
            if (pending[j].el === el) { resolve(pending[j]); break; }
          }
        }
      }, { threshold: CFG.threshold, rootMargin: CFG.rootMargin });
    }

    armReveals();
    armScramble();
    armCounters();
    armMagnet();

    /* Debug hook for the headless harness — lets a test drive the
       reveal sweep directly instead of relying on event delivery. */
    stats.check = check;

    /* Primary + fallback triggers. */
    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck);
    requestAnimationFrame(check);
    setTimeout(check, CFG.sweepMs);

    /* Report how much is still waiting at the end of a run. */
    setTimeout(function () { stats.pendingEnd = pending.length; }, CFG.sweepMs + 200);
  }

  ready(boot, CFG.readyTries);
})();
