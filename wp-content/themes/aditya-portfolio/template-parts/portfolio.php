<?php
/**
 * Shared portfolio body — used by front-page.php and index.php
 * Content (projects, skills, lab, timeline) is rendered by portfolio.js into the containers below.
 */
?>

<!-- HERO -->
<section class="hero" id="work">
  <div class="hero-inner">
    <div>
      <div class="hero-badge"><div class="badge-dot"></div> Available for work</div>
      <h1><span class="line"><span>Aditya</span></span><span class="line"><span class="name-grad">Paul</span></span></h1>
      <p class="hero-sub">Product Designer · Creative Strategist · Builder</p>
      <p class="hero-desc">I design products people actually use — from AI fashion apps that triggered full business pivots, to enterprise SaaS systems, to D2C brands built and shipped solo from research to live code.</p>
      <div class="hero-btns">
        <button class="btn-primary" onclick="document.getElementById('work-section').scrollIntoView({behavior:'smooth'})">View My Work</button>
        <button class="btn-secondary" onclick="document.getElementById('timeline').scrollIntoView({behavior:'smooth'})">Experience</button>
      </div>
      <div class="stats">
        <div><div class="stat-num" data-count="4" data-suffix="+">0</div><div class="stat-label">Years Building</div></div>
        <div><div class="stat-num" data-count="10000" data-suffix="+" data-format="k">0</div><div class="stat-label">App Downloads</div></div>
        <div><div class="stat-num" data-count="3" data-suffix="">0</div><div class="stat-label">Products Shipped</div></div>
      </div>
    </div>
    <div class="avatar-wrap" id="avatarWrap">
      <div class="avatar-glow"></div>
      <div class="avatar-ring1"></div>
      <div class="avatar-ring2"></div>
      <div class="avatar-img">
        <img src="<?php echo get_stylesheet_directory_uri(); ?>/assets/avatar.png" alt="Aditya Paul" />
      </div>
      <div class="avatar-tag1"><div class="t-num">10k+</div><div class="t-label">Downloads</div></div>
      <div class="avatar-tag2"><div class="t-num">4+ yrs</div><div class="t-label">Experience</div></div>
    </div>
  </div>
</section>

<!-- PROJECTS -->
<div class="marquee" aria-hidden="true">
  <div class="marquee-track">
    <span>FEATURED WORK <span class="dot">●</span></span><span>FEATURED WORK <span class="dot">●</span></span><span>FEATURED WORK <span class="dot">●</span></span><span>FEATURED WORK <span class="dot">●</span></span><span>FEATURED WORK <span class="dot">●</span></span><span>FEATURED WORK <span class="dot">●</span></span><span>FEATURED WORK <span class="dot">●</span></span><span>FEATURED WORK <span class="dot">●</span></span>
  </div>
</div>
<section id="work-section">
  <div class="section-inner">
    <div class="section-label" data-reveal><span class="section-num">01</span><div class="section-line"></div><div class="section-title">Selected Work</div></div>
    <div class="projects-grid" id="projectsGrid"></div>
  </div>
</section>

<!-- ABOUT -->
<section id="about">
  <div class="section-inner">
    <div class="section-label" data-reveal><span class="section-num">02</span><div class="section-line"></div><div class="section-title">About Me</div></div>
    <div class="about-grid">
      <div data-reveal>
        <h2 class="about-h">I design.<br/>I build.<br/><span class="accent">I ship.</span></h2>
        <p class="about-p">Product Designer and Creative Strategist with 4+ years of experience building digital products. My work sits at the intersection of product thinking, behavioural design, and visual craft.</p>
        <p class="about-p">At Dripi, I led the design of an AI fashion assistant that triggered a full company pivot — shipped in 3 months, 10k+ downloads. At SocioShop, I built an entire enterprise operating system solo from scratch.</p>
        <p class="about-p">Most recently, I took a freelance D2C brand — HimWaasi — from market research all the way to a live, fully functional web app. Solo. No dev support. Just Figma, OpenCode, and a clear product vision.</p>
      </div>
      <div data-reveal>
        <div class="skills-label">Skills & Tools</div>
        <div class="skills-wrap" id="skillsWrap"></div>
        <div class="skills-label" style="margin-top:28px">Toolkit</div>
        <div class="toolkit-grid" id="toolkitGrid"></div>
      </div>
    </div>
  </div>
</section>

<!-- TIMELINE / EXPERIENCE -->
<div class="marquee" aria-hidden="true">
  <div class="marquee-track">
    <span>EXPERIENCE <span class="dot">●</span></span><span>EXPERIENCE <span class="dot">●</span></span><span>EXPERIENCE <span class="dot">●</span></span><span>EXPERIENCE <span class="dot">●</span></span><span>EXPERIENCE <span class="dot">●</span></span><span>EXPERIENCE <span class="dot">●</span></span><span>EXPERIENCE <span class="dot">●</span></span><span>EXPERIENCE <span class="dot">●</span></span>
  </div>
</div>
<section id="timeline">
  <div class="section-inner">
    <div class="section-label" data-reveal><span class="section-num">03</span><div class="section-line"></div><div class="section-title">Experience</div></div>
    <p class="timeline-hint" data-reveal>Click any role to expand full details</p>
    <div class="tl-wrap" id="tlWrap">
      <div class="tl-line-track"></div>
      <div class="tl-line-fill" id="tlLineFill"></div>
      <div class="tl-items" id="tlItems"></div>
    </div>
  </div>
</section>

<!-- LAB -->
<section id="lab">
  <div class="section-inner">
    <div class="section-label" data-reveal><span class="section-num">04</span><div class="section-line"></div><div class="section-title">Experiment Lab</div></div>
    <p class="timeline-hint" data-reveal style="margin-left:0">Proof of build — things I've shipped, not just designed.</p>
    <div class="lab-grid" id="labGrid"></div>
  </div>
</section>

<!-- CONTACT -->
<section id="contact">
  <div class="section-inner contact-center" data-reveal>
    <div class="section-label" style="justify-content:center"><span class="section-num">05</span><div class="section-line"></div><div class="section-title">Get In Touch</div><div class="section-line"></div></div>
    <h2 class="contact-h">Let's build something<br/><span class="contact-grad">worth shipping.</span></h2>
    <p class="contact-sub">Open to product design roles, freelance work, and interesting collaborations. I work fast, think in systems, and always ship.</p>
    <div class="contact-btns">
      <a class="btn-primary" href="mailto:adipaul233@gmail.com">Send a Message</a>
      <a class="btn-secondary" href="https://www.linkedin.com/in/aditya-paul-458b5718b/" target="_blank">LinkedIn →</a>
    </div>
    <form class="contact-form" id="contactForm">
      <input type="text" name="name" placeholder="Your name" required />
      <input type="email" name="email" placeholder="Your email" required />
      <textarea name="message" placeholder="Tell me about the project…" required></textarea>
      <button type="submit" class="btn-primary" style="width:100%">Send ↗</button>
    </form>
  </div>
</section>
