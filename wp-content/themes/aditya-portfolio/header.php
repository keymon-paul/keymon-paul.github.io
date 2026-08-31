<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
  <meta charset="<?php bloginfo('charset'); ?>" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Aditya Paul &#8212; Product Designer &amp; Builder</title>
  <meta name="description" content="Aditya Paul — Product Designer &amp; Builder. 4+ years across D2C, SaaS, Fashion Tech and Artisan Retail, shipping products end to end." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <?php /* Hero rework: hide #top until hero-rework.js has rebuilt it, so the
           old composition never flashes. Cleared by a 4s failsafe in the JS. */ ?>
  <script>document.documentElement.setAttribute('data-hero','pending');</script>
  <?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php /* Pre-entry loader — Juba-style, Aditya palette. Painted before the
         Vite module bundle executes so there is no flash of unstyled hero.
         Removed by loader.js once the hero is ready. */ ?>
<div id="ap-loader" role="status" aria-live="polite" aria-label="Loading">
  <div class="ap-noise" aria-hidden="true"></div>
  <div class="ap-load-top">
    <div class="ap-load-brand">ADITYA <b>PAUL</b></div>
    <div class="ap-load-meta">Portfolio / 2026</div>
  </div>
  <div class="ap-load-mid">
    <div class="ap-load-num"><span class="ap-n">0</span><span class="ap-pct">%</span></div>
    <div class="ap-load-track"><div class="ap-load-fill"></div></div>
    <div class="ap-load-status">Loading</div>
  </div>
  <div class="ap-load-bot">
    <div>Product Designer</div>
    <div>Builder</div>
  </div>
</div>
<noscript><style>#ap-loader{display:none!important}</style></noscript>
<?php wp_body_open(); ?>
<!-- Vite React app mounts to #root via front-page.php — no loader/nav here (handled in React) -->
