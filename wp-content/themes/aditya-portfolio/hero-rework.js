/* ==========================================================================
   ADITYA PAUL — HERO REWORK v2  ·  runtime
   --------------------------------------------------------------------------
   The React source for this theme is missing; only the compiled bundle
   survives. So instead of patching minified JS, this script reorganises the
   rendered DOM at runtime. It MOVES the real nodes rather than recreating
   them, so no copy is duplicated and the bundle stays the source of truth.

   Layout (reverse-engineered from the Mauricio Juba reference):

     #top  ── 170svh tall, holds a sticky 100svh stage
       stage
         background canvases (dither field + portrait)
         descriptor                      pinned to the TOP
         bottom group                    pinned to the BOTTOM
            ADITYA / PAUL
            lede            ─┐
            tags             ├ collapsed to zero height at scroll 0
            contacts         ─┘
         scroll cue (bottom-right)

   On landing the bottom group is just name + tags, so it sits low — the
   reference composition. Scrolling expands the lede and the contacts; the
   group is bottom-anchored, so growing it pushes the name upward. No
   transform on the name is needed, the layout does the travelling.

   Fully reversible: delete the two enqueue lines in functions.php.
   ========================================================================== */

(function () {
  'use strict';

  var CFG = {
    radius: 210,          // px — how far the cursor's influence reaches
    leadIn: 0.04,         // scroll progress before the reveal starts
    ledeSpan: 0.55,       // how much progress the lede takes to open
    ctaDelay: 0.16,       // contacts open slightly after the lede
    ctaSpan: 0.55,
    fitTolerance: 1.5,    // px — only correct PAUL if it drifts further
    scrollCue: true,      // the reference's blinking SCROLL marker
    cueFade: 0.22,        // progress over which the cue disappears
    pollMs: 50,
    pollMax: 120          // ~6s before we give up and leave the hero alone
  };

  var html = document.documentElement;
  var top, stage, inner, h1, nameWrap, bottom, cue;
  var collapses = [];
  var letters = [];

  var sectionTop = 0;
  var stageH = 0;
  var range = 1;

  var reduced = false;
  var canHover = false;
  var mx = -99999, my = -99999;
  var moveRaf = 0, scrollRaf = 0;

  /* ---------------------------------------------------------------- utils */

  function clamp01(x) {
    return x < 0 ? 0 : (x > 1 ? 1 : x);
  }

  // Smoothstep rather than ease-out-cubic: the visitor controls the pace with
  // the wheel, so an ease that front-loads the motion snaps and then drags.
  // Smoothstep is gentle at both ends and tracks the scroll more naturally.
  function ease(x) {
    x = clamp01(x);
    return x * x * (3 - 2 * x);
  }

  var DBG = false;
  function dbg(k, v) {
    if (!DBG) return;
    html.setAttribute('data-dbg-' + k, String(v));
  }

  function has(el, frag) {
    return !!el && (el.className || '').indexOf(frag) !== -1;
  }

  function firstChildMatching(parent, frag) {
    if (!parent) return null;
    for (var i = 0; i < parent.children.length; i++) {
      if (has(parent.children[i], frag)) return parent.children[i];
    }
    return null;
  }

  /* --------------------------------------------------------------- locate */

  function locate() {
    top = document.getElementById('top');
    if (!top) return false;

    h1 = top.querySelector('h1');
    if (!h1) return false;

    inner = top.querySelector('[class*="max-w-[1700px]"]');
    nameWrap = h1.parentNode;
    if (!inner || !nameWrap) return false;

    var blockA = inner.children[0];   // pill + descriptor wrapper
    var blockB = inner.children[1];   // name + lede + tags + contacts
    if (!blockA || !blockB) return false;
    if (blockB.children.length < 4) return false;

    // Wait until the per-letter spans exist (React has painted them).
    if (top.querySelectorAll('span[style*="wght"]').length < 10) return false;

    return {
      blockA: blockA,
      blockB: blockB,
      bg: firstChildMatching(top, 'absolute inset-0'),
      marquee: top.querySelector('[class*="-mx-6"]'),
      stats: top.querySelector('[class*="grid-cols-2"]')
    };
  }

  /* ---------------------------------------------------------------- build */

  function marginsOf(node) {
    if (!node) return { mt: 0, mb: 0 };
    var cs = window.getComputedStyle(node);
    return {
      mt: parseFloat(cs.marginTop) || 0,
      mb: parseFloat(cs.marginBottom) || 0
    };
  }

  // Wrap a node in a [data-hero-collapse] sleeve and move its vertical
  // margins onto the sleeve, so the sleeve can be animated to zero height
  // without leaving a gap behind.
  //
  // The margins must be measured by the CALLER, while the node is still
  // attached: getComputedStyle returns empty strings for detached nodes,
  // which would silently read as 0 and leave the gaps visible at rest.
  function wrapCollapse(node, m) {
    var sleeve = document.createElement('div');
    sleeve.setAttribute('data-hero-collapse', '');
    if (node.parentNode) node.parentNode.insertBefore(sleeve, node);
    sleeve.appendChild(node);

    node.style.marginTop = '0';
    node.style.marginBottom = '0';

    sleeve.style.marginTop = m.mt + 'px';
    sleeve.style.marginBottom = m.mb + 'px';

    collapses.push({ el: sleeve, mt: m.mt, mb: m.mb, h: 0 });
    return sleeve;
  }

  function tagLines() {
    var lines = h1.children;
    for (var i = 0; i < lines.length && i < 2; i++) {
      var n = String(i + 1);
      lines[i].setAttribute('data-hero-line', n);
      var innerSpan = lines[i].firstElementChild;
      if (innerSpan) innerSpan.setAttribute('data-hero-line-inner', n);
    }
  }

  function build(f) {
    // 1. drop the AVAILABLE FOR WORK pill (blockA's first child)
    var pill = f.blockA.children[0];
    if (pill) pill.parentNode.removeChild(pill);
    var desc = f.blockA.children[0];

    // 2. pin stage: background canvases + inner live inside it
    stage = document.createElement('div');
    stage.setAttribute('data-hero-stage', '');
    top.insertBefore(stage, inner);
    if (f.bg) stage.appendChild(f.bg);
    stage.appendChild(inner);

    // 3. the five blocks in the requested order
    var nameBlock = f.blockB.children[0];
    var lede = f.blockB.children[1];
    var tags = f.blockB.children[2];
    var ctas = f.blockB.children[3];

    // Read the collapse margins NOW, while these nodes are still attached —
    // see the note on wrapCollapse.
    var ledeM = marginsOf(lede);
    var ctaM = marginsOf(ctas);

    // 4. name + lede + tags + contacts form one bottom-anchored group
    bottom = document.createElement('div');
    bottom.setAttribute('data-hero-bottom', '');

    inner.innerHTML = '';           // detaches old wrappers; refs stay valid
    inner.appendChild(desc);
    inner.appendChild(bottom);

    bottom.appendChild(nameWrap);

    // The lede and the contacts collapse; the name and the tags do not.
    var ledeSleeve = lede ? wrapCollapse(lede, ledeM) : null;
    bottom.appendChild(ledeSleeve || lede);
    if (lede) lede.setAttribute('data-hero-part', 'lede');

    bottom.appendChild(tags);

    var ctaSleeve = ctas ? wrapCollapse(ctas, ctaM) : null;
    bottom.appendChild(ctaSleeve || ctas);
    if (ctas) ctas.setAttribute('data-hero-part', 'ctas');

    inner.setAttribute('data-hero-inner', '');
    nameWrap.setAttribute('data-hero-name', '');
    if (desc) desc.setAttribute('data-hero-part', 'desc');
    if (tags) {
      tags.setAttribute('data-hero-part', 'tags');
      for (var t = 0; t < tags.children.length; t++) {
        tags.children[t].setAttribute('data-hero-tag', '');
      }
    }

    tagLines();

    // 5. marquee + stats move to a sibling container right below the hero
    if (f.marquee || f.stats) {
      // A <div>, not a <section>: the legacy style.css has a blanket
      // `section{padding:90px 40px;border-top:1px solid}` left over from the
      // v1 static site, and it would wreck the full-bleed band.
      var after = document.createElement('div');
      after.setAttribute('data-hero-after', '');
      top.parentNode.insertBefore(after, top.nextSibling);

      if (f.marquee) {
        f.marquee.classList.remove('mt-8', '-mx-6');
        f.marquee.setAttribute('data-hero-marquee', '');
        after.appendChild(f.marquee);
      }
      if (f.stats) {
        f.stats.classList.remove('mt-6');
        f.stats.setAttribute('data-hero-stats', '');
        after.appendChild(f.stats);
      }
    }

    // 6. the reference's bottom-right scroll affordance
    if (CFG.scrollCue) {
      cue = document.createElement('div');
      cue.setAttribute('data-hero-scrollcue', '');
      cue.setAttribute('aria-hidden', 'true');
      cue.appendChild(document.createTextNode('SCROLL'));
      stage.appendChild(cue);
    }

    // 7. letters
    collectLetters();

    top.setAttribute('data-hero', 'ready');
  }

  function collectLetters() {
    letters = [];
    var spans = h1.querySelectorAll('span[style*="wght"]');
    for (var i = 0; i < spans.length; i++) {
      var el = spans[i];
      var st = el.getAttribute('style') || '';
      var m = st.match(/"wght"\s*([\d.]+)/);
      if (!m) continue;
      var base = parseFloat(m[1]);
      if (isNaN(base)) continue;
      // thin line (ADITYA, ~320) thickens toward 700;
      // thick line (PAUL, ~900) thins toward 600
      var target = base < 500 ? 700 : 600;
      el.setAttribute('data-letter', '');
      el.style.transition =
        'font-variation-settings 120ms linear, font-weight 120ms linear';
      letters.push({ el: el, base: base, target: target });
    }
  }

  /* ------------------------------------------------- name: PAUL fits ADITYA
     The CSS clamp pair already lands both lines within a fraction of a
     pixel. This is only a safety net for when Rubik fails to load and a
     fallback face with different metrics takes over.                        */

  function releaseLetters() {
    for (var i = 0; i < letters.length; i++) {
      letters[i].el.style.width = '';
    }
  }

  function lockLetters() {
    for (var i = 0; i < letters.length; i++) {
      var el = letters[i].el;
      var w = el.getBoundingClientRect().width;
      if (w > 0) {
        el.style.width = w + 'px';
        el.style.textAlign = 'center';
      }
    }
  }

  function fitName() {
    var l1 = h1.querySelector('[data-hero-line-inner="1"]');
    var l2 = h1.querySelector('[data-hero-line-inner="2"]');
    if (!l1 || !l2) return;

    // Measure with any previously locked letter widths released, otherwise
    // the px locks pin the line width and the ratio never converges.
    releaseLetters();

    // Drop any previous correction so the CSS clamp is what we measure.
    l2.style.removeProperty('font-size');

    var aw = l1.getBoundingClientRect().width;
    var pw = l2.getBoundingClientRect().width;
    dbg('aw', Math.round(aw));
    dbg('pw', Math.round(pw));
    if (!aw || !pw) return;

    if (Math.abs(aw - pw) <= CFG.fitTolerance) {
      dbg('fit', 'clamp-exact');
      return;
    }

    var base = parseFloat(window.getComputedStyle(l2).fontSize) || 0;
    if (!base) return;
    var next = base * (aw / pw);
    // !important, because the CSS sets the clamp with !important too.
    l2.style.setProperty('font-size', next.toFixed(2) + 'px', 'important');

    // one refinement pass for sub-pixel accuracy
    aw = l1.getBoundingClientRect().width;
    pw = l2.getBoundingClientRect().width;
    if (pw > 0) {
      l2.style.setProperty(
        'font-size', (next * (aw / pw)).toFixed(2) + 'px', 'important'
      );
    }
    dbg('fit', 'corrected');
  }

  /* ------------------------------------------------------------- measuring */

  function measureCollapses() {
    for (var i = 0; i < collapses.length; i++) {
      var c = collapses[i];
      c.el.style.height = 'auto';
      c.h = c.el.getBoundingClientRect().height;
    }
  }

  function measure() {
    var sr = top.getBoundingClientRect();
    stageH = stage.getBoundingClientRect().height;
    sectionTop = sr.top + (window.scrollY || window.pageYOffset || 0);

    // The stage must be pinned long enough to spend the whole reveal.
    range = Math.max(1, sr.height - stageH);

    measureCollapses();

    dbg('sectionH', Math.round(sr.height));
    dbg('stageH', Math.round(stageH));
    dbg('sectionTop', Math.round(sectionTop));
    dbg('range', Math.round(range));
    dbg('ledeH', Math.round(collapses[0] ? collapses[0].h : -1));
    dbg('ctaH', Math.round(collapses[1] ? collapses[1].h : -1));
  }

  function progress() {
    var y = window.scrollY || window.pageYOffset || 0;
    if (y <= sectionTop) return 0;
    return clamp01((y - sectionTop) / range);
  }

  /* ----------------------------------------------------------------- apply */

  function apply() {
    var p = reduced ? 1 : progress();

    // Lede opens first, contacts follow. Both finish before the stage
    // unpins, so the hero is fully composed while still on screen.
    var eLede = ease((p - CFG.leadIn) / CFG.ledeSpan);
    var eCta = ease((p - CFG.leadIn - CFG.ctaDelay) / CFG.ctaSpan);
    var es = [eLede, eCta];

    for (var i = 0; i < collapses.length && i < 2; i++) {
      var c = collapses[i];
      var e = es[i];
      c.el.style.height = (c.h * e).toFixed(2) + 'px';
      c.el.style.marginTop = (c.mt * e).toFixed(2) + 'px';
      c.el.style.marginBottom = (c.mb * e).toFixed(2) + 'px';
      c.el.style.opacity = e.toFixed(3);
    }

    if (cue) {
      cue.style.opacity = (1 - clamp01(p / CFG.cueFade)).toFixed(3);
    }

    dbg('p', p.toFixed(3));
  }

  function verify() {
    function px(el, p) {
      if (!el) return -1;
      return Math.round(parseFloat(window.getComputedStyle(el)[p]) || 0);
    }
    function txt(el, p) {
      return el ? window.getComputedStyle(el)[p] : 'n/a';
    }
    function runW(sel) {
      var host = h1.querySelector(sel);
      if (!host) return -1;
      var kids = host.querySelectorAll('[data-letter]');
      var w = 0;
      for (var i = 0; i < kids.length; i++) w += kids[i].getBoundingClientRect().width;
      return Math.round(w);
    }
    var l1 = h1.querySelector('[data-hero-line-inner="1"]');
    var l2 = h1.querySelector('[data-hero-line-inner="2"]');
    var o1 = h1.querySelector('[data-hero-line="1"]');
    var o2 = h1.querySelector('[data-hero-line="2"]');
    var desc = document.querySelector('[data-hero-part="desc"]');
    var tag = document.querySelector('[data-hero-tag]');

    dbg('docW', document.documentElement.clientWidth);
    dbg('font', txt(l1 && l1.querySelector('[data-letter]'), 'fontFamily').slice(0, 20));
    dbg('l1Size', px(l1, 'fontSize'));
    dbg('l2Size', px(l2, 'fontSize'));
    dbg('l1Run', runW('[data-hero-line-inner="1"]'));
    dbg('l2Run', runW('[data-hero-line-inner="2"]'));
    dbg('l1Lead', txt(o1, 'lineHeight'));
    dbg('l2Lead', txt(o2, 'lineHeight'));
    dbg('l1Track', txt(l1, 'letterSpacing'));
    dbg('l2Track', txt(l2, 'letterSpacing'));
    dbg('l1Color', txt(l1, 'color'));
    dbg('l2Color', txt(l2, 'color'));
    dbg('descSize', px(desc, 'fontSize'));
    dbg('descWeight', txt(desc, 'fontWeight'));
    dbg('descTrack', txt(desc, 'letterSpacing'));
    dbg('tagSize', px(tag, 'fontSize'));
    dbg('tagTrack', txt(tag, 'letterSpacing'));
    dbg('tagColor', txt(tag, 'color'));
    dbg('tagRadius', txt(tag, 'borderRadius'));
    dbg('innerJustify', txt(inner, 'justifyContent'));
    dbg('innerPadB', px(inner, 'paddingBottom'));
    var nr = nameWrap.getBoundingClientRect();
    var br = bottom.getBoundingClientRect();
    var dr = desc ? desc.getBoundingClientRect() : null;
    dbg('nameTop', Math.round(nr.top));
    dbg('nameBottom', Math.round(nr.bottom));
    dbg('bottomTop', Math.round(br.top));
    dbg('bottomBottom', Math.round(br.bottom));
    dbg('groupH', Math.round(br.height));
    dbg('descTop', dr ? Math.round(dr.top) : -1);
    dbg('descBottom', dr ? Math.round(dr.bottom) : -1);
    dbg('stageH2', Math.round(stage.getBoundingClientRect().height));
    for (var c = 0; c < collapses.length; c++) {
      dbg('col' + c + 'H', Math.round(collapses[c].h));
      dbg('col' + c + 'Mt', Math.round(collapses[c].mt));
      dbg('col' + c + 'NowH',
        Math.round(parseFloat(collapses[c].el.style.height) || 0));
    }
  }

  function onScroll() {
    if (!scrollRaf) scrollRaf = requestAnimationFrame(function () {
      scrollRaf = 0;
      apply();
    });
  }

  /* -------------------------------------------------- cursor-radius morph */

  function onMove(ev) {
    mx = ev.clientX;
    my = ev.clientY;
    if (!moveRaf) moveRaf = requestAnimationFrame(tick);
  }

  function tick() {
    moveRaf = 0;
    for (var i = 0; i < letters.length; i++) {
      var L = letters[i];
      var r = L.el.getBoundingClientRect();
      var dx = mx - (r.left + r.width / 2);
      var dy = my - (r.top + r.height / 2);
      var d = Math.sqrt(dx * dx + dy * dy);
      var t = d >= CFG.radius ? 0 : 1 - d / CFG.radius;
      t = t * t * (3 - 2 * t);                       // smoothstep
      var w = L.base + (L.target - L.base) * t;
      L.el.style.fontVariationSettings = '"wght" ' + w.toFixed(1);
      L.el.style.fontWeight = w.toFixed(1);
    }
  }

  function resetLetters() {
    for (var i = 0; i < letters.length; i++) {
      var L = letters[i];
      L.el.style.fontVariationSettings = '"wght" ' + L.base;
      L.el.style.fontWeight = String(L.base);
    }
  }

  /* ------------------------------------------------------------------ init */

  function refit() {
    fitName();
    lockLetters();
    measure();
    apply();
  }

  function start() {
    reduced = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    canHover = window.matchMedia &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    refit();
    if (DBG) verify();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', refit);

    if (canHover && !reduced && letters.length) {
      window.addEventListener('mousemove', onMove, { passive: true });
      document.addEventListener('mouseleave', resetLetters);
    }

    // Re-fit once webfonts land — glyph metrics shift when Rubik swaps in.
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        refit();
        if (DBG) verify();
      });
    }
  }

  function boot() {
    var tries = 0;

    (function poll() {
      var f = locate();
      if (f) {
        try {
          build(f);
          start();
        } catch (err) {
          // Never leave the hero hidden if something unexpected happens.
          if (top) top.setAttribute('data-hero', 'ready');
          html.setAttribute('data-hero', 'ready');
          if (window.console) console.error('[hero-rework]', err);
        }
        return;
      }
      if (++tries > CFG.pollMax) {
        html.setAttribute('data-hero', 'ready');   // failsafe: show as-is
        return;
      }
      setTimeout(poll, CFG.pollMs);
    })();

    // Hard failsafe: if the hero has not been marked ready in 4s, reveal it.
    setTimeout(function () {
      if (html.getAttribute('data-hero') === 'pending') {
        html.setAttribute('data-hero', 'ready');
        var t = document.getElementById('top');
        if (t && !t.hasAttribute('data-hero')) t.setAttribute('data-hero', 'ready');
      }
    }, 4000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
