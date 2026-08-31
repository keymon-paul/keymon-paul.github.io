/* =====================================================
   ADITYA PAUL — Portfolio interactions
   ===================================================== */
(function () {
  'use strict';

  /* ---------- LOADER ---------- */
  window.addEventListener('load', function () {
    setTimeout(function () {
      var l = document.getElementById('loader');
      if (l) l.classList.add('hide');
    }, 700);
  });

  /* ---------- CURSOR GLOW ---------- */
  var glow = document.getElementById('cursor-glow');
  if (glow && window.matchMedia('(pointer:fine)').matches) {
    window.addEventListener('mousemove', function (e) {
      glow.style.left = e.clientX + 'px';
      glow.style.top = e.clientY + 'px';
    });
  } else if (glow) {
    glow.style.display = 'none';
  }

  /* ---------- SCROLL HUD (Juba-style) ---------- */
  var hudScroll = document.getElementById('hud-scroll');
  var hudCrsr = document.getElementById('hud-crsr');
  var sections = ['WORK', 'ABOUT', 'EXPERIENCE', 'LAB', 'CONTACT'];
  function updateHud() {
    if (hudScroll) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      hudScroll.textContent = pct.toFixed(2);
    }
    if (hudCrsr) {
      hudCrsr.textContent = (window.scrollY / 100).toFixed(3);
    }
  }
  window.addEventListener('scroll', updateHud, { passive: true });
  window.addEventListener('mousemove', function (e) {
    if (hudCrsr) hudCrsr.textContent = (e.clientY / 100).toFixed(3);
  });
  updateHud();

  /* ---------- DATA ---------- */
  var PROJECTS = [
    { tag: "Case Study", title: "Dripi", subtitle: "AI Fashion Assistant & Shoppable Video App", desc: "Conceptualised and led the product strategy for an AI-powered fashion app that triggered a full business pivot. Shipped in 3 months, 10k+ downloads on launch.", metrics: ["10k+ Downloads", "3 Month Ship", "Full Pivot"], borderColor: "rgba(168,85,247,0.35)", bg: "linear-gradient(135deg,rgba(88,28,135,0.4),rgba(8,8,15,0.9))", accentColor: "rgba(168,85,247,0.1)", tagBg: "rgba(168,85,247,0.15)", tagColor: "#a855f7" },
    { tag: "Case Study", title: "SocioShop", subtitle: "Enterprise B2B SaaS Operating System", desc: "Designed a full B2B SaaS platform from scratch — Order Management, Campaign Automation, Financial Reconciliation. 8 months, started solo.", metrics: ["8 Month Build", "69–72% Read Rate", "8–10% Conversion"], borderColor: "rgba(255,215,0,0.3)", bg: "linear-gradient(135deg,rgba(120,90,0,0.35),rgba(8,8,15,0.9))", accentColor: "rgba(255,215,0,0.06)", tagBg: "rgba(255,215,0,0.15)", tagColor: "#FFD700" },
    { tag: "Brand & Visual", title: "Quinions", subtitle: "Visual Design & Brand Identity", desc: "Full brand identity, app UI, promotional content, event visuals, and app store assets for a poll/rewards platform.", metrics: ["Logo Redesign", "App Store Assets", "Event Campaigns"], borderColor: "rgba(6,182,212,0.3)", bg: "linear-gradient(135deg,rgba(6,80,95,0.35),rgba(8,8,15,0.9))", accentColor: "rgba(6,182,212,0.06)", tagBg: "rgba(6,182,212,0.15)", tagColor: "#06B6D4" },
    { tag: "Freelance · Full Stack", title: "HimWaasi", subtitle: "D2C Brand · Research → Figma → Live Web App", desc: "End-to-end freelance project for a Himachali artisan D2C brand. Market research, brand identity in Figma, full UX, and a fully functional web app shipped independently using Figma + OpenCode — solo, no dev support.", metrics: ["Solo Build", "Figma → Live App", "Brand + UX + Dev"], borderColor: "rgba(251,146,60,0.35)", bg: "linear-gradient(135deg,rgba(120,50,10,0.35),rgba(8,8,15,0.9))", accentColor: "rgba(251,146,60,0.06)", tagBg: "rgba(251,146,60,0.15)", tagColor: "#fb923c" }
  ];

  var SKILLS = ["Product Strategy", "Behavioural Design", "UI/UX Design", "Brand Identity", "Design Systems", "Figma", "User Research", "Gamification", "Content Design", "No-Code Development", "AI Workflows", "Visual Storytelling", "OpenCode", "Web App Development", "D2C Strategy"];

  var TOOLKIT = [
    { name: "Figma", cat: "Design" },
    { name: "Illustrator", cat: "Design" },
    { name: "Photoshop", cat: "Image" },
    { name: "After Effects", cat: "Motion" },
    { name: "OpenCode", cat: "Build" },
    { name: "Claude", cat: "AI" },
    { name: "ChatGPT", cat: "AI" },
    { name: "NotebookLM", cat: "Research" },
    { name: "VS Code", cat: "Code" },
    { name: "No-Code Tools", cat: "Build" },
    { name: "Framer", cat: "Web" },
    { name: "FigJam", cat: "Collab" }
  ];

  var LAB = [
    { num: "001", title: "Resume Tailoring Pipeline", desc: "An autonomous job-application pipeline: reads role + base resume, tailors via LLM, renders a PDF, tracks platform caps, and logs every send.", tags: ["Python", "Playwright", "LLM", "Notion API"], link: "#" },
    { num: "002", title: "HimWaasi Web App", desc: "Designed and shipped a full D2C commerce app solo — from research and brand to a live, functional build with zero dev support.", tags: ["Figma", "OpenCode", "SaaS"], link: "#" },
    { num: "003", title: "AI Fashion Assistant 'Aura'", desc: "Conceptualised the personality, onboarding, and behavioural loops for an AI stylist that drove a full product pivot.", tags: ["Product Strategy", "AI UX", "Behavioural"], link: "#" },
    { num: "004", title: "This Portfolio", desc: "A from-scratch, motion-rich WordPress theme — hand-built HTML/CSS/JS with scroll choreography and a live build log.", tags: ["WordPress", "CSS", "JS"], link: "#" }
  ];

  var TIMELINE = [
    { year: "2026", role: "Freelance Product Designer & Builder", company: "Independent · HimWaasi", duration: "2026 — Present", type: "Freelance", typeClass: "freelance", active: true,
      context: "HimWaasi is a D2C brand bringing authentic Himachali artisan products to a national audience — handcrafted goods, medicinal herbs, and regional food products.",
      owned: "End-to-end ownership — brand strategy, UX research, visual identity, Figma design system, and solo web app development.",
      bullets: ["Conducted market & competitor research to define brand positioning in the artisan D2C space", "Built a complete brand identity system in Figma — logo, colour palette, typography, component library", "Designed full UX: region-based navigation, product catalogue, parallax hero, mobile-first layouts", "Shipped a fully functional web app independently using Figma + OpenCode — zero dev support", "Structured a 19-product catalogue across 5 categories with benefit-led copywriting"],
      tools: ["Figma", "OpenCode", "Brand Strategy", "UX Research", "Web Development"] },
    { year: "2025", role: "Lead Creative Designer & Product Strategist", company: "Dripi", duration: "2024 — 2025 · 3 months", type: "Full-time", typeClass: "fulltime", active: false,
      context: "Dripi was a pivot from a B2B D2C operations platform to a consumer-facing AI fashion assistant and shoppable video app targeting fashion-forward Indian millennials.",
      owned: "Led the complete product strategy, UX direction, and design execution for the consumer app pivot — from concept to launch.",
      bullets: ["Identified the core user insight: fashion discovery is driven by aspiration, not utility — reframed the entire product around AI-led personalisation", "Conceptualised 'Aura' — the AI fashion assistant's personality, tone, onboarding flow, and engagement loops", "Designed behavioural triggers: gamified wardrobe intelligence, aspirational hooks, style identity progressions", "Coordinated design handoffs and sprint execution with UI/UX designer and engineering team", "Shipped the consumer app in 3 months — achieved 10,000+ downloads on first release", "Product pivot directly influenced the company's investor narrative and go-to-market repositioning"],
      tools: ["Figma", "Product Strategy", "Behavioural Design", "Gamification", "AI UX", "Sprint Management"] },
    { year: "2024", role: "Lead Product & Creative Designer", company: "SocioShop", duration: "2023 — 2024 · 8 months", type: "Full-time", typeClass: "fulltime", active: false,
      context: "SocioShop was a B2B SaaS platform built for D2C brands to manage entire post-purchase operations — orders, logistics, campaigns, and finances — from a single dashboard.",
      owned: "Sole designer for 6 months, then led 2 design interns. Owned the full product design scope — zero to production-ready enterprise platform.",
      bullets: ["Designed the entire OMS covering 8+ screen states: new orders, dispatched, delivered, cancelled, returns, refunds, and exchanges", "Built campaign automation tools with WhatsApp and Facebook integrations — 69–72% read rates, 8–10% conversion", "Designed financial reconciliation dashboards: remittance tracking, expense ledgers, COD vs prepaid breakdowns", "Created full product catalogue and inventory management system with SKU-level controls", "Mentored and managed 2 design interns across the final 2 months", "Delivered production-ready design system with components, states, and documentation"],
      tools: ["Figma", "Design Systems", "Enterprise UX", "SaaS", "Dashboard Design", "Data Visualisation"] },
    { year: "2023", role: "Visual & Brand Designer", company: "Quinions", duration: "2022 — 2023", type: "Full-time", typeClass: "fulltime", active: false,
      context: "Quinions was a poll, prediction, and rewards platform — users vote on outcomes (sports, elections, trends) and earn points for correct predictions.",
      owned: "Full visual and brand design ownership — from logo to live campaign content at scale.",
      bullets: ["Led complete logo and brand identity redesign — new visual language, colour system, and typography", "Designed all app UI screens, app store assets, and feature explainer visuals", "Created event-based campaign content for IPL, elections, and viral trending topics", "Built consistent content design system for social, in-app promotions, and notification visuals", "Produced homepage design and promotional floaters for app install campaigns"],
      tools: ["Figma", "Illustrator", "Brand Identity", "Content Design", "App Store Design"] },
    { year: "2022", role: "Founder & Creative Director", company: "Asima Studio", duration: "2021 — Present · Side Venture", type: "Founder", typeClass: "founder", active: false,
      context: "Asima Studio is Aditya's personal creative studio — a D2C clothing brand, NFT art project, and freelance design practice operating simultaneously.",
      owned: "Solo founder — brand, product, operations, content, and client work all self-managed.",
      bullets: ["Built and launched a D2C clothing brand — brand identity, merchandise design, and product photography", "Created and sold NFT art collections — digital illustration, generative art, and community building", "Delivered freelance projects: web design, brand identity, logo design, and video editing for clients", "Developed strong self-direction and client management skills as a one-person studio"],
      tools: ["Illustrator", "Photoshop", "Web Design", "Brand Identity", "Video Editing", "NFT / Digital Art"] }
  ];

  /* ---------- BUILD PROJECTS ---------- */
  var pg = document.getElementById('projectsGrid');
  if (pg) {
    PROJECTS.forEach(function (p, idx) {
      var el = document.createElement('div');
      el.className = 'project-card';
      el.setAttribute('data-reveal', '');
      el.style.cssText = 'border-color:' + p.borderColor + ';background:' + p.bg + ';transition-delay:' + (idx * 0.08) + 's;';
      el.onmouseenter = function () { el.style.boxShadow = '0 20px 60px ' + p.accentColor; };
      el.onmouseleave = function () { el.style.boxShadow = 'none'; el.style.transform = ''; };
      var metrics = p.metrics.map(function (m) { return '<div class="proj-metric">' + m + '</div>'; }).join('');
      el.innerHTML =
        '<div class="project-card-inner">' +
          '<div>' +
            '<div class="proj-tag" style="background:' + p.tagBg + ';color:' + p.tagColor + '">' + p.tag + '</div>' +
            '<div class="proj-title">' + p.title + '</div>' +
            '<div class="proj-subtitle">' + p.subtitle + '</div>' +
            '<div class="proj-desc">' + p.desc + '</div>' +
          '</div>' +
          '<div class="proj-metrics">' + metrics + '</div>' +
          '<div class="proj-arrow">→</div>' +
        '</div>';
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(800px) rotateX(' + (y * -3) + 'deg) rotateY(' + (x * 3) + 'deg) translateY(-2px)';
      });
      pg.appendChild(el);
    });
  }

  /* ---------- BUILD SKILLS ---------- */
  var sw = document.getElementById('skillsWrap');
  if (sw) {
    SKILLS.forEach(function (s, i) {
      var el = document.createElement('span');
      el.className = 'skill-tag';
      el.textContent = s;
      el.style.transitionDelay = (i * 0.04) + 's';
      sw.appendChild(el);
    });
    var skillsObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          sw.querySelectorAll('.skill-tag').forEach(function (tag) { tag.classList.add('in-view'); });
          skillsObserver.disconnect();
        }
      });
    }, { threshold: 0.2 });
    skillsObserver.observe(sw);
  }

  /* ---------- BUILD TOOLKIT ---------- */
  var tk = document.getElementById('toolkitGrid');
  if (tk) {
    TOOLKIT.forEach(function (t) {
      var el = document.createElement('div');
      el.className = 'tool-cell';
      el.setAttribute('data-reveal', '');
      el.innerHTML = '<div class="tc-name">' + t.name + '</div><div class="tc-cat">' + t.cat + '</div>';
      tk.appendChild(el);
    });
  }

  /* ---------- BUILD LAB ---------- */
  var lb = document.getElementById('labGrid');
  if (lb) {
    LAB.forEach(function (item, i) {
      var el = document.createElement('div');
      el.className = 'lab-card';
      el.setAttribute('data-reveal', '');
      el.style.transitionDelay = (i * 0.06) + 's';
      var tags = item.tags.map(function (t) { return '<span class="lab-tag">' + t + '</span>'; }).join('');
      el.innerHTML =
        '<div class="lab-num">' + item.num + '</div>' +
        '<div class="lab-title">' + item.title + '</div>' +
        '<div class="lab-desc">' + item.desc + '</div>' +
        '<div class="lab-tags">' + tags + '</div>' +
        (item.link && item.link !== '#' ? '<a class="lab-link" href="' + item.link + '" target="_blank">VIEW BUILD →</a>' : '');
      lb.appendChild(el);
    });
  }

  /* ---------- BUILD TIMELINE ---------- */
  var expanded = 0;
  var tl = document.getElementById('tlItems');

  function buildTl() {
    if (!tl) return;
    tl.innerHTML = '';
    TIMELINE.forEach(function (item, i) {
      var isExp = expanded === i;
      var row = document.createElement('div');
      row.className = 'tl-row';
      row.setAttribute('data-reveal', '');
      row.style.transitionDelay = (i * 0.06) + 's';
      var dotClass = isExp ? 'tl-dot expanded' : (item.active ? 'tl-dot active' : 'tl-dot');
      var cardClass = isExp ? 'tl-card expanded' : 'tl-card';
      var currentTag = item.active ? ' · <span style="color:#FFD700;display:inline-flex;align-items:center;gap:4px"><span style="width:6px;height:6px;background:#FFD700;border-radius:50%;display:inline-block;animation:pulse 2s infinite"></span>Current</span>' : '';
      row.innerHTML =
        '<div class="tl-year ' + (item.active ? 'active' : '') + '">' + item.year + '</div>' +
        '<div class="tl-dot-wrap"><div class="' + dotClass + '"></div></div>' +
        '<div class="' + cardClass + '">' +
          '<div class="tl-header">' +
            '<div>' +
              '<div class="tl-type ' + item.typeClass + '">' + item.type + '</div>' +
              '<div class="tl-duration">' + item.duration + currentTag + '</div>' +
              '<div class="tl-role">' + item.role + '</div>' +
              '<div class="tl-company">' + item.company + '</div>' +
            '</div>' +
            '<div class="tl-chevron">▼</div>' +
          '</div>' +
          '<div class="tl-body">' +
            '<div class="tl-section-label">About the Company</div>' +
            '<div class="tl-context">' + item.context + '</div>' +
            '<div class="tl-section-label">My Role & Ownership</div>' +
            '<div class="tl-owned">' + item.owned + '</div>' +
            '<div class="tl-section-label">Key Contributions</div>' +
            '<div class="tl-bullets">' + item.bullets.map(function (b, bi) { return '<div class="tl-bullet" style="transition-delay:' + (bi * 0.05) + 's"><span class="tl-bullet-arrow">→</span><span>' + b + '</span></div>'; }).join('') + '</div>' +
            '<div class="tl-section-label">Tools & Skills Used</div>' +
            '<div class="tl-tools">' + item.tools.map(function (t) { return '<span class="tl-tool">' + t + '</span>'; }).join('') + '</div>' +
          '</div>' +
        '</div>';
      row.querySelector('.tl-card').addEventListener('click', function () {
        expanded = expanded === i ? null : i;
        buildTl();
      });
      tl.appendChild(row);
    });
    observeReveals();
  }
  buildTl();

  /* ---------- SCROLL REVEAL OBSERVER ---------- */
  function observeReveals() {
    var els = document.querySelectorAll('[data-reveal]:not(.in-view)');
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el) { obs.observe(el); });
  }
  observeReveals();

  /* ---------- ANIMATED COUNTERS ---------- */
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var format = el.getAttribute('data-format');
    var duration = 1400;
    var start = performance.now();
    function frame(now) {
      var progress = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = Math.round(target * eased);
      if (format === 'k') {
        el.textContent = (current >= 1000 ? Math.round(current / 1000) + 'k' : current) + suffix;
      } else {
        el.textContent = current + suffix;
      }
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  var countObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        countObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.stat-num[data-count]').forEach(function (el) { countObserver.observe(el); });

  /* ---------- TIMELINE SCROLL PROGRESS LINE ---------- */
  var tlWrap = document.getElementById('tlWrap');
  var tlFill = document.getElementById('tlLineFill');
  function updateTlFill() {
    if (!tlWrap || !tlFill) return;
    var rect = tlWrap.getBoundingClientRect();
    var vh = window.innerHeight;
    var total = rect.height;
    var progress = (vh * 0.85 - rect.top) / total;
    progress = Math.max(0, Math.min(1, progress));
    tlFill.style.height = (progress * 100) + '%';
  }
  window.addEventListener('scroll', updateTlFill);
  window.addEventListener('resize', updateTlFill);
  updateTlFill();

  /* ---------- HERO AVATAR MOUSE PARALLAX ---------- */
  var hero = document.querySelector('.hero');
  var avatarWrap = document.getElementById('avatarWrap');
  if (hero && avatarWrap && window.matchMedia('(pointer:fine)').matches) {
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      avatarWrap.style.transform = 'translate(' + (x * 14) + 'px, ' + (y * 14) + 'px)';
    });
    hero.addEventListener('mouseleave', function () {
      avatarWrap.style.transform = 'translate(0,0)';
    });
  }

  /* ---------- CONTACT FORM (mailto fallback) ---------- */
  var cf = document.getElementById('contactForm');
  if (cf) {
    cf.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = cf.querySelector('[name="name"]').value;
      var email = cf.querySelector('[name="email"]').value;
      var msg = cf.querySelector('[name="message"]').value;
      var subject = encodeURIComponent('Portfolio enquiry from ' + name);
      var body = encodeURIComponent(msg + '\n\n— ' + name + ' (' + email + ')');
      window.location.href = 'mailto:adipaul233@gmail.com?subject=' + subject + '&body=' + body;
    });
  }
})();
