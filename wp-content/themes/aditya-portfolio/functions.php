<?php
/**
 * Aditya Paul — Portfolio theme functions
 */

if (!function_exists('aditya_portfolio_setup')) {
  function aditya_portfolio_setup() {
    add_theme_support('title-tag');
    add_theme_support('html5', array('comment-list', 'comment-form', 'search-form'));
    add_theme_support('custom-logo');
    register_nav_menus(array(
      'primary' => __('Primary Menu', 'aditya-portfolio'),
    ));
  }
}
add_action('after_setup_theme', 'aditya_portfolio_setup');

function aditya_portfolio_scripts() {
  // Base theme style (header)
  wp_enqueue_style('aditya-portfolio-style', get_stylesheet_uri(), array(), wp_get_theme()->get('Version'));

  // Vite build — read manifest for hashed assets (WordPress Local + Vite)
  $vite_css_handle = null;
  $vite_js_handle  = null;
  $manifest_path = get_template_directory() . '/dist/.vite/manifest.json';
  if (file_exists($manifest_path)) {
    $manifest = json_decode(file_get_contents($manifest_path), true);
    $entry = $manifest['src/main.jsx'] ?? null;
    if ($entry) {
      // CSS
      if (!empty($entry['css'])) {
        foreach ($entry['css'] as $i => $css_file) {
          wp_enqueue_style("aditya-vite-$i", get_template_directory_uri() . "/dist/" . $css_file, array(), null);
          $vite_css_handle = "aditya-vite-$i";
        }
      }
      // JS
      wp_enqueue_script('aditya-vite', get_template_directory_uri() . '/dist/' . $entry['file'], array(), null, true);
      $vite_js_handle = 'aditya-vite';
      // Type module for Vite
      add_filter('script_loader_tag', function($tag, $handle){
        if ($handle === 'aditya-vite') return str_replace('<script ', '<script type="module" ', $tag);
        return $tag;
      }, 10, 2);
    }
  } else {
    // Fallback to old static assets if dist not built
    wp_enqueue_script('aditya-portfolio-js', get_template_directory_uri() . '/portfolio.js', array(), wp_get_theme()->get('Version'), true);
    $vite_js_handle = 'aditya-portfolio-js';
  }

  // Google Fonts — single request.
  // Space Grotesk was dropped: it appeared nowhere in the compiled CSS and
  // only twice in the bundle, both for the hero name, which now uses
  // self-hosted Rubik Variable (see hero-rework.css). That also removes the
  // static-weight vs variable-range conflict that made the hero's weight
  // morph snap instead of interpolate.
  wp_enqueue_style(
    'aditya-fonts',
    'https://fonts.googleapis.com/css2'
      . '?family=Inter:wght@400;500;600;700;800;900'
      . '&family=JetBrains+Mono:wght@400;500;600;700'
      . '&display=swap',
    array(),
    null
  );

  // Site-wide typography fix: contrast ramp + a five-step size scale.
  // Must print after the bundle CSS but BEFORE hero-rework.css, so the signed
  // off hero wins wherever the two overlap.
  wp_enqueue_style(
    'aditya-typography-fix',
    get_template_directory_uri() . '/typography-fix.css',
    $vite_css_handle ? array($vite_css_handle) : array(),
    '1.1'
  );

  // Hero rework — must print AFTER the bundle CSS and after the typography
  // fix. Declaring the bundle as a dependency guarantees the first part.
  wp_enqueue_style(
    'aditya-hero-rework',
    get_template_directory_uri() . '/hero-rework.css',
    $vite_css_handle ? array($vite_css_handle) : array(),
    '1.0'
  );

  wp_enqueue_script(
    'aditya-hero-rework',
    get_template_directory_uri() . '/hero-rework.js',
    $vite_js_handle ? array($vite_js_handle) : array(),
    '1.0',
    true
  );

  // Motion shim — scroll reveals, text scramble, stat counters, hover
  // polish. Declared after the bundle so it prints last and can win
  // against compiled Tailwind utilities where the two collide.
  // Scoped to the five sections below the hero: #top is signed off and
  // must never be matched by anything in this file.
  wp_enqueue_style(
    'aditya-motion-shim',
    get_template_directory_uri() . '/motion-shim.css',
    $vite_css_handle ? array($vite_css_handle) : array(),
    '1.5'
  );

  wp_enqueue_script(
    'aditya-motion-shim',
    get_template_directory_uri() . '/motion-shim.js',
    $vite_js_handle ? array($vite_js_handle, 'aditya-hero-rework') : array(),
    '1.5',
    true
  );

  // Pre-entry loading screen — Juba-style, Aditya palette. Painted from static
  // markup in header.php (first child of <body>) so it shows before the Vite
  // module bundle runs; loader.js lifts it once the hero is ready.
  wp_enqueue_style(
    'aditya-loader',
    get_template_directory_uri() . '/loader.css',
    $vite_css_handle ? array($vite_css_handle) : array(),
    '1.0'
  );
  wp_enqueue_script(
    'aditya-loader',
    get_template_directory_uri() . '/loader.js',
    $vite_js_handle ? array($vite_js_handle, 'aditya-hero-rework') : array(),
    '1.0',
    true
  );

  // Experience sprite — modifies the EXISTING "From designer to builder"
  // section: LEFT column = 3:4 background + 16-frame sprite, RIGHT column =
  // the real bio + "Experience — Latest First" list (moved, not altered).
  // Runtime shim only; no React/bundle changes.
  wp_enqueue_style(
    'aditya-experience-sprite',
    get_template_directory_uri() . '/experience-sprite.css',
    $vite_css_handle ? array($vite_css_handle) : array(),
    '1.4'
  );
  wp_enqueue_script(
    'aditya-experience-sprite',
    get_template_directory_uri() . '/experience-sprite.js',
    $vite_js_handle ? array($vite_js_handle, 'aditya-hero-rework') : array(),
    '1.4',
    true
  );

  // Let's Talk — rebuilds the EXISTING #contact section: full-bleed
  // LET'S TALK marquee (Mauricio Juba reference treatment) over dashed
  // contact rows showing the real handle. PORTFOLIO is dropped (the
  // visitor is already on the portfolio). Copy is read out of the DOM,
  // never authored in the shim.
  // Declared LAST so it prints after motion-shim and can strip any
  // data-mv that shim left on the rebuilt nodes.
  wp_enqueue_style(
    'aditya-lets-talk-rework',
    get_template_directory_uri() . '/lets-talk-rework.css',
    $vite_css_handle ? array($vite_css_handle) : array(),
    '1.0'
  );
  wp_enqueue_script(
    'aditya-lets-talk-rework',
    get_template_directory_uri() . '/lets-talk-rework.js',
    $vite_js_handle ? array($vite_js_handle, 'aditya-hero-rework') : array(),
    '1.0',
    true
  );

  // Sections typography — About marquee + promoted title, Experience
  // logo/index slots, Toolkit anti-gravity pills, and hiding the
  // "VIEW CASE" label on #work case cards. Runtime shim only; declared
  // LAST so it prints after motion-shim / lets-talk and can win.
  wp_enqueue_style(
    'aditya-sections-typo',
    get_template_directory_uri() . '/sections-typo.css',
    $vite_css_handle ? array($vite_css_handle) : array(),
    '1.0'
  );
  wp_enqueue_script(
    'aditya-sections-typo',
    get_template_directory_uri() . '/sections-typo.js',
    $vite_js_handle ? array($vite_js_handle, 'aditya-hero-rework') : array(),
    '1.0',
    true
  );
}
add_action('wp_enqueue_scripts', 'aditya_portfolio_scripts');

/**
 * Preload the hero's variable font. It is self-hosted and same-origin, but
 * font fetches are always made in CORS mode, so crossorigin is required or
 * the browser downloads it twice.
 */
if (!function_exists('aditya_preload_hero_font')) {
  function aditya_preload_hero_font() {
    echo '<link rel="preload" as="font" type="font/woff2" crossorigin href="'
      . esc_url(get_template_directory_uri() . '/fonts/rubik-variable.woff2')
      . '">' . "\n";
  }
}
add_action('wp_head', 'aditya_preload_hero_font', 1);
