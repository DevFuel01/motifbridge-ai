<?php
declare(strict_types=1);

require_once __DIR__ . '/includes/bootstrap.php';
require_once __DIR__ . '/includes/gemini.php';

$currentUser = mb_current_user();
$csrfToken = mb_csrf_token();
$geminiConfigured = mb_gemini_is_configured();
$geminiModel = mb_gemini_model();
$dbAvailable = mb_db_available();

$bootstrapPayload = [
    'csrfToken'        => $csrfToken,
    'user'             => $currentUser,
    'geminiConfigured' => $geminiConfigured,
    'geminiModel'      => $geminiModel,
    'dbAvailable'      => $dbAvailable,
];
?>
<!DOCTYPE html>
<html lang="en" data-contrast="standard" data-text-size="normal" data-grayscale="false" data-simplified="false" data-reduced-motion="false">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="MotifBridge AI by DevFuel Technologies Ltd. — Bridging African Artistic Heritage with Artificial Intelligence, Procedural Pattern Generation, Creative Remixing, Cultural Storytelling, and Accessible Art.">
  <meta name="keywords" content="African Art AI, Adire, Aso-Oke, Kente, Bogolanfini, Generative Pattern Studio, Cultural Preservation, Accessible Tactile Art, InnovArt 2027, DevFuel Technologies">
  <meta name="author" content="DevFuel Technologies Ltd.">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="MotifBridge AI">
  <meta property="og:title" content="MotifBridge AI — Bridging African Artistic Heritage with Artificial Intelligence">
  <meta property="og:description" content="Explore African visual traditions, analyze geometric structure with AI, generate deterministic vector patterns, and design inclusive audio & tactile art.">
  <meta property="og:url" content="<?= htmlspecialchars((string)mb_config('app_url', 'http://localhost/MotifBridgeAI'), ENT_QUOTES, 'UTF-8') ?>/">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="MotifBridge AI — African Art Meets Artificial Intelligence">
  <meta name="twitter:description" content="Where Heritage Inspires Tomorrow’s Creativity • Built by DevFuel Technologies Ltd. for InnovArt 2027.">
  <link rel="canonical" href="<?= htmlspecialchars((string)mb_config('app_url', 'http://localhost/MotifBridgeAI'), ENT_QUOTES, 'UTF-8') ?>/">
  <title>MotifBridge AI — Bridging African Artistic Heritage with Artificial Intelligence</title>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "MotifBridge AI",
    "applicationCategory": "DesignApplication",
    "operatingSystem": "Web Browser",
    "creator": { "@type": "Organization", "name": "DevFuel Technologies Ltd." },
    "description": "AI-powered African artistic heritage explorer, deterministic procedural pattern studio, creative remix studio, cultural storytelling archive, and accessible tactile art workspace.",
    "inLanguage": ["en", "ha", "yo", "ig", "fr"]
  }
  </script>

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap" rel="stylesheet">

  <link rel="stylesheet" href="assets/css/tokens.css">
  <link rel="stylesheet" href="assets/css/main.css">
  <link rel="stylesheet" href="assets/css/studios.css">
</head>
<body>
  <a href="#main-content" class="skip-link">Skip to main content</a>

  <!-- ==================== HEADER & NAVIGATION ==================== -->
  <header class="site-header" role="banner">
    <div class="container nav-inner">
      <a href="#home" class="brand-mark" data-nav="home" aria-label="MotifBridge AI Home">
        <span class="brand-mark-icon" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
            <rect x="3" y="3" width="26" height="26" rx="4" stroke="#C9A45C" stroke-width="2"/>
            <polygon points="16,6 26,16 16,26 6,16" stroke="#FAF7F0" stroke-width="2" fill="none"/>
            <polygon points="16,11 21,16 16,21 11,16" fill="#B65D3A"/>
            <circle cx="16" cy="16" r="2.2" fill="#FAF7F0"/>
          </svg>
        </span>
        <span>
          MotifBridge AI
          <span class="brand-sub">DevFuel Technologies</span>
        </span>
      </a>

      <nav class="primary-nav" aria-label="Primary Navigation">
        <button type="button" class="nav-link active" data-nav="home" data-i18n="nav_home">Home</button>
        <button type="button" class="nav-link" data-nav="explore" data-i18n="nav_explore">Explore</button>
        <button type="button" class="nav-link" data-nav="interpreter" data-i18n="nav_interpreter">AI Interpreter</button>
        <div class="nav-dropdown">
          <button type="button" class="nav-link nav-dropdown-trigger" aria-expanded="false" aria-haspopup="true">
            <span data-i18n="nav_create">Create</span> <span aria-hidden="true" style="font-size:0.65rem;">▾</span>
          </button>
          <div class="nav-dropdown-menu" role="menu">
            <button type="button" class="nav-drop-item" data-nav="studio" role="menuitem"><strong>Pattern Studio</strong><span>10 algorithmic vector engines</span></button>
            <button type="button" class="nav-drop-item" data-nav="remix" role="menuitem"><strong>Remix Studio</strong><span>Deterministic warps, filters &amp; blends</span></button>
            <button type="button" class="nav-drop-item" data-nav="design" role="menuitem"><strong>Design Concept Lab</strong><span>9 practical mockup visualizations</span></button>
            <button type="button" class="nav-drop-item" data-nav="accessibility" role="menuitem"><strong>Accessibility Studio</strong><span>Audio, Braille .BRF &amp; 3D .STL relief</span></button>
            <button type="button" class="nav-drop-item" data-open-export="pattern" role="menuitem"><strong>Export &amp; Download Center</strong><span>PNG, JPG, WebP, SVG, JSON &amp; PDF</span></button>
          </div>
        </div>
        <div class="nav-dropdown">
          <button type="button" class="nav-link nav-dropdown-trigger" aria-expanded="false" aria-haspopup="true">
            <span data-i18n="nav_learn">Learn</span> <span aria-hidden="true" style="font-size:0.65rem;">▾</span>
          </button>
          <div class="nav-dropdown-menu" role="menu">
            <button type="button" class="nav-drop-item" data-nav="coach" role="menuitem"><strong>AI Creative Coach</strong><span>Guided lessons, challenges &amp; critique</span></button>
            <button type="button" class="nav-drop-item" data-nav="stories" role="menuitem"><strong>Cultural Stories &amp; Map</strong><span>Museum-cited heritage archive</span></button>
            <button type="button" class="nav-drop-item" data-nav="about" role="menuitem"><strong>About &amp; Cultural Ethics</strong><span>DevFuel charter &amp; contact</span></button>
          </div>
        </div>
        <button type="button" class="nav-link" data-nav-community="1" data-i18n="nav_community">Community</button>
        <button type="button" class="nav-link" data-nav="creations" data-i18n="nav_workspace">My Workspace</button>
        <button type="button" class="nav-link" data-nav-profile="1" data-i18n="nav_profile">Profile</button>
      </nav>

      <div class="nav-actions">
        <button type="button" id="btn-open-global-search" class="icon-btn" title="Unified Search (Ctrl+K)" aria-label="Open Unified Search">
          <i data-lucide="search" style="width:17px;height:17px;"></i>
        </button>
        <label for="lang-selector" class="sr-only">Interface Language</label>
        <select id="lang-selector" class="lang-select" title="Select Language (English, Hausa, Yoruba, Igbo, French)" aria-label="Select Language">
          <option value="en">EN</option>
          <option value="ha">HA</option>
          <option value="yo">YO</option>
          <option value="ig">IG</option>
          <option value="fr">FR</option>
        </select>
        <button type="button" id="btn-open-notifications" class="icon-btn notif-bell-btn" title="Notifications & Preferences" aria-label="Open Notifications">
          <i data-lucide="bell" style="width:17px;height:17px;"></i>
          <span id="notif-unread-badge" class="notif-badge" style="display:none;">0</span>
        </button>
        <button type="button" id="btn-quick-contrast" class="icon-btn" title="Toggle High-Contrast Accessibility Mode" aria-label="Toggle High-Contrast Mode">
          <i data-lucide="contrast" style="width:17px;height:17px;"></i>
        </button>
        <a href="admin/" id="nav-admin-link" class="btn btn-sm btn-gold hide-mobile" style="display:none;" data-i18n="nav_admin">Admin</a>
        <button type="button" id="btn-auth-trigger" class="btn btn-sm btn-primary" data-i18n="nav_sign_in">
          Sign In
        </button>
        <button type="button" id="btn-mobile-menu" class="icon-btn mobile-menu-btn" aria-label="Open menu" aria-expanded="false">
          <i data-lucide="menu"></i>
        </button>
      </div>
    </div>
  </header>

  <!-- Mobile Navigation Drawer -->
  <div id="mobile-nav-drawer" class="mobile-nav-drawer" aria-label="Mobile Navigation">
    <div class="mobile-nav-list">
      <button type="button" class="nav-link" data-nav="home" data-i18n="nav_home">Home</button>
      <button type="button" class="nav-link" data-nav="explore" data-i18n="nav_explore">Explore African Art</button>
      <button type="button" class="nav-link" data-nav="interpreter" data-i18n="nav_interpreter">AI Art Interpreter</button>
      <button type="button" class="nav-link" data-nav="studio">Generative Pattern Studio</button>
      <button type="button" class="nav-link" data-nav="remix">Creative Remix Studio</button>
      <button type="button" class="nav-link" data-nav="design">Pattern-to-Design Lab</button>
      <button type="button" class="nav-link" data-nav="stories">Cultural Stories &amp; Map</button>
      <button type="button" class="nav-link" data-nav="coach">AI Creative Coach</button>
      <button type="button" class="nav-link" data-nav="accessibility">Accessibility Studio</button>
      <button type="button" class="nav-link" data-nav="creations" data-i18n="nav_workspace">My Creative Workspace</button>
      <button type="button" class="nav-link" data-open-export="pattern" data-i18n="btn_export_center">Export &amp; Download Center</button>
      <button type="button" class="nav-link" data-nav="about">About &amp; Cultural Ethics</button>
      <button type="button" class="btn btn-gold" id="btn-mobile-demo">Launch InnovArt 2027 Judge Demo</button>
    </div>
  </div>

  <!-- Toast Notification Stack -->
  <div id="toast-stack" class="toast-stack" aria-live="polite"></div>

  <!-- ==================== MAIN WORKSPACE ==================== -->
  <main id="main-content" tabindex="-1">

    <!-- ================================================================
         SECTION 1: HOME
         ================================================================ -->
    <section id="section-home" class="app-section active" aria-labelledby="home-heading">
      <!-- 1. Hero -->
      <div class="hero-band">
        <div class="container hero-grid">
          <div>
            <div class="hero-eyebrow">
              <span class="dot" aria-hidden="true"></span>
              InnovArt 2027 • Art &amp; Technology Creative Platform
            </div>
            <h1 id="home-heading" class="hero-headline" data-i18n="hero_title">
              Where African Heritage Meets <span class="highlight">Creative Intelligence.</span>
            </h1>
            <p class="hero-lead" data-i18n="hero_subtitle">
              Discover the patterns, stories, and artistic traditions of Africa. Explore cultural expressions, understand visual structures, and transform inspiration into original creations with artificial intelligence.
            </p>
            <div class="hero-cta-row">
              <button type="button" class="btn btn-lg btn-primary" data-nav="studio">
                <i data-lucide="sparkles" style="width:18px;height:18px;"></i> <span data-i18n="hero_cta_create">Start Creating</span>
              </button>
              <button type="button" class="btn btn-lg btn-outline" data-nav="explore">
                <i data-lucide="compass" style="width:18px;height:18px;"></i> <span data-i18n="nav_explore">Explore African Art</span>
              </button>
              <button type="button" class="btn btn-lg btn-ghost" data-nav="interpreter" data-i18n="hero_cta_analyze">
                Try AI Interpreter →
              </button>
            </div>
            <div class="hero-pillars">
              <span class="hero-pillar"><i data-lucide="shield-check"></i> Respectful Cultural Attribution</span>
              <span class="hero-pillar"><i data-lucide="cpu"></i> Deterministic Generative Engine</span>
              <span class="hero-pillar"><i data-lucide="accessibility"></i> Audio &amp; Tactile-Ready Art</span>
            </div>
          </div>

          <div class="hero-canvas-card" aria-label="Interactive procedural pattern preview">
            <div class="hero-canvas-frame">
              <canvas id="hero-pattern-canvas" width="560" height="560" aria-label="Live algorithmically generated African geometric composition"></canvas>
            </div>
            <div class="hero-canvas-controls">
              <div>
                <strong id="hero-pattern-name" style="display:block;font-size:0.88rem;color:var(--text-heading);">Abeokuta Indigo Lattice</strong>
                <span id="hero-seed-label" class="hero-seed-label">SEED: ADIRE-2027-INDIGO</span>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" id="btn-hero-animate" class="btn btn-sm btn-ghost" aria-pressed="true" title="Toggle subtle animated generative artwork">Pause Motion</button>
                <button type="button" id="btn-hero-cycle" class="btn btn-sm btn-outline">New Composition</button>
                <button type="button" id="btn-hero-open-studio" class="btn btn-sm btn-accent">Edit in Studio</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 2. Introduction to MotifBridge AI -->
      <div class="home-band alt">
        <div class="container">
          <div style="max-width:740px;margin-bottom:32px;">
            <span class="section-kicker">Why MotifBridge AI Exists</span>
            <h2 class="section-title">Beyond Generative Pictures — Structured Cultural &amp; Visual Intelligence</h2>
            <p class="section-subtitle">
              MotifBridge AI pairs responsible multimodal AI with deterministic mathematical art tools and verified museum-referenced storytelling, enabling artists, students, educators, and low-vision audiences to study and create respectfully.
            </p>
          </div>
          <div class="grid-3">
            <article class="card">
              <div class="feature-icon-box"><i data-lucide="scan-eye"></i></div>
              <h3>Transparent Visual Intelligence</h3>
              <p style="color:var(--text-secondary);font-size:0.92rem;">
                Upload artwork to examine geometry, symmetry, color harmony, and artistic rhythm—always displaying explicit confidence scores and distinguishing visual observation from cultural hypotheses.
              </p>
            </article>
            <article class="card">
              <div class="feature-icon-box terracotta"><i data-lucide="grid"></i></div>
              <h3>Seeded Procedural Craft</h3>
              <p style="color:var(--text-secondary);font-size:0.92rem;">
                Create reproducible geometric, radial, strip-woven, and contemporary textile patterns in real time using deterministic Canvas and SVG algorithms—fully functional even without an AI key.
              </p>
            </article>
            <article class="card">
              <div class="feature-icon-box sage"><i data-lucide="ear"></i></div>
              <h3>Inclusive &amp; Tactile Design</h3>
              <p style="color:var(--text-secondary);font-size:0.92rem;">
                Experience art through spoken spatial narration, high-contrast viewing modes, and tactile-ready raised-relief SVG blueprints engineered for embossing or 3D relief extrusion.
              </p>
            </article>
          </div>
        </div>
      </div>

      <!-- 3. How It Works -->
      <div class="home-band">
        <div class="container">
          <div style="margin-bottom:28px;">
            <span class="section-kicker">Creative Workflow</span>
            <h2 class="section-title">How MotifBridge AI Works</h2>
          </div>
          <div class="grid-4">
            <div class="card">
              <div class="step-num">01</div>
              <h4>Explore &amp; Learn</h4>
              <p style="font-size:0.88rem;color:var(--text-secondary);">Discover curated visual studies and verified stories spanning West, East, Central, and Southern Africa.</p>
            </div>
            <div class="card">
              <div class="step-num">02</div>
              <h4>Interpret Visually</h4>
              <p style="font-size:0.88rem;color:var(--text-secondary);">Run structured 7-part analysis in the AI Art Interpreter to inspect symmetry, line structures, and creative possibilities.</p>
            </div>
            <div class="card">
              <div class="step-num">03</div>
              <h4>Generate &amp; Remix</h4>
              <p style="font-size:0.88rem;color:var(--text-secondary);">Compose original deterministic patterns and transform them interactively with live before-and-after comparison.</p>
            </div>
            <div class="card">
              <div class="step-num">04</div>
              <h4>Export &amp; Share</h4>
              <p style="font-size:0.88rem;color:var(--text-secondary);">Download high-res PNG, crisp vector SVG, spoken audio descriptions, or tactile-ready relief blueprints.</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 4. Featured Artistic Traditions -->
      <div class="home-band alt">
        <div class="container">
          <div class="section-header" style="border:none;padding-bottom:0;margin-bottom:24px;">
            <div>
              <span class="section-kicker">Documented Visual Traditions</span>
              <h2 class="section-title">Featured Artistic Traditions</h2>
            </div>
            <button type="button" class="btn btn-outline" data-nav="stories">Read All Cultural Stories →</button>
          </div>
          <div class="grid-4">
            <article class="card card-interactive" style="cursor:pointer;" data-open-story-filter="West Africa">
              <span class="badge badge-indigo">West Africa</span>
              <h3 style="margin-top:12px;font-size:1.15rem;">Adire Indigo Resist</h3>
              <p style="font-size:0.86rem;color:var(--text-secondary);">Yoruba starch-resist grids, fine palm-rib stylus hatching, and luminous botanical indigo dye vats.</p>
            </article>
            <article class="card card-interactive" style="cursor:pointer;" data-open-story-filter="West Africa">
              <span class="badge badge-gold">West Africa</span>
              <h3 style="margin-top:12px;font-size:1.15rem;">Kente &amp; Aso-Oke Looms</h3>
              <p style="font-size:0.86rem;color:var(--text-secondary);">Narrow-strip double-heddle weaving creating syncopated weft blocks, pinstripes, and prestige openwork.</p>
            </article>
            <article class="card card-interactive" style="cursor:pointer;" data-open-story-filter="East Africa">
              <span class="badge badge-terracotta">East &amp; Southern Africa</span>
              <h3 style="margin-top:12px;font-size:1.15rem;">Structural Beadwork</h3>
              <p style="font-size:0.86rem;color:var(--text-secondary);">Modular concentric rings and geometric threadwork balancing mathematical counting with bold contrast.</p>
            </article>
            <article class="card card-interactive" style="cursor:pointer;" data-open-story-filter="Central Africa">
              <span class="badge badge-sage">Pan-Regional</span>
              <h3 style="margin-top:12px;font-size:1.15rem;">Incised Ceramics &amp; Murals</h3>
              <p style="font-size:0.86rem;color:var(--text-secondary);">Hand-coiled pottery incisions, roulette tactile bands, and bold stepped architectural wall geometry.</p>
            </article>
          </div>
        </div>
      </div>

      <!-- 5 & 6. AI Art Interpreter + Generative Pattern Studio Previews -->
      <div class="home-band">
        <div class="container grid-2">
          <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <span class="badge badge-terracotta">Core Feature • AI Art Interpreter</span>
              <h3 style="font-size:1.55rem;margin-top:12px;">Understand Every Shape, Rhythm, and Confidence Boundary</h3>
              <p style="color:var(--text-secondary);">
                Upload any JPG, PNG, or WebP artwork—or test immediately with prepared demonstration studies. Receive structured geometric, technical, and creative analysis powered securely through our PHP Gemini service.
              </p>
              <ul class="bullet-list" style="margin-bottom:20px;color:var(--text-secondary);">
                <li>Seven structured sections from Visual Description to Creative Suggestions</li>
                <li>Explicit High / Moderate / Low confidence indicators with uncertainty notes</li>
                <li>Never fabricates cultural provenance or invents historical meanings</li>
              </ul>
            </div>
            <div>
              <button type="button" class="btn btn-primary" data-nav="interpreter">Launch AI Art Interpreter</button>
            </div>
          </div>

          <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <span class="badge badge-indigo">Signature Feature • Generative Pattern Studio</span>
              <h3 style="font-size:1.55rem;margin-top:12px;">Algorithmic Patterns You Can Control, Seed, and Export</h3>
              <p style="color:var(--text-secondary);">
                Switch among 8 algorithmic visual architectures, 6 curated or custom palettes, 5 symmetry modes, and deterministic random seeds. Export razor-sharp SVG vectors or 1600px PNG canvases in one click.
              </p>
              <ul class="bullet-list" style="margin-bottom:20px;color:var(--text-secondary);">
                <li>Full Undo/Redo history, zoom inspection, and live seed reproducibility</li>
                <li>Direct 1-click handoff into Remix Studio and Tactile Accessibility Studio</li>
                <li>Operates 100% deterministically in-browser with zero AI key requirement</li>
              </ul>
            </div>
            <div>
              <button type="button" class="btn btn-accent" data-nav="studio">Open Pattern Studio</button>
            </div>
          </div>
        </div>
      </div>

      <!-- 7. Accessibility & Cultural Preservation Band -->
      <div class="home-band indigo-band">
        <div class="container grid-2" style="align-items:center;">
          <div>
            <span class="badge badge-gold" style="background:rgba(201,164,92,0.2);color:#FAF7F0;">Inclusive Cultural Technology</span>
            <h2 class="section-title" style="margin-top:14px;">Art Accessibility &amp; Ethical Preservation Built In From Day One</h2>
            <p>
              Visual heritage should never exclude blind or low-vision learners. MotifBridge AI converts visual patterns into sentence-highlighted spoken narration, WCAG-focused high-contrast themes, and simplified raised-relief tactile SVG designs.
            </p>
            <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:20px;">
              <button type="button" class="btn btn-gold" data-nav="accessibility">Explore Accessibility Studio</button>
              <button type="button" class="btn btn-outline" style="background:transparent;color:#FAF7F0;border-color:rgba(250,247,240,0.4);" data-nav="about">Read Our Cultural Ethics Charter</button>
            </div>
          </div>
          <div class="card" style="background:rgba(255,255,255,0.06);border-color:rgba(201,164,92,0.3);color:#FAF7F0;">
            <h3 style="color:#C9A45C;font-size:1.2rem;">Our Ethical Commitments</h3>
            <ul class="bullet-list" style="color:rgba(250,247,240,0.88);">
              <li><strong>No Invented Meanings:</strong> Cultural interpretations are tied to verifiable sources or explicitly marked uncertain.</li>
              <li><strong>No Homogeneous Stereotypes:</strong> Africa’s diverse regional communities and disciplines are presented distinctly.</li>
              <li><strong>Human Artists First:</strong> AI supports human learning and inspiration—never claiming ownership of traditional knowledge.</li>
              <li><strong>Honest Engineering:</strong> Sample demonstrations and deterministic tools are always transparently labelled.</li>
            </ul>
          </div>
        </div>
      </div>

      <!-- 8. Featured Creative Examples (Live from MySQL) -->
      <div class="home-band alt">
        <div class="container">
          <div class="section-header" style="border:none;padding-bottom:0;margin-bottom:24px;">
            <div>
              <span class="section-kicker">Curated Procedural Collection</span>
              <h2 class="section-title">Featured Creative Examples</h2>
              <p class="section-subtitle">Original procedural geometric studies stored in our MySQL archive, ready to inspect, analyze, or remix.</p>
            </div>
            <button type="button" class="btn btn-outline" data-nav="explore">Browse Full Gallery →</button>
          </div>
          <div id="home-featured-grid" class="grid-4">
            <div class="empty-state" style="grid-column:1/-1;"><span class="spinner"></span><p style="margin-top:10px;">Loading curated artworks…</p></div>
          </div>
        </div>
      </div>

      <!-- 8b. Community Creative Showcase (User-Generated Art Shared With Permission) -->
      <div class="home-band">
        <div class="container">
          <div class="section-header" style="border:none;padding-bottom:0;margin-bottom:24px;">
            <div>
              <span class="section-kicker">Community Creative Showcase</span>
              <h2 class="section-title">User-Generated Artwork Shared With Permission</h2>
              <p class="section-subtitle">Original patterns and remixes explicitly opted into the public showcase by MotifBridge AI creators.</p>
            </div>
            <button type="button" class="btn btn-accent" data-nav="studio">Create &amp; Share Yours</button>
          </div>
          <div id="home-showcase-grid" class="grid-3">
            <div class="empty-state" style="grid-column:1/-1;"><span class="spinner"></span></div>
          </div>
        </div>
      </div>

      <!-- 8c. Genuine Community Reflections (Zero Fabricated Quotes) -->
      <div class="home-band alt">
        <div class="container">
          <div class="section-header" style="border:none;padding-bottom:0;margin-bottom:24px;">
            <div>
              <span class="section-kicker">Authentic Community Reflections</span>
              <h2 class="section-title">Voices From Creators, Educators &amp; Visitors</h2>
              <p class="section-subtitle">MotifBridge AI never publishes fabricated quotes. Share your genuine feedback after exploring the platform.</p>
            </div>
            <button type="button" id="btn-open-testimonial-modal" class="btn btn-outline">Share Genuine Feedback</button>
          </div>
          <div id="home-testimonials-grid" class="grid-3"></div>
        </div>
      </div>

      <!-- 8d. Contact DevFuel Technologies Ltd. -->
      <div class="home-band" id="home-contact-band">
        <div class="container grid-2" style="align-items:start;">
          <div>
            <span class="section-kicker">Official Communication Channels</span>
            <h2 class="section-title">Connect With DevFuel Technologies Ltd.</h2>
            <p class="section-subtitle" style="margin-bottom:20px;">
              Partner with MotifBridge AI for cultural preservation archives, art education curricula, accessibility research, or InnovArt 2027 collaborations.
            </p>
            <div class="card" style="display:grid;gap:12px;">
              <div><strong class="field-label">Organization</strong><div>DevFuel Technologies Ltd.</div></div>
              <div><strong class="field-label">General Inquiries</strong><div>hello@devfuel.tech</div></div>
              <div><strong class="field-label">Cultural Archive &amp; Attribution</strong><div>cultural-archives@devfuel.tech</div></div>
              <div><strong class="field-label">Showcase Event</strong><div>InnovArt 2027 — Art and Technology Hack Day</div></div>
            </div>
          </div>
          <div class="card">
            <h3 style="margin-bottom:14px;">Send Us a Message</h3>
            <form id="form-contact">
              <div class="grid-2" style="gap:10px;">
                <div class="control-group"><label for="contact-name" class="field-label">Full Name *</label><input type="text" id="contact-name" name="full_name" class="input" autocomplete="name" required></div>
                <div class="control-group"><label for="contact-email" class="field-label">Email Address *</label><input type="email" id="contact-email" name="email" class="input" autocomplete="email" required></div>
              </div>
              <div class="grid-2" style="gap:10px;">
                <div class="control-group"><label for="contact-org" class="field-label">Organization / Studio</label><input type="text" id="contact-org" name="organization" class="input" autocomplete="organization"></div>
                <div class="control-group">
                  <label for="contact-inquiry" class="field-label">Inquiry Type</label>
                  <select id="contact-inquiry" name="inquiry_type" class="select">
                    <option value="general">General Inquiry</option>
                    <option value="partnership">Cultural / Museum Partnership</option>
                    <option value="cultural_archive">Cultural Attribution / Archive</option>
                    <option value="educator">Art Education / Classroom</option>
                    <option value="accessibility">Accessibility &amp; Tactile Art</option>
                    <option value="press">Press / InnovArt 2027</option>
                  </select>
                </div>
              </div>
              <div class="control-group"><label for="contact-msg" class="field-label">Message *</label><textarea id="contact-msg" name="message" class="textarea" required placeholder="Tell us how you would like to collaborate or share feedback…"></textarea></div>
              <button type="submit" class="btn btn-primary" style="width:100%;">Send Message</button>
            </form>
          </div>
        </div>
      </div>

      <!-- 9. Call to Action -->
      <div class="home-band">
        <div class="container" style="text-align:center;max-width:760px;">
          <span class="section-kicker">Where Heritage Inspires Tomorrow’s Creativity</span>
          <h2 class="section-title">Ready to Experience MotifBridge AI?</h2>
          <p style="color:var(--text-secondary);margin-bottom:24px;">
            Explore all studios immediately with no account required, or launch the guided 6-step InnovArt 2027 demonstration walkthrough.
          </p>
          <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
            <button type="button" class="btn btn-lg btn-primary" data-nav="studio">Start Creating Now</button>
            <button type="button" class="btn btn-lg btn-accent" id="btn-home-start-demo">Launch 6-Step Judge Demo</button>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================
         SECTION 2: EXPLORE AFRICAN ART
         ================================================================ -->
    <section id="section-explore" class="app-section" aria-labelledby="explore-heading">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Discovery Gallery</span>
            <h1 id="explore-heading" class="section-title">Explore African Artistic Traditions</h1>
            <p class="section-subtitle">
              Browse original procedural visual studies inspired by documented African traditions. Every piece carries transparent attribution and connects directly to our Interpreter, Remix, and Accessibility studios.
            </p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <button type="button" id="btn-open-upload-artwork" class="btn btn-sm btn-accent">+ Upload Artwork</button>
            <button type="button" id="btn-open-featured-creators" class="btn btn-sm btn-outline">Featured Creators</button>
            <button type="button" id="btn-open-community-collections" class="btn btn-sm btn-outline">Community Collections</button>
            <button type="button" id="btn-open-artists-directory" class="btn btn-sm btn-outline">Studio Profiles</button>
            <span id="explore-count-badge" class="badge badge-indigo">Loading gallery…</span>
          </div>
        </div>

        <div class="creation-tabs" id="explore-collection-tabs" role="tablist" aria-label="Artwork Collections">
          <button type="button" class="tab-btn active" data-explore-collection="all">All 10 Categories</button>
          <button type="button" class="tab-btn" data-explore-collection="featured">Featured Collections</button>
          <button type="button" class="tab-btn" data-explore-collection="trending">Trending</button>
          <button type="button" class="tab-btn" data-explore-collection="community">Community Uploads</button>
          <button type="button" class="tab-btn" data-explore-collection="recent">Recently Added</button>
          <button type="button" class="tab-btn" data-explore-collection="favorites">My Favorites ♥</button>
        </div>

        <div class="filter-bar" role="search" aria-label="Filter artworks">
          <div class="filter-field" style="min-width:210px;">
            <label for="explore-search">Search</label>
            <input type="search" id="explore-search" class="input" placeholder="Search title, motif, region…">
          </div>
          <div class="filter-field">
            <label for="explore-region">Region</label>
            <select id="explore-region" class="select"><option value="">All Regions</option></select>
          </div>
          <div class="filter-field">
            <label for="explore-discipline">Artistic Discipline</label>
            <select id="explore-discipline" class="select"><option value="">All Disciplines</option></select>
          </div>
          <div class="filter-field">
            <label for="explore-pattern">Pattern Type</label>
            <select id="explore-pattern" class="select"><option value="">All Pattern Types</option></select>
          </div>
          <div class="filter-field">
            <label for="explore-palette">Color Palette</label>
            <select id="explore-palette" class="select"><option value="">All Palettes</option></select>
          </div>
          <div class="filter-field">
            <label for="explore-medium">Medium</label>
            <select id="explore-medium" class="select"><option value="">All Mediums</option></select>
          </div>
          <div>
            <button type="button" id="btn-explore-reset" class="btn btn-outline">Reset</button>
          </div>
        </div>

        <div id="explore-gallery-grid" class="grid-3">
          <div class="empty-state" style="grid-column:1/-1;"><span class="spinner"></span></div>
        </div>
      </div>
    </section>

    <!-- ================================================================
         SECTION 3: AI ART INTERPRETER
         ================================================================ -->
    <section id="section-interpreter" class="app-section" aria-labelledby="interpreter-heading">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Core Feature One • Multimodal Visual Intelligence</span>
            <h1 id="interpreter-heading" class="section-title">AI Art Interpreter</h1>
            <p class="section-subtitle">
              Upload an artwork or choose a curated demonstration study to examine visual composition, symmetry, artistic techniques, transparent cultural hypotheses, and creative reinterpretations.
            </p>
          </div>
          <div id="interpreter-ai-status-pill"></div>
        </div>

        <div class="notice-banner indigo">
          <i data-lucide="info" style="flex-shrink:0;width:20px;height:20px;color:var(--color-indigo);"></i>
          <div>
            <strong>Cultural Honesty &amp; CV Integrity:</strong> Technical measurements (symmetry, color distribution, segmentation, repetition period) are computed deterministically by computer-vision algorithms—AI interprets findings and never fabricates provenance or measurements.
          </div>
        </div>

        <!-- Dual-Mode Switcher: AI Art Interpreter | Pattern Intelligence Engine | Compare Two Patterns -->
        <div class="creation-tabs" role="tablist" aria-label="Analysis Modes">
          <button type="button" class="tab-btn active" data-analyze-tab="interpreter">AI Art Interpreter</button>
          <button type="button" class="tab-btn" data-analyze-tab="intelligence">Pattern Intelligence Engine (CV)</button>
          <button type="button" class="tab-btn" data-analyze-tab="compare">Compare Two Pattern Structures</button>
        </div>

        <div id="analyze-pane-interpreter" class="studio-layout wide-right">
          <!-- Left Input Panel -->
          <aside class="studio-panel">
            <h2 style="font-size:1.25rem;margin-bottom:12px;">1. Select or Upload Artwork</h2>

            <div id="interpreter-dropzone" class="upload-dropzone" tabindex="0" role="button" aria-label="Upload artwork image JPG, PNG, or WebP">
              <i data-lucide="upload-cloud" style="width:32px;height:32px;margin:0 auto 8px;color:var(--color-terracotta);"></i>
              <p style="font-weight:600;margin-bottom:4px;">Drop artwork image here or click to browse</p>
              <p style="font-size:0.78rem;color:var(--text-muted);margin:0;">Supports JPG, JPEG, PNG, WebP (max 8 MB)</p>
              <input type="file" id="interpreter-file-input" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" class="sr-only">
            </div>

            <div id="interpreter-preview-wrap" class="interpreter-preview-box" style="display:none;">
              <img id="interpreter-preview-img" src="" alt="Selected artwork preview">
              <div style="padding:10px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;background:var(--bg-surface);flex-wrap:wrap;">
                <span id="interpreter-preview-name" style="font-size:0.82rem;font-weight:600;"></span>
                <div style="display:flex;gap:6px;">
                  <button type="button" id="btn-toggle-crop-panel" class="btn btn-sm btn-outline">Crop Region</button>
                  <button type="button" id="btn-interpreter-clear" class="btn btn-sm btn-ghost">Clear</button>
                </div>
              </div>
              <!-- Interactive Crop Tool -->
              <div id="interpreter-crop-panel" class="crop-panel" style="display:none;">
                <strong class="field-label" style="display:block;margin-bottom:6px;">Focus &amp; Crop Motif Before Analysis</strong>
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
                  <button type="button" class="btn btn-sm btn-outline" data-crop-preset="full">Full</button>
                  <button type="button" class="btn btn-sm btn-outline" data-crop-preset="center_sq">Center Square</button>
                  <button type="button" class="btn btn-sm btn-outline" data-crop-preset="detail">Center Motif (60%)</button>
                </div>
                <div class="grid-2" style="gap:8px;">
                  <div><label for="crop-x" class="field-label">X Offset %</label><input type="range" id="crop-x" class="range-slider" min="0" max="60" value="0"></div>
                  <div><label for="crop-y" class="field-label">Y Offset %</label><input type="range" id="crop-y" class="range-slider" min="0" max="60" value="0"></div>
                </div>
                <div><label for="crop-size" class="field-label">Crop Window Size %</label><input type="range" id="crop-size" class="range-slider" min="35" max="100" value="100"></div>
                <div style="display:flex;gap:6px;margin-top:8px;">
                  <button type="button" id="btn-apply-crop" class="btn btn-sm btn-primary" style="flex:1;">Apply Crop</button>
                  <button type="button" id="btn-reset-crop" class="btn btn-sm btn-ghost">Reset</button>
                </div>
              </div>
            </div>

            <div class="control-divider"></div>

            <div class="control-group">
              <span class="field-label" style="display:block;margin-bottom:6px;">Or Choose a Prepared Demo Study</span>
              <div id="interpreter-sample-grid" class="sample-thumb-grid"></div>
            </div>

            <div class="control-divider"></div>

            <div class="control-group">
              <label for="interpreter-mode" class="field-label" style="display:block;margin-bottom:6px;">2. Analysis Focus</label>
              <select id="interpreter-mode" class="select">
                <option value="comprehensive">Comprehensive 7-Part Analysis</option>
                <option value="geometric">Geometric &amp; Structural Focus</option>
                <option value="creative">Creative Reinterpretation &amp; Palettes</option>
                <option value="accessibility">Detailed Accessibility Description</option>
                <option value="cultural">Cultural Context &amp; Evidence Check</option>
              </select>
            </div>

            <div class="control-group" style="display:flex;align-items:center;gap:8px;">
              <input type="checkbox" id="interpreter-demo-toggle">
              <label for="interpreter-demo-toggle" style="font-size:0.84rem;color:var(--text-secondary);">
                Use Prepared Sample Demo Mode (instant reliable walkthrough for judges)
              </label>
            </div>

            <div style="display:grid;gap:8px;margin-top:16px;">
              <button type="button" id="btn-run-analysis" class="btn btn-primary" disabled>
                <i data-lucide="sparkles" style="width:16px;height:16px;"></i> Analyze Artwork
              </button>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <button type="button" id="btn-reanalyze" class="btn btn-sm btn-outline" disabled>Reanalyze</button>
                <button type="button" id="btn-save-analysis" class="btn btn-sm btn-outline" disabled>Save Analysis</button>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <button type="button" id="btn-download-analysis-md" class="btn btn-sm btn-outline" disabled>Download Report</button>
                <button type="button" id="btn-download-analysis-json" class="btn btn-sm btn-outline" disabled>Export JSON</button>
              </div>
              <button type="button" id="btn-download-analysis-pdf" class="btn btn-sm btn-gold" data-open-export="analysis" disabled>Export Printable PDF Report</button>
            </div>

            <!-- Real-time Local Pixel Metrics -->
            <div id="interpreter-local-metrics" style="display:none;margin-top:18px;padding-top:16px;border-top:1px solid var(--border-subtle);">
              <strong class="field-label" style="display:block;margin-bottom:8px;">Local Browser Visual Metrics</strong>
              <div id="local-metrics-body" style="font-size:0.82rem;color:var(--text-secondary);"></div>
            </div>

            <!-- In-Interpreter Recent Analysis History -->
            <div id="interpreter-history-wrap" style="margin-top:18px;padding-top:16px;border-top:1px solid var(--border-subtle);">
              <strong class="field-label" style="display:block;margin-bottom:6px;">Recent Analysis History</strong>
              <div id="interpreter-history-list" class="analysis-history-strip">
                <span style="font-size:0.8rem;color:var(--text-muted);">Completed analyses in this session appear here for quick reload.</span>
              </div>
            </div>
          </aside>

          <!-- Right Results Panel -->
          <div id="interpreter-results-area">
            <div class="empty-state">
              <i data-lucide="scan-search" style="width:42px;height:42px;margin:0 auto;color:var(--color-gold-dark);"></i>
              <h3>Ready to Interpret Artwork</h3>
              <p style="max-width:48ch;margin:8px auto 18px;">
                Upload your own artwork (JPG, PNG, WebP) or select one of the six prepared demonstration studies on the left to generate a structured visual, geometric, and cultural analysis.
              </p>
              <button type="button" id="btn-interpreter-quick-demo" class="btn btn-accent">
                Run Demo Analysis: Indigo Compartment Study
              </button>
            </div>
          </div>
        </div>

        <!-- TAB 2: Pattern Intelligence Engine (Deterministic CV) -->
        <div id="analyze-pane-intelligence" style="display:none;">
          <div class="studio-layout">
            <aside class="studio-panel">
              <h2 style="font-size:1.2rem;margin-bottom:10px;">Pattern Intelligence Source</h2>
              <div class="control-group">
                <label for="intel-source-select" class="field-label" style="display:block;margin-bottom:5px;">Choose Curated Study or Pattern</label>
                <select id="intel-source-select" class="select"></select>
              </div>
              <label class="btn btn-sm btn-outline" style="width:100%;margin-bottom:12px;cursor:pointer;">
                Upload Artwork for CV Inspection
                <input type="file" id="intel-file-input" accept=".jpg,.jpeg,.png,.webp,image/*" class="sr-only">
              </label>
              <button type="button" id="btn-run-intelligence" class="btn btn-primary" style="width:100%;margin-bottom:10px;">Extract Pattern Intelligence</button>
              <button type="button" id="btn-intel-open-blueprint" class="btn btn-accent" style="width:100%;" disabled>Reconstruct Blueprint in Pattern Studio →</button>
              <div class="control-divider"></div>
              <p style="font-size:0.8rem;color:var(--text-secondary);margin:0;">
                Computes exact color histograms, autocorrelation repetition units, symmetry matrices, foreground/background segmentation, dominant motif crops, shape orientation classes, and a reusable Pattern Studio JSON config locally via Canvas CV.
              </p>
            </aside>
            <div id="intelligence-results-area">
              <div class="empty-state">
                <h3>Deterministic Pattern Intelligence Engine</h3>
                <p>Select any gallery study, your active studio pattern, or upload an image and click <strong>"Extract Pattern Intelligence"</strong>.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 3: Compare Two Pattern Structures -->
        <div id="analyze-pane-compare" style="display:none;">
          <div class="studio-panel" style="margin-bottom:18px;">
            <div class="grid-3" style="align-items:end;gap:14px;">
              <div>
                <label for="cmp-pattern-a" class="field-label" style="display:block;margin-bottom:5px;">Pattern A</label>
                <select id="cmp-pattern-a" class="select"></select>
              </div>
              <div>
                <label for="cmp-pattern-b" class="field-label" style="display:block;margin-bottom:5px;">Pattern B</label>
                <select id="cmp-pattern-b" class="select"></select>
              </div>
              <div>
                <button type="button" id="btn-run-compare" class="btn btn-primary" style="width:100%;">Compare Structural Similarity</button>
              </div>
            </div>
          </div>
          <div id="compare-results-area">
            <div class="empty-state">
              <h3>Compare Two Pattern Structures</h3>
              <p>Choose Pattern A and Pattern B above to calculate deterministic color, symmetry, shape, and density similarity side by side.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================
         SECTION 4: GENERATIVE PATTERN STUDIO
         ================================================================ -->
    <section id="section-studio" class="app-section" aria-labelledby="studio-heading">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Core Feature Two • Deterministic Canvas &amp; SVG Engine</span>
            <h1 id="studio-heading" class="section-title">Generative Pattern Studio</h1>
            <p class="section-subtitle">
              Design original African-inspired geometric, radial, strip-woven, and contemporary textile artwork with reproducible random seeds. Works completely offline with zero AI API dependency.
            </p>
          </div>
          <div id="studio-preset-pills" style="display:flex;flex-wrap:wrap;gap:6px;"></div>
        </div>

        <!-- Active AI Creative Coach Exercise Banner -->
        <div id="studio-coach-banner" class="coach-exercise-banner" style="display:none;">
          <div>
            <h4 id="studio-coach-banner-title">Active Creative Coach Exercise</h4>
            <ol id="studio-coach-banner-steps"></ol>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <button type="button" id="btn-studio-ask-critique" class="btn btn-sm btn-gold">Get AI Coach Feedback</button>
            <button type="button" id="btn-studio-dismiss-coach" class="btn btn-sm btn-outline" style="background:transparent;color:#FAF7F0;border-color:rgba(250,247,240,0.4);">Dismiss</button>
          </div>
        </div>

        <div class="studio-layout">
          <!-- Controls Sidebar -->
          <aside class="studio-panel studio-panel-scroll" aria-label="Pattern generation controls">
            <div class="control-group">
              <label for="pat-type" class="field-label" style="display:block;margin-bottom:6px;">Pattern Type (10 Engines)</label>
              <select id="pat-type" class="select">
                <option value="grid_based">Grid-Based (Adire Lattice Style)</option>
                <option value="geometric">Geometric (Chevron &amp; Diamond)</option>
                <option value="symmetrical">Symmetrical (Architectural Medallion)</option>
                <option value="repeating">Repeating (Narrow-Strip Weave)</option>
                <option value="radial">Radial (Beadwork Starburst)</option>
                <option value="mandala">Mandala-Inspired Composition</option>
                <option value="abstract">Abstract (Modernist Arcs)</option>
                <option value="organic_inspired">Organic-Inspired (Ceramic Waves)</option>
                <option value="contemporary_textile">Contemporary Textile-Inspired</option>
                <option value="contemporary_decorative">Contemporary Decorative Pattern</option>
              </select>
            </div>

            <div class="control-group">
              <label for="pat-shape-family" class="field-label" style="display:block;margin-bottom:5px;">Shape Replacement</label>
              <select id="pat-shape-family" class="select">
                <option value="auto">Native Pattern Shapes</option>
                <option value="diamonds">Replace with Diamonds</option>
                <option value="circles">Replace with Circles</option>
                <option value="triangles">Replace with Triangles</option>
                <option value="arches">Replace with Arches</option>
                <option value="hexagons">Replace with Hexagons</option>
              </select>
            </div>

            <div class="control-group">
              <span class="field-label" style="display:block;margin-bottom:6px;">Color Palette</span>
              <div id="pat-palette-grid" class="palette-pills"></div>
              <div id="pat-custom-colors" class="custom-color-grid" style="display:none;">
                <label class="color-input-box"><span>Bg</span><input type="color" id="pat-col-0" value="#172554"></label>
                <label class="color-input-box"><span>Primary</span><input type="color" id="pat-col-1" value="#FAF7F0"></label>
                <label class="color-input-box"><span>Accent 1</span><input type="color" id="pat-col-2" value="#B65D3A"></label>
                <label class="color-input-box"><span>Accent 2</span><input type="color" id="pat-col-3" value="#C9A45C"></label>
              </div>
            </div>

            <div class="grid-2" style="gap:10px;">
              <div class="control-group" style="margin-bottom:10px;">
                <label for="pat-complexity" class="field-label" style="display:block;margin-bottom:5px;">Complexity</label>
                <select id="pat-complexity" class="select">
                  <option value="simple">Simple</option>
                  <option value="medium" selected>Medium</option>
                  <option value="complex">Complex</option>
                </select>
              </div>
              <div class="control-group" style="margin-bottom:10px;">
                <label for="pat-symmetry" class="field-label" style="display:block;margin-bottom:5px;">Symmetry</label>
                <select id="pat-symmetry" class="select">
                  <option value="none">None</option>
                  <option value="horizontal">Horizontal</option>
                  <option value="vertical">Vertical</option>
                  <option value="radial">Radial</option>
                  <option value="four_way" selected>Four-Way</option>
                </select>
              </div>
            </div>

            <div class="control-group">
              <div class="control-group-header">
                <label for="pat-density" class="field-label">Pattern Density</label>
                <span id="pat-density-val" class="control-value">5</span>
              </div>
              <input type="range" id="pat-density" class="range-slider" min="2" max="10" step="1" value="5">
            </div>

            <div class="control-group">
              <div class="control-group-header">
                <label for="pat-size" class="field-label">Shape Size</label>
                <span id="pat-size-val" class="control-value">72%</span>
              </div>
              <input type="range" id="pat-size" class="range-slider" min="35" max="100" step="1" value="72">
            </div>

            <div class="control-group">
              <div class="control-group-header">
                <label for="pat-rotation" class="field-label">Rotation</label>
                <span id="pat-rotation-val" class="control-value">0°</span>
              </div>
              <input type="range" id="pat-rotation" class="range-slider" min="0" max="360" step="15" value="0">
            </div>

            <div class="control-group">
              <div class="control-group-header">
                <label for="pat-repetition" class="field-label">Repetition (Tiling)</label>
                <span id="pat-repetition-val" class="control-value">2 × 2</span>
              </div>
              <input type="range" id="pat-repetition" class="range-slider" min="1" max="5" step="1" value="2">
            </div>

            <div class="control-group">
              <div class="control-group-header">
                <label for="pat-spacing" class="field-label">Spacing</label>
                <span id="pat-spacing-val" class="control-value">8px</span>
              </div>
              <input type="range" id="pat-spacing" class="range-slider" min="0" max="24" step="2" value="8">
            </div>

            <div class="control-group">
              <label for="pat-canvas-preset" class="field-label" style="display:block;margin-bottom:5px;">Canvas Size &amp; Print Format</label>
              <select id="pat-canvas-preset" class="select">
                <option value="square">Square (1:1 — 600×600 / 2400px Print)</option>
                <option value="portrait_a4">Poster Portrait A4 (2480×3508 Print)</option>
                <option value="landscape_16_9">Banner Landscape (16:9 — 2560×1440)</option>
                <option value="textile_4_3">Textile Swatch (4:3 — 2400×1800)</option>
                <option value="custom">Custom Width × Height</option>
              </select>
              <div id="pat-custom-dims" class="grid-2" style="gap:8px;margin-top:8px;display:none;">
                <div><label for="pat-custom-w" class="field-label">Width (px)</label><input type="number" id="pat-custom-w" class="input" min="300" max="1200" value="600"></div>
                <div><label for="pat-custom-h" class="field-label">Height (px)</label><input type="number" id="pat-custom-h" class="input" min="300" max="1200" value="600"></div>
              </div>
            </div>

            <div class="control-group" style="display:flex;align-items:center;gap:8px;">
              <input type="checkbox" id="pat-transparent-bg">
              <label for="pat-transparent-bg" style="font-size:0.84rem;">Transparent background (PNG &amp; SVG export)</label>
            </div>

            <div class="control-divider"></div>

            <div class="control-group">
              <label for="pat-seed" class="field-label" style="display:block;margin-bottom:5px;">Deterministic Seed</label>
              <div style="display:flex;gap:6px;">
                <input type="text" id="pat-seed" class="input" value="ADIRE-2027-INDIGO" style="font-family:var(--font-mono);font-size:0.82rem;">
                <button type="button" id="btn-pat-variation" class="btn btn-sm btn-outline" title="Generate new variation seed">Vary</button>
              </div>
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px;">
              <button type="button" id="btn-pat-generate" class="btn btn-primary">Generate</button>
              <button type="button" id="btn-pat-randomize" class="btn btn-accent">Randomize</button>
            </div>
          </aside>

          <!-- Live Canvas Stage -->
          <div id="pat-stage-card" class="canvas-stage-card">
            <div class="stage-toolbar">
              <div class="stage-toolbar-group">
                <button type="button" id="btn-pat-undo" class="btn btn-sm btn-outline" disabled>Undo</button>
                <button type="button" id="btn-pat-redo" class="btn btn-sm btn-outline" disabled>Redo</button>
                <button type="button" id="btn-pat-reset" class="btn btn-sm btn-ghost">Reset</button>
              </div>
              <div class="stage-toolbar-group">
                <button type="button" id="btn-pat-zoom-out" class="btn btn-sm btn-outline" aria-label="Zoom out">−</button>
                <span id="pat-zoom-label" style="font-family:var(--font-mono);font-size:0.8rem;min-width:44px;text-align:center;">100%</span>
                <button type="button" id="btn-pat-zoom-in" class="btn btn-sm btn-outline" aria-label="Zoom in">+</button>
                <button type="button" id="btn-pat-pan-reset" class="btn btn-sm btn-ghost" title="Center canvas pan">Center</button>
                <button type="button" id="btn-pat-fullscreen" class="btn btn-sm btn-outline" title="Toggle Full-Screen Studio">Full Screen</button>
              </div>
              <div class="stage-toolbar-group">
                <button type="button" id="btn-pat-dl-png" class="btn btn-sm btn-outline">PNG</button>
                <button type="button" id="btn-pat-dl-print" class="btn btn-sm btn-outline" title="Export 300-DPI Printable Artwork">Print Hi-Res</button>
                <button type="button" id="btn-pat-dl-svg" class="btn btn-sm btn-outline">SVG</button>
                <button type="button" class="btn btn-sm btn-gold" data-open-export="pattern" data-i18n="btn_export_center">Export Center</button>
                <button type="button" id="btn-pat-save" class="btn btn-sm btn-primary">Save</button>
              </div>
            </div>

            <div id="pat-canvas-viewport" class="canvas-viewport pannable" title="Drag to pan canvas when zoomed">
              <div id="pat-canvas-frame" class="canvas-frame">
                <canvas id="pattern-studio-canvas" width="600" height="600" aria-label="Live generative pattern studio canvas"></canvas>
              </div>
            </div>

            <div class="stage-footer">
              <span id="pat-stage-meta">Deterministic Canvas + Vector SVG • Drag to Pan • 300-DPI Print Export</span>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" id="btn-pat-to-design" class="btn btn-sm btn-accent">Design Concepts →</button>
                <button type="button" id="btn-pat-to-coach" class="btn btn-sm btn-outline">AI Coach Critique</button>
                <button type="button" id="btn-pat-to-remix" class="btn btn-sm btn-gold">Remix Studio →</button>
                <button type="button" id="btn-pat-to-tactile" class="btn btn-sm btn-outline">Tactile →</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================
         SECTION 5: CREATIVE REMIX STUDIO
         ================================================================ -->
    <section id="section-remix" class="app-section" aria-labelledby="remix-heading">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Core Feature Three • Interactive Transformation Engine</span>
            <h1 id="remix-heading" class="section-title">Creative Remix Studio</h1>
            <p class="section-subtitle">
              Select a curated study, import your generated pattern, or upload an image. Apply real deterministic color, symmetry, geometric, tiling, shape-substitution, and pattern-blending transformations with live Before &amp; After comparison.
            </p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" id="btn-remix-import-pattern" class="btn btn-sm btn-outline">Import Studio Pattern</button>
            <button type="button" id="btn-rmx-variations" class="btn btn-sm btn-outline">Generate 4 Variations</button>
            <button type="button" id="btn-remix-ai-suggest" class="btn btn-sm btn-gold">AI Remix Directions</button>
          </div>
        </div>

        <div id="remix-directions-bar" style="display:none;margin-bottom:20px;"></div>

        <div class="studio-layout">
          <aside class="studio-panel studio-panel-scroll" aria-label="Remix transformation controls">
            <div class="control-group">
              <label for="remix-source-select" class="field-label" style="display:block;margin-bottom:6px;">Source Artwork</label>
              <select id="remix-source-select" class="select"></select>
              <label class="btn btn-sm btn-outline" style="margin-top:8px;width:100%;cursor:pointer;">
                Upload Custom Pattern Image
                <input type="file" id="remix-file-input" accept=".jpg,.jpeg,.png,.webp,image/*" class="sr-only">
              </label>
            </div>

            <div class="control-divider"></div>

            <div class="control-group">
              <label for="rmx-color" class="field-label" style="display:block;margin-bottom:5px;">Color Transformation</label>
              <select id="rmx-color" class="select">
                <option value="original">Original Colors</option>
                <option value="indigo_cream">Indigo &amp; Cream Duotone</option>
                <option value="terracotta_gold">Terracotta &amp; Gold Remap</option>
                <option value="earth_sepia">Earth Pigment Charcoal</option>
                <option value="monochrome">Monochrome Ink</option>
                <option value="high_contrast">High-Contrast Indigo &amp; Gold</option>
              </select>
            </div>

            <div class="control-group">
              <div class="control-group-header"><label for="rmx-hue" class="field-label">Hue Shift</label><span id="rmx-hue-val" class="control-value">0°</span></div>
              <input type="range" id="rmx-hue" class="range-slider" min="-180" max="180" step="5" value="0">
            </div>

            <div class="grid-2" style="gap:10px;">
              <div class="control-group">
                <div class="control-group-header"><label for="rmx-sat" class="field-label">Saturation</label><span id="rmx-sat-val" class="control-value">100%</span></div>
                <input type="range" id="rmx-sat" class="range-slider" min="0" max="200" step="5" value="100">
              </div>
              <div class="control-group">
                <div class="control-group-header"><label for="rmx-contrast" class="field-label">Contrast</label><span id="rmx-contrast-val" class="control-value">100%</span></div>
                <input type="range" id="rmx-contrast" class="range-slider" min="60" max="170" step="5" value="100">
              </div>
            </div>

            <div class="grid-2" style="gap:10px;">
              <div class="control-group">
                <label for="rmx-geometric" class="field-label" style="display:block;margin-bottom:5px;">Geometric Warp</label>
                <select id="rmx-geometric" class="select">
                  <option value="none">None</option>
                  <option value="diamond_tile">Diamond Rotate</option>
                  <option value="strip_shift">Strip-Weave Shift</option>
                  <option value="radial_prism">Radial Prism</option>
                </select>
              </div>
              <div class="control-group">
                <label for="rmx-symmetry" class="field-label" style="display:block;margin-bottom:5px;">Symmetry</label>
                <select id="rmx-symmetry" class="select">
                  <option value="none">Original</option>
                  <option value="horizontal">Horizontal Mirror</option>
                  <option value="vertical">Vertical Mirror</option>
                  <option value="four_way">Four-Way Mirror</option>
                  <option value="kaleidoscope">Kaleidoscope</option>
                </select>
              </div>
            </div>

            <div class="grid-2" style="gap:10px;">
              <div class="control-group">
                <div class="control-group-header"><label for="rmx-repeat" class="field-label">Repetition</label><span id="rmx-repeat-val" class="control-value">1×1</span></div>
                <input type="range" id="rmx-repeat" class="range-slider" min="1" max="4" step="1" value="1">
              </div>
              <div class="control-group">
                <div class="control-group-header"><label for="rmx-rotation" class="field-label">Rotation</label><span id="rmx-rotation-val" class="control-value">0°</span></div>
                <input type="range" id="rmx-rotation" class="range-slider" min="0" max="360" step="15" value="0">
              </div>
            </div>

            <div class="control-group">
              <div class="control-group-header"><label for="rmx-elem-rot" class="field-label">Element Tile Rotation</label><span id="rmx-elem-rot-val" class="control-value">0°</span></div>
              <input type="range" id="rmx-elem-rot" class="range-slider" min="0" max="360" step="15" value="0">
            </div>

            <div class="control-group" style="display:flex;align-items:center;gap:8px;">
              <input type="checkbox" id="rmx-elem-alt">
              <label for="rmx-elem-alt" style="font-size:0.84rem;">Alternate +90° rotation on checkerboard tiles</label>
            </div>

            <div class="control-group">
              <label for="rmx-filter" class="field-label" style="display:block;margin-bottom:5px;">Artistic Filter</label>
              <select id="rmx-filter" class="select">
                <option value="none">None (Clean)</option>
                <option value="woodblock">Woodblock Ink Print</option>
                <option value="batik_glow">Indigo Batik Resist Glow</option>
                <option value="watercolor_grain">Warm Watercolor Paper Grain</option>
                <option value="textile_emboss">Woven Textile Emboss</option>
                <option value="posterize">Polychrome Screen-Print Posterize</option>
              </select>
            </div>

            <div class="control-group">
              <div class="control-group-header"><label for="rmx-scale" class="field-label">Scale</label><span id="rmx-scale-val" class="control-value">100%</span></div>
              <input type="range" id="rmx-scale" class="range-slider" min="50" max="180" step="5" value="100">
            </div>

            <div class="control-group" style="display:flex;align-items:center;gap:8px;">
              <input type="checkbox" id="rmx-brick">
              <label for="rmx-brick" style="font-size:0.84rem;">Half-drop brick tiling offset</label>
            </div>

            <div class="grid-2" style="gap:10px;">
              <div class="control-group">
                <label for="rmx-overlay" class="field-label" style="display:block;margin-bottom:5px;">Shape Substitution</label>
                <select id="rmx-overlay" class="select">
                  <option value="none">None</option>
                  <option value="woven_grid">Woven Warp/Weft Grid</option>
                  <option value="halftone_dots">Geometric Dot Mosaic</option>
                  <option value="diamond_stencil">Diamond Stencil Mask</option>
                  <option value="relief_rings">Concentric Rings</option>
                </select>
              </div>
              <div class="control-group">
                <label for="rmx-bg" class="field-label" style="display:block;margin-bottom:5px;">Background</label>
                <select id="rmx-bg" class="select">
                  <option value="cream">Warm Cream</option>
                  <option value="indigo">Deep Indigo</option>
                  <option value="terracotta">Terracotta Clay</option>
                  <option value="charcoal">Charcoal</option>
                  <option value="linen">Linen Texture</option>
                </select>
              </div>
            </div>

            <div class="control-divider"></div>

            <div class="grid-2" style="gap:10px;">
              <div class="control-group">
                <label for="rmx-blend-type" class="field-label" style="display:block;margin-bottom:5px;">Blend Pattern</label>
                <select id="rmx-blend-type" class="select">
                  <option value="none">No Blend</option>
                  <option value="grid_based">Adire Grid</option>
                  <option value="radial">Radial Bead</option>
                  <option value="geometric">Chevron Band</option>
                  <option value="repeating">Strip Weave</option>
                </select>
              </div>
              <div class="control-group">
                <label for="rmx-blend-mode" class="field-label" style="display:block;margin-bottom:5px;">Blend Mode</label>
                <select id="rmx-blend-mode" class="select">
                  <option value="multiply">Multiply</option>
                  <option value="overlay">Overlay</option>
                  <option value="screen">Screen</option>
                  <option value="soft-light">Soft Light</option>
                </select>
              </div>
            </div>

            <div class="control-group">
              <div class="control-group-header"><label for="rmx-blend-opacity" class="field-label">Blend Opacity</label><span id="rmx-blend-opacity-val" class="control-value">25%</span></div>
              <input type="range" id="rmx-blend-opacity" class="range-slider" min="0" max="85" step="5" value="25">
            </div>
          </aside>

          <!-- Interactive Before & After Comparison Stage -->
          <div class="canvas-stage-card">
            <div class="stage-toolbar">
              <div class="stage-toolbar-group">
                <button type="button" id="btn-rmx-undo" class="btn btn-sm btn-outline" disabled>Undo</button>
                <button type="button" id="btn-rmx-redo" class="btn btn-sm btn-outline" disabled>Redo</button>
                <button type="button" id="btn-rmx-restore" class="btn btn-sm btn-ghost">Restore Original</button>
              </div>
              <div class="stage-toolbar-group">
                <button type="button" id="btn-rmx-view-split" class="btn btn-sm btn-primary">Split Compare</button>
                <button type="button" id="btn-rmx-view-side" class="btn btn-sm btn-outline">Side-by-Side</button>
              </div>
              <div class="stage-toolbar-group">
                <button type="button" id="btn-rmx-dl-png" class="btn btn-sm btn-outline">Export PNG</button>
                <button type="button" id="btn-rmx-dl-svg" class="btn btn-sm btn-outline">Export SVG</button>
                <button type="button" id="btn-rmx-save" class="btn btn-sm btn-accent">Save Remix</button>
              </div>
            </div>

            <div class="canvas-viewport">
              <!-- Split Slider View -->
              <div id="remix-split-view" class="remix-compare-container">
                <canvas id="remix-after-canvas" width="560" height="560" aria-label="Transformed remix artwork"></canvas>
                <canvas id="remix-before-canvas" width="560" height="560" aria-label="Original artwork"></canvas>
                <div id="remix-split-divider" class="remix-split-divider" aria-hidden="true"></div>
                <span class="remix-compare-label left">Original</span>
                <span class="remix-compare-label right">Remixed</span>
                <input type="range" id="remix-split-slider" class="remix-slider-input" min="0" max="100" value="50" aria-label="Before and after comparison split slider">
              </div>

              <!-- Side-by-Side View -->
              <div id="remix-side-view" class="remix-side-by-side" style="display:none;">
                <div class="remix-side-card">
                  <header>Original Source</header>
                  <canvas id="remix-side-before" width="400" height="400"></canvas>
                </div>
                <div class="remix-side-card">
                  <header>Transformed Remix</header>
                  <canvas id="remix-side-after" width="400" height="400"></canvas>
                </div>
              </div>
            </div>

            <div id="remix-variations-strip" class="variations-strip" style="display:none;"></div>

            <div class="stage-footer">
              <span id="remix-stage-caption">Drag across the artwork to compare Original vs. Remixed in real time. All transformations execute deterministically via Canvas API.</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================
         SECTION 5B: AI PATTERN-TO-DESIGN TRANSFORMATION (DESIGN LAB)
         ================================================================ -->
    <section id="section-design" class="app-section" aria-labelledby="design-heading">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Core Feature • Pattern-to-Design Concepts</span>
            <h1 id="design-heading" class="section-title">Design Concept Studio</h1>
            <p class="section-subtitle">
              Transform your generated or library patterns into live visual creative concepts across textiles, fashion prints, wallpaper, interiors, posters, illustrations, packaging, decorative compositions, and branding systems.
            </p>
          </div>
          <button type="button" id="btn-design-variations" class="btn btn-sm btn-gold">Generate 4 Application Variations</button>
        </div>

        <div class="notice-banner warning">
          <div>
            <strong>Concept Visualization Disclosure:</strong> Generated outputs are creative design concepts and visual mockups for inspiration and client presentation—they are <em>not</em> certified manufacturing, garment-grading, or industrial print-production specifications.
          </div>
        </div>

        <div class="studio-layout">
          <aside class="studio-panel">
            <div class="control-group">
              <label for="des-application" class="field-label" style="display:block;margin-bottom:5px;">Design Application (9 Concepts)</label>
              <select id="des-application" class="select">
                <option value="fashion">Fashion Print Concept (Tunic &amp; Scarf)</option>
                <option value="textile">Textile Design Yardage</option>
                <option value="wallpaper">Wallpaper Pattern (Room Interior)</option>
                <option value="interior">Interior Decoration (Cushion &amp; Drapery)</option>
                <option value="poster">Poster Background (Exhibition Layout)</option>
                <option value="illustration">Digital Illustration (Gallery Frame)</option>
                <option value="packaging">Packaging Concept (Gift Box &amp; Tote)</option>
                <option value="decorative">Decorative Composition (Wall Medallion)</option>
                <option value="branding">Branding Pattern Concept (Stationery)</option>
              </select>
            </div>
            <div class="control-group">
              <label for="des-dimension" class="field-label" style="display:block;margin-bottom:5px;">Design Dimension</label>
              <select id="des-dimension" class="select">
                <option value="landscape" selected>Presentation Sheet (4:3 — 1600×1200)</option>
                <option value="square">Square Concept (1:1 — 1600×1600)</option>
                <option value="portrait">Editorial Poster (3:4 — 1200×1600)</option>
              </select>
            </div>
            <div class="control-group">
              <label for="des-palette" class="field-label" style="display:block;margin-bottom:5px;">Color Palette Override</label>
              <select id="des-palette" class="select">
                <option value="keep">Keep Active Pattern Studio Palette</option>
                <option value="indigo_cream">Indigo &amp; Cream</option>
                <option value="terracotta_gold">Terracotta &amp; Gold</option>
                <option value="earth_tones">Earth Tones</option>
                <option value="vibrant_african">Vibrant Heritage</option>
                <option value="monochrome">Monochrome Ink</option>
              </select>
            </div>
            <div class="control-group">
              <div class="control-group-header"><label for="des-scale" class="field-label">Pattern Scale</label><span id="des-scale-val" class="control-value">80%</span></div>
              <input type="range" id="des-scale" class="range-slider" min="35" max="150" step="5" value="80">
            </div>
            <div class="grid-2" style="gap:10px;">
              <div class="control-group">
                <div class="control-group-header"><label for="des-offx" class="field-label">Offset X</label><span id="des-offx-val" class="control-value">0</span></div>
                <input type="range" id="des-offx" class="range-slider" min="-120" max="120" step="10" value="0">
              </div>
              <div class="control-group">
                <div class="control-group-header"><label for="des-offy" class="field-label">Offset Y</label><span id="des-offy-val" class="control-value">0</span></div>
                <input type="range" id="des-offy" class="range-slider" min="-120" max="120" step="10" value="0">
              </div>
            </div>
            <div class="control-group">
              <div class="control-group-header"><label for="des-rot" class="field-label">Pattern Rotation</label><span id="des-rot-val" class="control-value">0°</span></div>
              <input type="range" id="des-rot" class="range-slider" min="0" max="360" step="15" value="0">
            </div>
            <div class="control-group">
              <label for="des-title-text" class="field-label" style="display:block;margin-bottom:5px;">Poster / Brand Title</label>
              <input type="text" id="des-title-text" class="input" value="INNOVART 2027 COLLECTION">
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;">
              <button type="button" id="btn-des-export-png" class="btn btn-primary btn-sm">Export Concept PNG</button>
              <button type="button" id="btn-des-save" class="btn btn-accent btn-sm">Save to Workspace</button>
            </div>
          </aside>

          <div class="canvas-stage-card">
            <div class="stage-toolbar">
              <strong id="des-active-label" style="font-size:0.9rem;color:var(--text-heading);">Fashion Print Concept</strong>
              <button type="button" class="btn btn-sm btn-outline" data-nav="studio">← Edit Source Pattern</button>
            </div>
            <div class="canvas-viewport">
              <canvas id="design-concept-canvas" width="720" height="540" style="max-width:100%;height:auto;border-radius:var(--radius-sm);box-shadow:var(--shadow-md);" aria-label="Live pattern-to-design visual concept"></canvas>
            </div>
            <div id="design-variations-strip" class="variations-strip" style="display:none;"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================
         SECTION 6: CULTURAL STORIES (ART STORYTELLER)
         ================================================================ -->
    <section id="section-stories" class="app-section" aria-labelledby="stories-heading">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Core Feature Four • Verified Educational Archive</span>
            <h1 id="stories-heading" class="section-title" data-i18n="sec_stories_title">Cultural Stories</h1>
            <p class="section-subtitle">
              Explore researched educational essays on African artistic traditions organized by region, discipline, medium, and technique. Every article cites real museum and scholarly sources and is distinctly separated from AI-generated interpretation.
            </p>
          </div>
          <button type="button" id="btn-open-story-cms" class="btn btn-primary">
            <i data-lucide="book-plus" style="width:16px;height:16px;"></i> Contribute Verified Story
          </button>
        </div>

        <div id="stories-i18n-banner" class="notice-banner indigo" style="display:none;margin-bottom:16px;">
          <span></span>
        </div>

        <!-- Verified Geographical Heritage Explorer of Africa -->
        <div id="heritage-map-panel" class="heritage-map-panel" aria-label="Geographical Explorer of African Artistic Traditions"></div>

        <div class="filter-bar">
          <div class="filter-field" style="min-width:190px;">
            <label for="story-search">Search Community / Technique</label>
            <input type="search" id="story-search" class="input" placeholder="Adire, Kente, Yoruba, pottery…">
          </div>
          <div class="filter-field">
            <label for="story-country">Country</label>
            <select id="story-country" class="select"><option value="">All Countries</option></select>
          </div>
          <div class="filter-field">
            <label for="story-region">Region</label>
            <select id="story-region" class="select"><option value="">All Regions</option></select>
          </div>
          <div class="filter-field">
            <label for="story-discipline">Discipline</label>
            <select id="story-discipline" class="select"><option value="">All Disciplines</option></select>
          </div>
          <div class="filter-field">
            <label for="story-period">Historical Period</label>
            <select id="story-period" class="select"><option value="">All Periods</option></select>
          </div>
          <div class="filter-field">
            <label for="story-collection">Educational Collection</label>
            <select id="story-collection" class="select"><option value="">All Collections</option></select>
          </div>
          <div style="display:none;"><select id="story-medium" class="select"><option value="">All Mediums</option></select></div>
          <div>
            <button type="button" id="btn-story-reset" class="btn btn-outline">Reset</button>
          </div>
        </div>

        <div id="stories-list-grid" class="stories-grid">
          <div class="empty-state" style="grid-column:1/-1;"><span class="spinner"></span></div>
        </div>
      </div>
    </section>

    <!-- ================================================================
         SECTION 6B: AI ART EDUCATION & CREATIVE COACH
         ================================================================ -->
    <section id="section-coach" class="app-section" aria-labelledby="coach-heading">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Core Feature • AI Art Education &amp; Creative Mentorship</span>
            <h1 id="coach-heading" class="section-title">AI Creative Coach</h1>
            <p class="section-subtitle">
              Learn artistic principles, symmetry mathematics, color theory, and traditional craft techniques—complete with personalized practice challenges, live feedback on your own designs, and interactive Pattern Studio exercises.
            </p>
          </div>
          <button type="button" id="btn-coach-critique-studio" class="btn btn-accent">
            <i data-lucide="sparkles" style="width:16px;height:16px;"></i> Critique My Current Pattern
          </button>
        </div>

        <div class="studio-layout wide-right">
          <!-- Left Curriculum & Practice Challenge Generator -->
          <aside class="studio-panel">
            <h2 style="font-size:1.2rem;margin-bottom:10px;">Guided Art Lessons</h2>
            <div id="coach-lessons-list"></div>

            <div class="control-divider"></div>

            <h3 style="font-size:1.05rem;margin-bottom:10px;">Practice Challenge Generator</h3>
            <div class="control-group">
              <label for="coach-topic" class="field-label" style="display:block;margin-bottom:5px;">Focus Topic</label>
              <select id="coach-topic" class="select">
                <option value="pattern_design">Pattern Design &amp; Repetition</option>
                <option value="symmetry">Symmetry &amp; Geometric Mathematics</option>
                <option value="color_theory">Color Theory &amp; Contrast</option>
                <option value="techniques">Traditional African Techniques</option>
                <option value="composition">Composition &amp; Balance</option>
              </select>
            </div>
            <div class="control-group">
              <label for="coach-level" class="field-label" style="display:block;margin-bottom:5px;">Skill Level</label>
              <select id="coach-level" class="select">
                <option value="beginner">Beginner</option>
                <option value="intermediate" selected>Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <button type="button" id="btn-coach-challenge" class="btn btn-gold" style="width:100%;">Generate Practice Challenge</button>

            <div id="coach-history-wrap" style="margin-top:18px;padding-top:14px;border-top:1px solid var(--border-subtle);display:none;">
              <strong class="field-label" style="display:block;margin-bottom:6px;">Saved Coaching History</strong>
              <div id="coach-history-list" class="analysis-history-strip"></div>
            </div>
          </aside>

          <!-- Right Interactive Coach Mentor Workspace -->
          <div style="display:grid;gap:18px;">
            <div class="studio-panel">
              <form id="form-coach-ask">
                <label for="coach-question" class="field-label" style="display:block;margin-bottom:6px;">Ask Your AI Art Coach Anything</label>
                <textarea id="coach-question" class="textarea" required placeholder="Example: How can I create a repeating geometric textile pattern? Or: Explain the difference between Adire starch-resist and Kente strip weaving."></textarea>
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
                  <button type="submit" id="btn-coach-submit" class="btn btn-primary">Ask Creative Coach</button>
                  <button type="button" id="btn-coach-sample-q" class="btn btn-sm btn-outline">Try Example: Repeating Geometric Textile</button>
                </div>
              </form>
            </div>

            <div id="coach-response-area">
              <div class="empty-state">
                <i data-lucide="graduation-cap" style="width:42px;height:42px;margin:0 auto;color:var(--color-terracotta);"></i>
                <h3>Your Personal Heritage &amp; Design Mentor</h3>
                <p style="max-width:52ch;margin:8px auto 0;">
                  Ask a question above, pick any Guided Lesson on the left, generate a Practice Challenge, or click <strong>"Critique My Current Pattern"</strong> for live multimodal feedback on your Pattern Studio artwork.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================
         SECTION 7: ACCESSIBILITY STUDIO
         ================================================================ -->
    <section id="section-accessibility" class="app-section" aria-labelledby="a11y-heading">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Core Feature Five • Inclusive Art Technology</span>
            <h1 id="a11y-heading" class="section-title">Accessibility Studio</h1>
            <p class="section-subtitle">
              Making African-inspired visual art perceivable through spoken spatial narration, high-contrast viewing modes, and simplified raised-relief tactile SVG representations.
            </p>
          </div>
          <span class="badge badge-sage">WCAG-Focused Controls • Live Persisted</span>
        </div>

        <!-- C. Visual Accessibility Toggles (5 Independent Controls incl. Reduced Motion) -->
        <h2 style="font-size:1.25rem;margin-bottom:12px;">Display &amp; Reading Preferences (Applies Across MotifBridge AI)</h2>
        <div class="a11y-toggle-grid-5">
          <div class="a11y-toggle-card" id="a11y-card-contrast">
            <div>
              <strong>High-Contrast Mode</strong>
              <p style="font-size:0.8rem;color:var(--text-secondary);margin:4px 0 0;">Obsidian ground, crisp white copy, gold borders.</p>
            </div>
            <button type="button" id="btn-a11y-contrast" class="btn btn-sm btn-outline" aria-pressed="false">Enable High Contrast</button>
          </div>
          <div class="a11y-toggle-card" id="a11y-card-grayscale">
            <div>
              <strong>Grayscale View</strong>
              <p style="font-size:0.8rem;color:var(--text-secondary);margin:4px 0 0;">Inspect luminance contrast cleanly.</p>
            </div>
            <button type="button" id="btn-a11y-grayscale" class="btn btn-sm btn-outline" aria-pressed="false">Enable Grayscale</button>
          </div>
          <div class="a11y-toggle-card" id="a11y-card-motion">
            <div>
              <strong>Reduced Motion</strong>
              <p style="font-size:0.8rem;color:var(--text-secondary);margin:4px 0 0;">Disables canvas animation and UI transitions.</p>
            </div>
            <button type="button" id="btn-a11y-motion" class="btn btn-sm btn-outline" aria-pressed="false">Reduce Motion</button>
          </div>
          <div class="a11y-toggle-card" id="a11y-card-simplified">
            <div>
              <strong>Simplified UI</strong>
              <p style="font-size:0.8rem;color:var(--text-secondary);margin:4px 0 0;">Removes shadows and increases line spacing.</p>
            </div>
            <button type="button" id="btn-a11y-simplified" class="btn btn-sm btn-outline" aria-pressed="false">Enable Simplified UI</button>
          </div>
          <div class="a11y-toggle-card">
            <div>
              <strong>Text Scale</strong>
              <p style="font-size:0.8rem;color:var(--text-secondary);margin:4px 0 0;">Scale interface typography cleanly.</p>
            </div>
            <div style="display:flex;gap:4px;">
              <button type="button" class="btn btn-sm btn-primary" data-text-scale="normal">100%</button>
              <button type="button" class="btn btn-sm btn-outline" data-text-scale="large">115%</button>
              <button type="button" class="btn btn-sm btn-outline" data-text-scale="xlarge">125%</button>
            </div>
          </div>
        </div>

        <!-- A & B: Art Descriptions + Web Speech Audio Experience -->
        <div class="grid-2" style="margin-bottom:28px;">
          <div class="studio-panel">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
              <h2 style="font-size:1.3rem;margin:0;">Audio Art Descriptions</h2>
              <span id="a11y-speech-status" class="badge badge-indigo">Ready</span>
            </div>

            <div class="control-group">
              <label for="a11y-source-select" class="field-label" style="display:block;margin-bottom:5px;">Choose Artwork or Generated Pattern</label>
              <select id="a11y-source-select" class="select"></select>
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;align-items:center;">
              <button type="button" id="btn-a11y-play" class="btn btn-primary btn-sm"><i data-lucide="play" style="width:14px;height:14px;"></i> Play</button>
              <button type="button" id="btn-a11y-pause" class="btn btn-outline btn-sm">Pause</button>
              <button type="button" id="btn-a11y-resume" class="btn btn-outline btn-sm">Resume</button>
              <button type="button" id="btn-a11y-stop" class="btn btn-outline btn-sm">Stop</button>
              <button type="button" id="btn-a11y-ai-describe" class="btn btn-gold btn-sm">Generate AI Description</button>
              <button type="button" id="btn-a11y-simplify-desc" class="btn btn-outline btn-sm" aria-pressed="false">Simplified Language</button>
            </div>

            <div class="grid-2" style="gap:10px;margin-bottom:10px;">
              <div>
                <label for="a11y-voice-select" class="field-label" style="display:block;margin-bottom:4px;">Voice</label>
                <select id="a11y-voice-select" class="select"><option value="">Browser Default Voice</option></select>
              </div>
              <div>
                <div class="control-group-header">
                  <label for="a11y-rate" class="field-label">Speech Rate</label>
                  <span id="a11y-rate-val" class="control-value">1.0×</span>
                </div>
                <input type="range" id="a11y-rate" class="range-slider" min="0.6" max="1.8" step="0.1" value="1.0">
              </div>
            </div>

            <div id="a11y-narration-text" class="narration-box" aria-live="polite"></div>

            <div id="a11y-structured-details" class="analysis-kv-grid"></div>

            <!-- Braille-Friendly Description Preview & .BRF Export -->
            <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--border-subtle);">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
                <strong class="field-label">Braille-Friendly Description (Grade-1 Unicode &amp; 40-Col .BRF)</strong>
                <button type="button" id="btn-a11y-dl-brf" class="btn btn-sm btn-outline">Download .BRF File</button>
              </div>
              <div id="a11y-braille-preview" class="braille-box" aria-label="Grade-1 Unicode Braille preview"></div>
            </div>
          </div>

          <!-- D. Tactile-Ready Raised-Relief SVG Generator -->
          <div class="studio-panel">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
              <h2 style="font-size:1.3rem;margin:0;">Tactile-Ready Relief Designer</h2>
              <span class="badge badge-gold">SVG + 3D Heightmap</span>
            </div>

            <div class="notice-banner warning" style="margin-bottom:14px;padding:12px 14px;font-size:0.82rem;">
              <div>
                <strong>Honest Scope Disclosure:</strong> Generates tactile-ready raised-relief SVG blueprints (with top-left orientation notch &amp; relief depth metadata) and grayscale heightmaps for swell-paper embossing or 3D-printer extrusion. It does not physically manufacture or print objects.
              </div>
            </div>

            <div id="tactile-preview-box" class="tactile-preview-box" aria-label="Tactile relief SVG preview"></div>

            <div class="grid-2" style="gap:12px;margin-top:14px;">
              <div class="control-group" style="margin-bottom:8px;">
                <div class="control-group-header"><label for="tac-depth" class="field-label">Relief Depth (Design)</label><span id="tac-depth-val" class="control-value">2.0 mm</span></div>
                <input type="range" id="tac-depth" class="range-slider" min="0.5" max="4.0" step="0.5" value="2.0">
              </div>
              <div class="control-group" style="margin-bottom:8px;">
                <div class="control-group-header"><label for="tac-thickness" class="field-label">Line Thickness</label><span id="tac-thickness-val" class="control-value">5.5 px</span></div>
                <input type="range" id="tac-thickness" class="range-slider" min="2" max="14" step="0.5" value="5.5">
              </div>
              <div class="control-group" style="margin-bottom:8px;">
                <div class="control-group-header"><label for="tac-separation" class="field-label">Shape Separation</label><span id="tac-separation-val" class="control-value">14%</span></div>
                <input type="range" id="tac-separation" class="range-slider" min="0" max="35" step="2" value="14">
              </div>
              <div class="control-group" style="margin-bottom:8px;">
                <label for="tac-simplify" class="field-label" style="display:block;margin-bottom:4px;">Simplification</label>
                <select id="tac-simplify" class="select">
                  <option value="1">Level 1 — Detailed Contours</option>
                  <option value="2" selected>Level 2 — Balanced Tactile</option>
                  <option value="3">Level 3 — Bold Contours Only</option>
                </select>
              </div>
            </div>

            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin:10px 0 14px;">
              <label style="display:flex;align-items:center;gap:6px;font-size:0.84rem;">
                <input type="checkbox" id="tac-high-contrast" checked> High-contrast tactile outlines
              </label>
              <div style="display:flex;gap:6px;">
                <button type="button" id="btn-tac-mode-emboss" class="btn btn-sm btn-primary">Embossed View</button>
                <button type="button" id="btn-tac-mode-height" class="btn btn-sm btn-outline">3D Heightmap</button>
              </div>
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" id="btn-tac-dl-svg" class="btn btn-accent btn-sm">Download Tactile SVG</button>
              <button type="button" id="btn-tac-dl-heightmap" class="btn btn-outline btn-sm">Heightmap PNG</button>
              <button type="button" id="btn-tac-dl-stl" class="btn btn-gold btn-sm" title="Export watertight 100x100mm 3D-printable Binary STL relief mesh">Export 3D .STL Mesh</button>
              <button type="button" id="btn-tac-save" class="btn btn-primary btn-sm">Save to Workspace</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================
         SECTION 8: MY CREATIVE WORKSPACE & USER PROFILE
         ================================================================ -->
    <section id="section-creations" class="app-section" aria-labelledby="creations-heading">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Personalized Creative Dashboard &amp; Project Management</span>
            <h1 id="creations-heading" class="section-title">My Creative Workspace</h1>
            <p class="section-subtitle">
              Manage pattern, remix, design-concept, and tactile projects, organize custom collections, track learning progress, review AI analysis history, and customize your public artist portfolio and privacy settings.
            </p>
          </div>
          <div id="creations-user-controls"></div>
        </div>

        <div id="creations-guest-banner" class="empty-state" style="display:none;">
          <i data-lucide="user-circle" style="width:42px;height:42px;margin:0 auto;color:var(--color-indigo);"></i>
          <h3>Sign In to Unlock Your Creative Workspace</h3>
          <p style="max-width:54ch;margin:8px auto 18px;">
            Visitors can freely explore every studio without registering. Sign in or create a free profile to organize projects into collections, track learning progress, upload artworks, and publish a creator portfolio.
          </p>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="btn-creations-signin">Sign In / Register</button>
            <button type="button" class="btn btn-gold" id="btn-creations-demo-login">One-Click Demo Curator Login</button>
          </div>
        </div>

        <div id="creations-authenticated-view" style="display:none;">
          <!-- Welcome Banner & Personal Stats -->
          <div id="workspace-welcome-slot"></div>
          <div id="workspace-stats-slot" class="stat-grid"></div>

          <div class="creation-tabs" role="tablist">
            <button type="button" class="tab-btn active" data-creation-tab="all">All Projects</button>
            <button type="button" class="tab-btn" data-creation-tab="pattern">Patterns</button>
            <button type="button" class="tab-btn" data-creation-tab="remix">Remixes</button>
            <button type="button" class="tab-btn" data-creation-tab="design_concept">Design Concepts</button>
            <button type="button" class="tab-btn" data-creation-tab="tactile">Tactile Reliefs</button>
            <button type="button" class="tab-btn" data-creation-tab="analyses">AI Analysis History</button>
            <button type="button" class="tab-btn" data-workspace-subtab="collections">Collections &amp; Favorites</button>
            <button type="button" class="tab-btn" data-workspace-subtab="uploads">My Uploads</button>
            <button type="button" class="tab-btn" data-workspace-subtab="activity">Learning &amp; Activity</button>
            <button type="button" class="tab-btn" data-workspace-subtab="profile">Profile &amp; Account Settings</button>
          </div>

          <!-- Project Management Bar (Filter by collection + New Project) -->
          <div id="workspace-projects-toolbar" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:16px;">
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <label for="ws-collection-filter" class="field-label">Collection:</label>
              <select id="ws-collection-filter" class="select" style="width:auto;min-width:190px;">
                <option value="">All Collections</option>
              </select>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" id="btn-ws-new-pattern" class="btn btn-sm btn-accent">+ New Pattern Project</button>
              <button type="button" id="btn-ws-new-collection" class="btn btn-sm btn-outline">+ New Collection</button>
              <button type="button" id="btn-ws-view-portfolio" class="btn btn-sm btn-outline">View My Public Portfolio</button>
            </div>
          </div>

          <div id="creations-grid" class="grid-3"></div>
          <div id="workspace-subview-panel" style="display:none;"></div>
        </div>
      </div>
    </section>

    <!-- ================================================================
         SECTION 9: ABOUT MOTIFBRIDGE
         ================================================================ -->
    <section id="section-about" class="app-section" aria-labelledby="about-heading">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">InnovArt 2027 • DevFuel Technologies Ltd.</span>
            <h1 id="about-heading" class="section-title">About MotifBridge AI</h1>
            <p class="section-subtitle">
              Bridging African Artistic Heritage with Artificial Intelligence — built with care, originality, cultural humility, and clean deployable engineering.
            </p>
          </div>
        </div>

        <div class="grid-2" style="margin-bottom:28px;">
          <div class="card">
            <h3>Product Philosophy</h3>
            <p>
              MotifBridge AI was conceived for <strong>InnovArt 2027: Art and Technology Hack Day</strong> by <strong>DevFuel Technologies Ltd.</strong> Rather than building another generic text-to-image prompt box, we designed an intelligent creative studio focused on the relationship between cultural artistic heritage, visual intelligence, algorithmic geometry, human expression, and universal accessibility.
            </p>
            <p style="margin-bottom:0;">
              AI in MotifBridge AI acts as a transparent analytical companion—helping students, fashion designers, educators, and independent African creators study composition and rhythm while leaving creative agency firmly in human hands.
            </p>
          </div>

          <div class="card">
            <h3>Cultural Ethics &amp; Accuracy Charter</h3>
            <ul class="bullet-list">
              <li><strong>No Fabricated Meanings:</strong> Patterns are never assigned invented proverbs or ceremonial claims from appearance alone.</li>
              <li><strong>Continent of Diversity:</strong> Yoruba Adire, Asante &amp; Ewe Kente, Bamana Bògòlanfini, Ndebele murals, Maasai/Zulu beadwork, and regional ceramic traditions are presented distinctly.</li>
              <li><strong>Verified Sources:</strong> Cultural Stories link directly to established museum archives and peer-reviewed monographs.</li>
              <li><strong>Original Procedural Assets:</strong> Bundled visual studies are explicitly attributed as newly generated geometric studies—never unlicensed scraped photographs.</li>
            </ul>
          </div>
        </div>

        <div class="card">
          <h3>Production-Ready cPanel Architecture</h3>
          <div class="grid-3" style="margin-top:14px;">
            <div>
              <strong style="color:var(--color-terracotta);">Frontend &amp; Creative Engines</strong>
              <p style="font-size:0.88rem;color:var(--text-secondary);margin-top:4px;">Pure HTML5, CSS3 Design Tokens, Vanilla ES6+ JavaScript, HTML5 Canvas API, Vector SVG generation, and Web Speech API—zero heavy Node runtime required.</p>
            </div>
            <div>
              <strong style="color:var(--color-terracotta);">Backend &amp; Security</strong>
              <p style="font-size:0.88rem;color:var(--text-secondary);margin-top:4px;">Core PHP 8.1+ REST JSON APIs, MySQL 8 / MariaDB with PDO prepared statements, CSRF tokens, password hashing, magic-byte upload validation, and AI rate limiting.</p>
            </div>
            <div>
              <strong style="color:var(--color-terracotta);">AI Integration</strong>
              <p style="font-size:0.88rem;color:var(--text-secondary);margin-top:4px;">Server-side Google Gemini Interactions API with strict JSON schema validation, graceful degradation when unconfigured, and zero API key exposure to clients.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

  </main>

  <!-- ==================== FOOTER ==================== -->
  <footer class="site-footer" role="contentinfo">
    <div class="container">
      <div class="footer-grid">
        <div>
          <strong style="font-family:var(--font-serif);font-size:1.3rem;color:#FAF7F0;">MotifBridge AI</strong>
          <p style="font-size:0.88rem;color:rgba(250,247,240,0.75);margin-top:10px;max-width:36ch;">
            Bridging African Artistic Heritage with Artificial Intelligence. Designed and engineered by DevFuel Technologies Ltd. for InnovArt 2027.
          </p>
        </div>
        <div>
          <h4>Creative Studios</h4>
          <ul class="footer-links">
            <li><button type="button" data-nav="interpreter">AI Art Interpreter</button></li>
            <li><button type="button" data-nav="studio">Generative Pattern Studio</button></li>
            <li><button type="button" data-nav="remix">Creative Remix Studio</button></li>
            <li><button type="button" data-nav="accessibility">Accessibility Studio</button></li>
          </ul>
        </div>
        <div>
          <h4>Heritage &amp; Library</h4>
          <ul class="footer-links">
            <li><button type="button" data-nav="explore">Explore African Art</button></li>
            <li><button type="button" data-nav="stories">Cultural Stories</button></li>
            <li><button type="button" data-nav="creations">My Creations</button></li>
            <li><button type="button" data-nav="about">Cultural Ethics Charter</button></li>
            <li><button type="button" data-open-takedown="" data-td-title="" data-i18n="btn_takedown">Copyright / Takedown Request</button></li>
            <li><button type="button" data-open-export="pattern" data-i18n="btn_export_center">Export &amp; Download Center</button></li>
          </ul>
        </div>
        <div>
          <h4>System Status</h4>
          <ul class="footer-links">
            <li>Database: <strong style="color:<?= $dbAvailable ? '#8A9A78' : '#F87171' ?>"><?= $dbAvailable ? 'Connected (MySQL)' : 'Check Setup' ?></strong></li>
            <li>Gemini AI: <strong style="color:<?= $geminiConfigured ? '#8A9A78' : '#C9A45C' ?>"><?= $geminiConfigured ? 'Live Configured' : 'Demo & Local Ready' ?></strong></li>
            <li>Engine: Deterministic Canvas + SVG</li>
            <li><a href="admin/" style="color:var(--color-gold);text-decoration:underline;">Protected Admin Portal →</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>&copy; 2026–2027 DevFuel Technologies Ltd. — MotifBridge AI.</span>
        <span>Where Heritage Inspires Tomorrow’s Creativity • InnovArt 2027</span>
      </div>
    </div>
  </footer>

  <!-- ==================== FLOATING AI ASSISTANT & JUDGE DEMO ==================== -->
  <div class="floating-action-cluster">
    <button type="button" id="btn-open-ai-assistant" class="btn btn-primary" style="box-shadow:var(--shadow-lg);" aria-label="Open Conversational AI Creative Assistant">
      <i data-lucide="sparkles" style="width:16px;height:16px;"></i> AI Assistant
    </button>
    <button type="button" id="demo-guide-launcher" class="btn btn-gold demo-guide-launcher" aria-label="Open Guided Judge Demo">
      <i data-lucide="compass" style="width:16px;height:16px;"></i> 6-Step Judge Demo
    </button>
  </div>

  <!-- Embedded Multi-Turn Conversational AI Creative Assistant Drawer -->
  <aside id="assistant-drawer" class="assistant-drawer" aria-label="MotifBridge AI Creative Assistant">
    <div class="assistant-head">
      <div>
        <h3>AI Creative Assistant</h3>
        <span style="font-size:0.72rem;color:rgba(250,247,240,0.78);">Multi-Turn Studio Copilot • Creative Briefs &amp; 1-Click Presets</span>
      </div>
      <div style="display:flex;gap:6px;">
        <button type="button" id="btn-assistant-clear" class="btn btn-sm" style="background:rgba(255,255,255,0.12);color:#FAF7F0;padding:4px 8px;">New Chat</button>
        <button type="button" id="btn-assistant-close" aria-label="Close AI Assistant" style="background:rgba(255,255,255,0.14);border:none;color:#FAF7F0;width:28px;height:28px;border-radius:6px;">&times;</button>
      </div>
    </div>
    <div id="assistant-messages" class="assistant-messages" aria-live="polite">
      <div class="assistant-msg bot">
        <strong>Welcome to your Creative Assistant!</strong><br>
        Describe a pattern idea, fashion collection, color goal, or studio question—I can draft a Creative Brief and load exact settings directly into Pattern Studio.
      </div>
    </div>
    <form id="form-assistant-chat" class="assistant-footer">
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button type="button" class="btn btn-sm btn-outline" style="font-size:0.72rem;padding:4px 8px;" data-assistant-quick="I want to create an elegant indigo and gold pattern for a fashion collection.">Indigo &amp; Gold Fashion Brief</button>
        <button type="button" class="btn btn-sm btn-outline" style="font-size:0.72rem;padding:4px 8px;" data-assistant-quick="Explain my current Pattern Studio artwork and suggest two complementary geometric variations.">Explain Current Pattern</button>
      </div>
      <div style="display:flex;gap:6px;">
        <label for="assistant-input" class="sr-only">Ask AI Creative Assistant</label>
        <input type="text" id="assistant-input" class="input" placeholder="Ask for pattern ideas, palettes, creative briefs…" required>
        <button type="submit" id="btn-assistant-send" class="btn btn-primary btn-sm">Send</button>
      </div>
      <label style="display:flex;align-items:center;gap:6px;font-size:0.75rem;color:var(--text-muted);">
        <input type="checkbox" id="assistant-attach-canvas"> Attach my current Pattern Studio canvas for visual feedback
      </label>
    </form>
  </aside>

  <aside id="demo-guide-drawer" class="demo-guide-drawer" aria-label="InnovArt 2027 Guided Demonstration">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
      <div>
        <span style="font-size:0.7rem;text-transform:uppercase;letter-spacing:0.1em;color:rgba(250,247,240,0.7);">InnovArt 2027 Guided Walkthrough</span>
        <h4 id="demo-guide-title">Step 1 — Introduction</h4>
        <span id="demo-guide-timing" style="font-size:0.75rem;color:#C9A45C;">1 / 6 • ~45 sec</span>
      </div>
      <button type="button" id="demo-guide-close" aria-label="Close demo guide" style="background:rgba(255,255,255,0.12);border:none;color:#FAF7F0;width:28px;height:28px;border-radius:6px;">&times;</button>
    </div>
    <div id="demo-step-dots" class="demo-step-dots"></div>
    <p id="demo-guide-script" class="demo-guide-script"></p>
    <div style="margin-bottom:12px;">
      <button type="button" id="demo-guide-action" class="btn btn-gold btn-sm" style="width:100%;">Run Step Action</button>
    </div>
    <div class="demo-guide-footer">
      <button type="button" id="demo-guide-prev" class="btn btn-sm btn-outline" style="background:transparent;color:#FAF7F0;border-color:rgba(250,247,240,0.35);">← Back</button>
      <button type="button" id="demo-guide-next" class="btn btn-sm btn-accent">Next Step →</button>
    </div>
  </aside>

  <!-- ==================== MODALS ==================== -->

  <!-- Auth Modal -->
  <div id="modal-auth" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
    <div class="modal-dialog modal-sm">
      <div class="modal-header">
        <div>
          <h2 id="auth-modal-title" style="margin-bottom:4px;">Sign In to MotifBridge AI</h2>
          <p style="font-size:0.86rem;color:var(--text-secondary);margin:0;">Save patterns, remixes, tactile blueprints, and AI analyses.</p>
        </div>
        <button type="button" class="modal-close" data-close-modal="modal-auth" aria-label="Close">&times;</button>
      </div>

      <div style="display:flex;gap:6px;margin-bottom:18px;">
        <button type="button" id="tab-auth-login" class="tab-btn active" style="flex:1;">Sign In</button>
        <button type="button" id="tab-auth-register" class="tab-btn" style="flex:1;">Register</button>
        <button type="button" id="tab-auth-reset" class="tab-btn" style="flex:1;">Reset Password</button>
      </div>

      <form id="form-login">
        <div class="control-group">
          <label for="login-email" class="field-label" style="display:block;margin-bottom:5px;">Email Address</label>
          <input type="email" id="login-email" class="input" required autocomplete="email" placeholder="you@example.com">
        </div>
        <div class="control-group">
          <label for="login-password" class="field-label" style="display:block;margin-bottom:5px;">Password</label>
          <input type="password" id="login-password" class="input" required autocomplete="current-password" placeholder="Enter your password">
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;">Sign In</button>
        <div style="margin-top:14px;padding:12px;border-radius:var(--radius-xs);background:var(--color-gold-tint);font-size:0.8rem;">
          <strong>InnovArt 2027 Judge Demo Account:</strong><br>
          <code>demo@motifbridge.ai</code> / <code>InnovArt2027!</code>
          <button type="button" id="btn-fill-demo-login" class="btn btn-sm btn-gold" style="margin-top:8px;width:100%;">Sign In as Demo Curator</button>
        </div>
      </form>

      <form id="form-forgot-reset" style="display:none;">
        <div class="control-group">
          <label for="reset-email" class="field-label" style="display:block;margin-bottom:5px;">Step 1 — Account Email</label>
          <div style="display:flex;gap:6px;">
            <input type="email" id="reset-email" class="input" autocomplete="email" placeholder="you@example.com">
            <button type="button" id="btn-request-reset-token" class="btn btn-sm btn-outline">Send Token</button>
          </div>
          <div id="reset-dev-token-box" style="display:none;margin-top:8px;padding:8px;border-radius:6px;background:var(--color-gold-tint);font-size:0.78rem;"></div>
        </div>
        <div class="control-group">
          <label for="reset-token" class="field-label" style="display:block;margin-bottom:5px;">Step 2 — Reset Token</label>
          <input type="text" id="reset-token" class="input" autocomplete="one-time-code" placeholder="Paste your 48-character reset token">
        </div>
        <div class="control-group">
          <label for="reset-new-pw" class="field-label" style="display:block;margin-bottom:5px;">New Password (min 8 chars)</label>
          <input type="password" id="reset-new-pw" class="input" minlength="8" autocomplete="new-password">
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;">Update Password</button>
      </form>

      <form id="form-register" style="display:none;">
        <div class="control-group">
          <label for="reg-name" class="field-label" style="display:block;margin-bottom:5px;">Full Name</label>
          <input type="text" id="reg-name" class="input" required autocomplete="name" placeholder="Adaeze Okonkwo">
        </div>
        <div class="control-group">
          <label for="reg-org" class="field-label" style="display:block;margin-bottom:5px;">Studio / Institution (Optional)</label>
          <input type="text" id="reg-org" class="input" autocomplete="organization" placeholder="Independent Artist / University">
        </div>
        <div class="control-group">
          <label for="reg-email" class="field-label" style="display:block;margin-bottom:5px;">Email Address</label>
          <input type="email" id="reg-email" class="input" required autocomplete="email" placeholder="you@example.com">
        </div>
        <div class="control-group">
          <label for="reg-password" class="field-label" style="display:block;margin-bottom:5px;">Password (min 8 chars)</label>
          <input type="password" id="reg-password" class="input" required minlength="8" autocomplete="new-password">
        </div>
        <button type="submit" class="btn btn-accent" style="width:100%;">Create Free Account</button>
      </form>
    </div>
  </div>

  <!-- Generic Detail Modal (Artwork Detail / Story Detail / Saved Analysis Report) -->
  <div id="modal-detail" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="detail-modal-title">
    <div class="modal-dialog">
      <div class="modal-header">
        <div>
          <span id="detail-modal-kicker" class="badge badge-indigo"></span>
          <h2 id="detail-modal-title" style="margin:8px 0 0;"></h2>
        </div>
        <button type="button" class="modal-close" data-close-modal="modal-detail" aria-label="Close">&times;</button>
      </div>
      <div id="detail-modal-body"></div>
    </div>
  </div>

  <!-- Cultural Story CMS Modal -->
  <div id="modal-story-cms" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="story-cms-title">
    <div class="modal-dialog">
      <div class="modal-header">
        <div>
          <span class="badge badge-sage">Cultural Content Management</span>
          <h2 id="story-cms-title" style="margin:6px 0 0;">Contribute Verified Cultural Story</h2>
        </div>
        <button type="button" class="modal-close" data-close-modal="modal-story-cms" aria-label="Close">&times;</button>
      </div>
      <form id="form-story-cms">
        <div class="grid-2" style="gap:12px;">
          <div class="control-group"><label for="cms-title" class="field-label">Title *</label><input type="text" id="cms-title" name="title" class="input" autocomplete="off" required></div>
          <div class="control-group"><label for="cms-discipline" class="field-label">Artistic Discipline *</label><input type="text" id="cms-discipline" name="discipline" class="input" required placeholder="Textiles & Dyeing"></div>
          <div class="control-group"><label for="cms-region" class="field-label">Region *</label><input type="text" id="cms-region" name="region" class="input" required placeholder="West Africa"></div>
          <div class="control-group"><label for="cms-community" class="field-label">Verified Community *</label><input type="text" id="cms-community" name="community" class="input" required></div>
          <div class="control-group"><label for="cms-medium" class="field-label">Medium</label><input type="text" id="cms-medium" name="medium" class="input" placeholder="Handwoven cotton & natural dye"></div>
          <div class="control-group"><label for="cms-technique" class="field-label">Technique</label><input type="text" id="cms-technique" name="technique" class="input" placeholder="Resist dyeing / strip weaving"></div>
        </div>
        <div class="control-group"><label for="cms-summary" class="field-label">Executive Summary *</label><textarea id="cms-summary" name="summary" class="textarea" required></textarea></div>
        <div class="control-group"><label for="cms-history" class="field-label">Historical Context *</label><textarea id="cms-history" name="historical_context" class="textarea" required></textarea></div>
        <div class="control-group"><label for="cms-materials" class="field-label">Materials &amp; Techniques</label><textarea id="cms-materials" name="materials_techniques" class="textarea"></textarea></div>
        <div class="control-group"><label for="cms-visual" class="field-label">Visual Characteristics</label><textarea id="cms-visual" name="visual_characteristics" class="textarea"></textarea></div>
        <div class="control-group"><label for="cms-contemporary" class="field-label">Contemporary Applications</label><textarea id="cms-contemporary" name="contemporary_applications" class="textarea"></textarea></div>
        <div class="control-divider"></div>
        <h4 style="margin-bottom:10px;">Required Verifiable Source / Reference</h4>
        <div class="grid-2" style="gap:12px;">
          <div class="control-group"><label for="cms-ref-title" class="field-label">Reference Title *</label><input type="text" id="cms-ref-title" name="reference_title" class="input" required></div>
          <div class="control-group"><label for="cms-ref-author" class="field-label">Author or Institution *</label><input type="text" id="cms-ref-author" name="reference_author" class="input" required></div>
          <div class="control-group"><label for="cms-ref-year" class="field-label">Year</label><input type="text" id="cms-ref-year" name="reference_year" class="input" placeholder="2024"></div>
          <div class="control-group"><label for="cms-ref-url" class="field-label">Reference URL (Optional)</label><input type="url" id="cms-ref-url" name="reference_url" class="input" placeholder="https://..."></div>
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;">Publish Verified Cultural Entry</button>
      </form>
    </div>
  </div>

  <!-- Save Creation Modal -->
  <div id="modal-save-creation" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="save-modal-title">
    <div class="modal-dialog modal-sm">
      <div class="modal-header">
        <h2 id="save-modal-title" style="margin:0;">Save to My Creations</h2>
        <button type="button" class="modal-close" data-close-modal="modal-save-creation" aria-label="Close">&times;</button>
      </div>
      <form id="form-save-creation">
        <div class="control-group">
          <label for="save-creation-title" class="field-label" style="display:block;margin-bottom:5px;">Creation Title *</label>
          <input type="text" id="save-creation-title" class="input" required placeholder="My Indigo Heritage Study">
        </div>
        <div class="control-group">
          <label for="save-creation-desc" class="field-label" style="display:block;margin-bottom:5px;">Notes (Optional)</label>
          <textarea id="save-creation-desc" class="textarea" placeholder="Design notes, intended textile or poster use…"></textarea>
        </div>
        <div class="control-group">
          <label for="save-creation-collection" class="field-label" style="display:block;margin-bottom:5px;">Organize Into Collection (Optional)</label>
          <select id="save-creation-collection" class="select"><option value="">No Collection</option></select>
        </div>
        <div class="control-group" style="display:flex;align-items:flex-start;gap:8px;">
          <input type="checkbox" id="save-creation-showcase" style="margin-top:4px;">
          <label for="save-creation-showcase" style="font-size:0.84rem;color:var(--text-secondary);">
            Display this creation with my attribution in the public <strong>Community Creative Showcase</strong> (with my explicit permission).
          </label>
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;">Save Project</button>
      </form>
    </div>
  </div>

  <!-- Community Artwork Upload Modal (With Zero-AI-Training Pledge) -->
  <div id="modal-upload-artwork" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="upload-art-title">
    <div class="modal-dialog">
      <div class="modal-header">
        <div>
          <span class="badge badge-sage">Creator Rights Protected</span>
          <h2 id="upload-art-title" style="margin:6px 0 0;">Upload Artwork to Community Gallery</h2>
        </div>
        <button type="button" class="modal-close" data-close-modal="modal-upload-artwork" aria-label="Close">&times;</button>
      </div>
      <div class="notice-banner indigo" style="margin-bottom:14px;font-size:0.82rem;">
        <div><strong>Creator Ownership &amp; Zero-AI-Training Guarantee:</strong> You retain full ownership and attribution over your uploaded artwork. MotifBridge AI <strong>never</strong> automatically trains AI models on community uploads, and you may switch visibility between Public and Private or delete your work at any time.</div>
      </div>
      <form id="form-upload-artwork">
        <div class="control-group">
          <label for="up-art-file" class="field-label">Artwork Image (JPG, PNG, WebP — max 8 MB) *</label>
          <input type="file" id="up-art-file" name="image" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" class="input" required>
        </div>
        <div class="grid-2" style="gap:10px;">
          <div class="control-group"><label for="up-art-title" class="field-label">Artwork Title *</label><input type="text" id="up-art-title" name="title" class="input" autocomplete="off" required></div>
          <div class="control-group">
            <label for="up-art-disc" class="field-label">Category *</label>
            <select id="up-art-disc" name="discipline" class="select">
              <option value="Textile Art">Textile Art</option>
              <option value="Traditional Weaving">Traditional Weaving</option>
              <option value="Pottery & Ceramics">Pottery &amp; Ceramics</option>
              <option value="Beadwork">Beadwork</option>
              <option value="Embroidery">Embroidery</option>
              <option value="Wood Carving">Wood Carving</option>
              <option value="Sculpture">Sculpture</option>
              <option value="Architecture & Ornamentation">Architecture &amp; Ornamentation</option>
              <option value="Contemporary African Art" selected>Contemporary African Art</option>
              <option value="Decorative Geometry">Decorative Geometry</option>
            </select>
          </div>
          <div class="control-group">
            <label for="up-art-region" class="field-label">Region</label>
            <select id="up-art-region" name="region" class="select">
              <option value="West Africa">West Africa</option>
              <option value="East Africa">East Africa</option>
              <option value="Southern Africa">Southern Africa</option>
              <option value="Central Africa">Central Africa</option>
              <option value="North Africa">North Africa</option>
              <option value="Pan-African Contemporary" selected>Pan-African Contemporary</option>
            </select>
          </div>
          <div class="control-group">
            <label for="up-art-vis" class="field-label">Visibility</label>
            <select id="up-art-vis" name="visibility" class="select">
              <option value="public">Public (Visible in Gallery &amp; Portfolio)</option>
              <option value="private">Private (Visible Only in My Workspace)</option>
            </select>
          </div>
        </div>
        <div class="control-group"><label for="up-art-medium" class="field-label">Medium / Tools</label><input type="text" id="up-art-medium" name="medium" class="input" placeholder="Hand-dyed cotton, acrylic on canvas, digital vector…"></div>
        <div class="grid-2" style="gap:10px;">
          <div class="control-group">
            <label for="up-art-otype" class="field-label">Ownership Classification *</label>
            <select id="up-art-otype" name="ownership_type" class="select">
              <option value="original_artist">Artist's Original Artwork</option>
              <option value="traditional_expression">Traditional Cultural Expression (Community Heritage)</option>
              <option value="ai_assisted">AI-Assisted Interpretation / Remix</option>
              <option value="newly_generated">Newly Generated Algorithmic Composition</option>
            </select>
          </div>
          <div class="control-group">
            <label for="up-art-license" class="field-label">License Selection *</label>
            <select id="up-art-license" name="license_type" class="select">
              <option value="All Rights Reserved by Creator">All Rights Reserved by Creator</option>
              <option value="CC BY 4.0 (Attribution)">CC BY 4.0 (Attribution)</option>
              <option value="CC BY-NC 4.0 (Attribution NonCommercial)">CC BY-NC 4.0 (NonCommercial)</option>
              <option value="CC BY-NC-ND 4.0 (Attribution NonCommercial NoDerivs)">CC BY-NC-ND 4.0 (No Derivatives)</option>
              <option value="Educational & Research Viewing Only">Educational &amp; Research Viewing Only</option>
              <option value="Traditional Cultural Expression (Community Heritage — No Exclusive Rights Claimed)">Traditional Cultural Expression (Community Heritage)</option>
            </select>
          </div>
        </div>
        <div class="control-group"><label for="up-art-desc" class="field-label">Description &amp; Context *</label><textarea id="up-art-desc" name="description" class="textarea" required minlength="10"></textarea></div>
        <div class="grid-2" style="gap:10px;">
          <div class="control-group"><label for="up-art-attr" class="field-label">Creator Attribution Line</label><input type="text" id="up-art-attr" name="attribution" class="input" placeholder="Optional custom credit (defaults to display name)"></div>
          <div class="control-group"><label for="up-art-source" class="field-label">Source / Provenance Information</label><input type="text" id="up-art-source" name="source_info" class="input" placeholder="Original studio work, archive reference, or remix source"></div>
        </div>
        <div class="control-group"><label for="up-art-decl" class="field-label">Ownership Declaration</label><input type="text" id="up-art-decl" name="ownership_declaration" class="input" placeholder="I confirm lawful authorship or permission to share this artwork"></div>
        <div style="display:grid;gap:6px;margin-bottom:12px;font-size:0.82rem;">
          <label style="display:flex;align-items:center;gap:8px;"><input type="checkbox" name="allow_download" value="1"> Allow community members to download this image</label>
          <label style="display:flex;align-items:center;gap:8px;"><input type="checkbox" name="allow_remix" value="1"> Allow respectful creative remixing with automatic attribution</label>
          <label style="display:flex;align-items:center;gap:8px;"><input type="checkbox" name="ai_generated_disclosure" value="1"> Disclose AI-assisted or algorithmically generated elements</label>
        </div>
        <p style="font-size:0.75rem;color:var(--text-muted);margin:0 0 12px;" data-i18n="own_legal_note">MotifBridge AI does not claim ownership over traditional cultural expressions and does not automatically grant legal rights over community heritage.</p>
        <button type="submit" class="btn btn-accent" style="width:100%;">Upload Artwork</button>
      </form>
    </div>
  </div>

  <!-- Report Inappropriate Content Modal -->
  <div id="modal-report-content" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="report-modal-title">
    <div class="modal-dialog modal-sm">
      <div class="modal-header">
        <h2 id="report-modal-title" style="margin:0;">Report Content for Moderation</h2>
        <button type="button" class="modal-close" data-close-modal="modal-report-content" aria-label="Close">&times;</button>
      </div>
      <form id="form-report-content">
        <input type="hidden" id="rep-artwork-id" name="artwork_id" value="">
        <input type="hidden" id="rep-comment-id" name="comment_id" value="">
        <div class="control-group">
          <label for="rep-reason" class="field-label">Reason *</label>
          <select id="rep-reason" name="reason" class="select">
            <option value="cultural_misrepresentation">Cultural Misrepresentation / False Provenance</option>
            <option value="copyright_attribution">Copyright or Missing Artist Attribution</option>
            <option value="inappropriate_content">Inappropriate or Offensive Content</option>
            <option value="spam">Spam or Promotional Abuse</option>
            <option value="other">Other Concern</option>
          </select>
        </div>
        <div class="control-group"><label for="rep-details" class="field-label">Details (Optional)</label><textarea id="rep-details" name="details" class="textarea" placeholder="Provide verifiable context for our moderation team…"></textarea></div>
        <button type="submit" class="btn btn-danger" style="width:100%;">Submit Moderation Report</button>
      </form>
    </div>
  </div>

  <!-- Genuine Community Feedback Modal -->
  <div id="modal-testimonial" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="testimonial-modal-title">
    <div class="modal-dialog modal-sm">
      <div class="modal-header">
        <h2 id="testimonial-modal-title" style="margin:0;">Share Genuine Feedback</h2>
        <button type="button" class="modal-close" data-close-modal="modal-testimonial" aria-label="Close">&times;</button>
      </div>
      <form id="form-testimonial">
        <div class="control-group"><label for="testi-name" class="field-label">Your Name *</label><input type="text" id="testi-name" name="author_name" class="input" autocomplete="name" required></div>
        <div class="control-group"><label for="testi-role" class="field-label">Role / Discipline *</label><input type="text" id="testi-role" name="author_role" class="input" required placeholder="Textile Designer / Educator / Student"></div>
        <div class="control-group"><label for="testi-quote" class="field-label">Your Reflection *</label><textarea id="testi-quote" name="quote" class="textarea" required minlength="15" placeholder="Share your authentic experience exploring MotifBridge AI…"></textarea></div>
        <button type="submit" class="btn btn-primary" style="width:100%;">Publish Reflection</button>
      </form>
    </div>
  </div>

  <!-- Unified Global Search & Discovery Modal (Section 21) -->
  <div id="modal-global-search" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="gsearch-title">
    <div class="modal-dialog">
      <div class="modal-header">
        <div>
          <span class="badge badge-indigo">Search &amp; Discovery Intelligence</span>
          <h2 id="gsearch-title" style="margin:6px 0 0;">Search Everything on MotifBridge AI</h2>
        </div>
        <button type="button" class="modal-close" data-close-modal="modal-global-search" aria-label="Close">&times;</button>
      </div>
      <form id="form-global-search" style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
        <label for="gsearch-input" class="sr-only">Search across MotifBridge AI</label>
        <input type="search" id="gsearch-input" class="input" style="flex:1;min-width:200px;" data-i18n-placeholder="search_placeholder" placeholder="Search artworks, Adire, Kente, artists, stories, lessons…">
        <label for="gsearch-region" class="sr-only">Filter region</label>
        <select id="gsearch-region" class="select" style="width:auto;">
          <option value="">All Regions</option>
          <option value="West Africa">West Africa</option>
          <option value="East Africa">East Africa</option>
          <option value="Southern Africa">Southern Africa</option>
          <option value="Central Africa">Central Africa</option>
          <option value="North Africa">North Africa</option>
        </select>
        <button type="submit" class="btn btn-primary btn-sm">Search</button>
      </form>
      <div id="gsearch-suggestions" style="display:none;gap:6px;flex-wrap:wrap;margin-bottom:10px;"></div>
      <div class="tab-bar" style="margin-bottom:10px;gap:4px;">
        <button type="button" class="tab-btn active" data-gsearch-scope="all">All</button>
        <button type="button" class="tab-btn" data-gsearch-scope="artworks">Artworks</button>
        <button type="button" class="tab-btn" data-gsearch-scope="traditions">Traditions</button>
        <button type="button" class="tab-btn" data-gsearch-scope="stories">Stories</button>
        <button type="button" class="tab-btn" data-gsearch-scope="artists">Artists</button>
        <button type="button" class="tab-btn" data-gsearch-scope="categories">Categories</button>
        <button type="button" class="tab-btn" data-gsearch-scope="projects">Projects</button>
        <button type="button" class="tab-btn" data-gsearch-scope="lessons">Lessons</button>
      </div>
      <div id="gsearch-meta-slot" style="margin-bottom:12px;"></div>
      <div id="gsearch-results" style="max-height:380px;overflow-y:auto;"></div>
    </div>
  </div>

  <!-- Persistent Notifications & Preferences Modal (Section 17) -->
  <div id="modal-notifications" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="notif-modal-title">
    <div class="modal-dialog">
      <div class="modal-header">
        <div>
          <h2 id="notif-modal-title" style="margin:0;" data-i18n="notif_title">Notifications</h2>
          <p style="font-size:0.8rem;color:var(--text-secondary);margin:4px 0 0;">Workspace confirmations, AI completions, community activity &amp; security alerts (never promotional).</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <button type="button" id="btn-notif-mark-all" class="btn btn-sm btn-outline" data-i18n="notif_mark_all">Mark All Read</button>
          <button type="button" class="modal-close" data-close-modal="modal-notifications" aria-label="Close">&times;</button>
        </div>
      </div>
      <div id="notifications-list-slot" style="max-height:280px;overflow-y:auto;display:grid;gap:8px;margin-bottom:16px;"></div>
      <div class="control-divider"></div>
      <form id="form-notif-prefs">
        <strong class="field-label" style="display:block;margin-bottom:8px;">Notification Preferences (Zero Promotional Spam)</strong>
        <div class="grid-2" style="gap:6px;font-size:0.82rem;margin-bottom:12px;">
          <label style="display:flex;align-items:center;gap:6px;"><input type="checkbox" name="welcome" checked> Welcome messages</label>
          <label style="display:flex;align-items:center;gap:6px;"><input type="checkbox" name="project_saved" checked> Project-saving confirmations</label>
          <label style="display:flex;align-items:center;gap:6px;"><input type="checkbox" name="processing" checked> Artwork upload &amp; processing</label>
          <label style="display:flex;align-items:center;gap:6px;"><input type="checkbox" name="ai_complete" checked> AI analysis completion</label>
          <label style="display:flex;align-items:center;gap:6px;"><input type="checkbox" name="community" checked> Community likes &amp; comments</label>
          <label style="display:flex;align-items:center;gap:6px;"><input type="checkbox" name="featured_collection" checked> New featured collections</label>
          <label style="display:flex;align-items:center;gap:6px;"><input type="checkbox" name="security" checked> Account security alerts</label>
        </div>
        <button type="submit" class="btn btn-sm btn-primary">Save Notification Preferences</button>
      </form>
    </div>
  </div>

  <!-- Unified Export & Download Center Modal (Section 20) -->
  <div id="modal-export-center" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="export-center-title">
    <div class="modal-dialog modal-sm">
      <div class="modal-header">
        <div>
          <span class="badge badge-gold">Export &amp; Download Center</span>
          <h2 id="export-center-title" style="margin:6px 0 0;">Export Creative Assets</h2>
        </div>
        <button type="button" class="modal-close" data-close-modal="modal-export-center" aria-label="Close">&times;</button>
      </div>
      <div class="grid-2" style="gap:10px;">
        <div class="control-group">
          <label for="exp-source" class="field-label">Studio Source</label>
          <select id="exp-source" class="select">
            <option value="pattern">Pattern Studio</option>
            <option value="remix">Creative Remix Studio</option>
            <option value="design">Design Concept Lab</option>
            <option value="analysis">Latest AI Analysis Report</option>
          </select>
        </div>
        <div class="control-group">
          <label for="exp-format" class="field-label">Format</label>
          <select id="exp-format" class="select">
            <option value="png">PNG (Lossless / Transparent)</option>
            <option value="svg">Vector SVG (Scalable)</option>
            <option value="webp">WebP (Compressed)</option>
            <option value="jpeg">JPEG (Print/Web)</option>
            <option value="json">JSON Pattern Configuration</option>
            <option value="pdf_report">Printable PDF Analysis Report</option>
          </select>
        </div>
      </div>
      <div id="exp-dims-row" class="grid-2" style="gap:10px;">
        <div class="control-group">
          <label for="exp-dimension" class="field-label">Image Dimensions</label>
          <select id="exp-dimension" class="select">
            <option value="800x800">800 × 800 (Web)</option>
            <option value="1600x1600" selected>1600 × 1600 (High-Res)</option>
            <option value="2400x2400">2400 × 2400 (300 DPI Print)</option>
            <option value="2480x3508">2480 × 3508 (A4 Poster)</option>
            <option value="1920x1080">1920 × 1080 (HD Widescreen)</option>
          </select>
        </div>
        <div class="control-group">
          <label for="exp-filename" class="field-label">Custom File Name</label>
          <input type="text" id="exp-filename" class="input" value="motifbridge-artwork">
        </div>
      </div>
      <div id="exp-bg-row" class="grid-2" style="gap:10px;">
        <div class="control-group">
          <label for="exp-bg-mode" class="field-label">Background Selection</label>
          <select id="exp-bg-mode" class="select">
            <option value="original">Original Palette Background</option>
            <option value="transparent">Transparent Background (PNG/SVG)</option>
            <option value="solid">Custom Solid Background Color</option>
          </select>
        </div>
        <div id="exp-bg-color-wrap" class="control-group" style="display:none;">
          <label for="exp-bg-color" class="field-label">Background Color</label>
          <input type="color" id="exp-bg-color" class="input" value="#FAF7F0" style="height:40px;padding:4px;">
        </div>
      </div>
      <div id="exp-quality-row" class="control-group" style="display:none;">
        <div class="control-label-row"><label for="exp-quality" class="field-label">Image Quality</label><span id="exp-quality-val" class="control-value">92%</span></div>
        <input type="range" id="exp-quality" class="range-slider" min="50" max="100" value="92">
      </div>
      <div style="display:grid;gap:6px;margin-bottom:14px;font-size:0.82rem;">
        <label style="display:flex;align-items:center;gap:8px;"><input type="checkbox" id="exp-include-attr" checked> Include Creator Attribution metadata / footer</label>
        <label style="display:flex;align-items:center;gap:8px;"><input type="checkbox" id="exp-include-disc" checked> Include AI-Assisted / Generated Composition disclosure</label>
      </div>
      <button type="button" id="btn-run-export-center" class="btn btn-primary" style="width:100%;">Export Selected Asset</button>
      <div class="control-divider"></div>
      <div class="control-group" style="margin-bottom:0;">
        <label for="exp-import-json" class="field-label">Or Import Saved JSON Pattern Configuration</label>
        <input type="file" id="exp-import-json" accept=".json,application/json" class="input">
      </div>
    </div>
  </div>

  <!-- Copyright & Rights-Holder Takedown Request Modal (Section 15) -->
  <div id="modal-takedown" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="td-modal-title">
    <div class="modal-dialog modal-sm">
      <div class="modal-header">
        <div>
          <span class="badge badge-danger">Rights Protection &amp; Takedown</span>
          <h2 id="td-modal-title" style="margin:6px 0 0;">Copyright / Takedown Request</h2>
        </div>
        <button type="button" class="modal-close" data-close-modal="modal-takedown" aria-label="Close">&times;</button>
      </div>
      <form id="form-takedown-request">
        <input type="hidden" id="td-artwork-id" name="artwork_id" value="">
        <div class="control-group"><label for="td-target-ref" class="field-label">Target Artwork / URL Reference *</label><input type="text" id="td-target-ref" name="target_reference" class="input" required placeholder="Artwork title, ID, or URL"></div>
        <div class="grid-2" style="gap:10px;">
          <div class="control-group"><label for="td-claimant-name" class="field-label">Claimant Full Name *</label><input type="text" id="td-claimant-name" name="claimant_name" class="input" autocomplete="name" required></div>
          <div class="control-group"><label for="td-claimant-email" class="field-label">Contact Email *</label><input type="email" id="td-claimant-email" name="claimant_email" class="input" autocomplete="email" required></div>
        </div>
        <div class="grid-2" style="gap:10px;">
          <div class="control-group">
            <label for="td-role" class="field-label">Claimant Role</label>
            <select id="td-role" name="claimant_role" class="select">
              <option value="original_creator">Original Creator</option>
              <option value="rights_holder">Copyright / Rights Holder</option>
              <option value="community_representative">Cultural Community Representative</option>
              <option value="authorized_agent">Authorized Legal Agent</option>
            </select>
          </div>
          <div class="control-group">
            <label for="td-basis" class="field-label">Grounds for Request</label>
            <select id="td-basis" name="rights_basis" class="select">
              <option value="copyright_infringement">Copyright Infringement</option>
              <option value="unattributed_remix">Missing Remix Attribution</option>
              <option value="cultural_misappropriation">Cultural Misrepresentation / Misappropriation</option>
              <option value="unauthorized_upload">Unauthorized Upload</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>
        <div class="control-group"><label for="td-evidence" class="field-label">Supporting Details &amp; Proof of Rights *</label><textarea id="td-evidence" name="evidence_details" class="textarea" required minlength="20" placeholder="Describe ownership, original publication date, or community provenance concern…"></textarea></div>
        <label style="display:flex;align-items:flex-start;gap:8px;font-size:0.8rem;margin-bottom:12px;">
          <input type="checkbox" name="good_faith_confirmed" value="1" required style="margin-top:3px;">
          I declare in good faith that the information in this takedown request is accurate and that I am authorized to act regarding these rights.
        </label>
        <button type="submit" class="btn btn-danger" style="width:100%;">Submit Takedown Request</button>
      </form>
    </div>
  </div>

  <!-- Bootstrap State (No Secrets) -->
  <script>
    window.__MB_BOOTSTRAP__ = <?= json_encode($bootstrapPayload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?>;
  </script>

  <!-- Lucide Icons (Graceful CDN with fallback) -->
  <script src="https://unpkg.com/lucide@latest/dist/umd/lucide.min.js" defer></script>

  <!-- MotifBridge AI Core JavaScript Modules -->
  <script src="assets/js/i18n.js"></script>
  <script src="assets/js/api.js"></script>
  <script src="assets/js/pattern-engine.js"></script>
  <script src="assets/js/tactile-engine.js"></script>
  <script src="assets/js/accessibility-plus.js"></script>
  <script src="assets/js/remix-engine.js"></script>
  <script src="assets/js/structure-analyzer.js"></script>
  <script src="assets/js/intelligence-engine.js"></script>
  <script src="assets/js/design-transform-engine.js"></script>
  <script src="assets/js/export-center.js"></script>
  <script src="assets/js/africa-map.js"></script>
  <script src="assets/js/audio-narrator.js"></script>
  <script src="assets/js/demo-guide.js"></script>
  <script src="assets/js/app.js"></script>
  <script src="assets/js/extensions.js"></script>
  <script src="assets/js/phase3-app.js"></script>
  <script src="assets/js/phase4-app.js"></script>
</body>
</html>
