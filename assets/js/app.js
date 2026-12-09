/**
 * MotifBridge AI — Main Application Controller
 * Connects all 9 sections, studios, REST PHP APIs, Auth, Accessibility, and Guided Judge Demo.
 */

(() => {
  const API = window.MotifAPI;
  const PatternEngine = window.MotifPatternEngine;
  const RemixEngine = window.MotifRemixEngine;
  const TactileEngine = window.MotifTactileEngine;
  const AudioNarrator = window.MotifAudioNarrator;

  const BOOT = window.__MB_BOOTSTRAP__ || {};

  const STATE = {
    currentSection: 'home',
    user: BOOT.user || null,
    geminiConfigured: Boolean(BOOT.geminiConfigured),
    geminiModel: BOOT.geminiModel || 'gemini-4-hydrogen',
    artworks: [],
    stories: [],
    presets: [],

    // Hero interactive preview
    heroIndex: 0,
    heroPresets: [
      { title: 'Abeokuta Indigo Lattice', config: { patternType: 'grid_based', palette: 'indigo_cream', complexity: 'complex', symmetry: 'four_way', density: 6, shapeSize: 75, rotation: 0, repetition: 2, spacing: 8, seed: 'ADIRE-2027-INDIGO' } },
      { title: 'Savannah Woven Rhythm', config: { patternType: 'repeating', palette: 'terracotta_gold', complexity: 'medium', symmetry: 'horizontal', density: 7, shapeSize: 72, rotation: 0, repetition: 2, spacing: 6, seed: 'WEAVE-2027-GOLD' } },
      { title: 'Sunburst Beadwork Mandala', config: { patternType: 'radial', palette: 'vibrant_african', complexity: 'complex', symmetry: 'radial', density: 8, shapeSize: 70, rotation: 15, repetition: 1, spacing: 6, seed: 'BEAD-2027-RADIAL' } },
      { title: 'Contemporary Clay & Indigo', config: { patternType: 'contemporary_textile', palette: 'earth_tones', complexity: 'medium', symmetry: 'four_way', density: 5, shapeSize: 80, rotation: 0, repetition: 2, spacing: 10, seed: 'MOD-2027-BRIDGE' } },
    ],

    // Interpreter state
    interpreter: {
      sourceType: null, // 'upload' | 'sample'
      file: null,
      sampleKey: null,
      artworkId: null,
      title: '',
      previewUrl: '',
      lastResponse: null,
      localMetrics: null,
    },

    // Pattern Studio state
    pattern: Object.assign({}, PatternEngine.DEFAULT_CONFIG),
    patternHistory: [],
    patternHistoryIdx: -1,
    patternZoom: 1,

    // Remix Studio state
    remix: Object.assign({}, RemixEngine.DEFAULT_STATE),
    remixHistory: [],
    remixHistoryIdx: -1,
    remixSourceDrawable: null,
    remixSourceTitle: 'Indigo Compartment Lattice Study',
    remixSourceArtworkId: 1,
    remixViewMode: 'split', // 'split' | 'side'

    // Accessibility & Tactile state
    a11y: {
      contrast: 'standard',
      grayscale: false,
      simplified: false,
      textSize: 'normal',
      currentDescription: null,
      tactile: Object.assign({}, TactileEngine.DEFAULT_OPTIONS),
      tactilePatternConfig: null, // falls back to STATE.pattern
    },

    // Creations state
    creationsTab: 'all',
    savedCreations: [],
    savedAnalyses: [],
    pendingSaveAction: null,
  };

  /* ========================================================================
     UTILITIES
     ======================================================================== */
  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function downloadFile(content, filename, mime = 'text/plain;charset=utf-8') {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadCanvasPng(canvas, filename) {
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = filename;
    a.click();
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('open');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
  }

  function formatLabel(str) {
    return String(str || '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }

  /* ========================================================================
     NAVIGATION & ROUTING
     ======================================================================== */
  const VALID_SECTIONS = ['home', 'explore', 'interpreter', 'studio', 'remix', 'design', 'stories', 'coach', 'accessibility', 'creations', 'about'];

  function navigate(section, pushHash = true) {
    if (!VALID_SECTIONS.includes(section)) section = 'home';
    STATE.currentSection = section;

    document.querySelectorAll('.app-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `section-${section}`);
    });
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      if (btn.classList.contains('nav-link')) {
        btn.classList.toggle('active', btn.getAttribute('data-nav') === section);
      }
    });

    // Close mobile drawer if open
    const drawer = document.getElementById('mobile-nav-drawer');
    const menuBtn = document.getElementById('btn-mobile-menu');
    if (drawer) drawer.classList.remove('open');
    document.body.classList.remove('mobile-drawer-open');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');

    if (pushHash && window.location.hash !== `#${section}`) {
      history.replaceState(null, '', `#${section}`);
    }

    // Section-specific refresh hooks
    if (section === 'studio') renderPatternStudio(false);
    if (section === 'remix') {
      ensureRemixSourceLoaded();
      renderRemixStudio(false);
    }
    if (section === 'accessibility') {
      renderTactilePreview();
      if (!STATE.a11y.currentDescription) loadAccessibilitySource('current_pattern');
    }
    if (section === 'creations') {
      loadMyCreations();
      if (window.MotifPhase3) window.MotifPhase3.refreshWorkspace();
    }
    if (section === 'design' && window.MotifPhase3) window.MotifPhase3.onOpenDesign();
    if (section === 'interpreter' && window.MotifPhase3) window.MotifPhase3.populateIntelligenceSelects();
    if (section === 'coach' && window.MotifExtensions) window.MotifExtensions.onOpenCoach();
    if (section === 'stories' && window.MotifExtensions) window.MotifExtensions.refreshHeritageMap();

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function initNavigation() {
    document.addEventListener('click', (e) => {
      const navTrigger = e.target.closest('[data-nav]');
      if (navTrigger) {
        e.preventDefault();
        navigate(navTrigger.getAttribute('data-nav'));
      }
      const closeBtn = e.target.closest('[data-close-modal]');
      if (closeBtn) {
        closeModal(closeBtn.getAttribute('data-close-modal'));
      }
      const storyFilterCard = e.target.closest('[data-open-story-filter]');
      if (storyFilterCard) {
        const reg = storyFilterCard.getAttribute('data-open-story-filter');
        navigate('stories');
        const sel = document.getElementById('story-region');
        if (sel) {
          sel.value = reg;
          fetchStories();
        }
      }
    });

    // Close modal on backdrop click or Escape
    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.classList.remove('open');
      });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop.open').forEach((m) => m.classList.remove('open'));
      }
    });

    // Mobile drawer toggle
    const menuBtn = document.getElementById('btn-mobile-menu');
    const drawer = document.getElementById('mobile-nav-drawer');
    menuBtn?.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('open');
      document.body.classList.toggle('mobile-drawer-open', isOpen);
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    });
    document.getElementById('btn-mobile-demo')?.addEventListener('click', () => {
      drawer?.classList.remove('open');
      document.body.classList.remove('mobile-drawer-open');
      document.getElementById('demo-guide-launcher')?.click();
    });
    document.getElementById('btn-home-start-demo')?.addEventListener('click', () => {
      document.getElementById('demo-guide-launcher')?.click();
    });

    window.addEventListener('hashchange', () => {
      const target = window.location.hash.replace('#', '');
      if (VALID_SECTIONS.includes(target) && target !== STATE.currentSection) {
        navigate(target, false);
      }
    });
  }

  /* ========================================================================
     SECTION 1: HERO INTERACTIVE PROCEDURAL CANVAS
     ======================================================================== */
  function renderHeroCanvas() {
    const preset = STATE.heroPresets[STATE.heroIndex % STATE.heroPresets.length];
    const canvas = document.getElementById('hero-pattern-canvas');
    if (canvas) {
      PatternEngine.renderToCanvas(canvas, preset.config, 560);
    }
    const nameEl = document.getElementById('hero-pattern-name');
    const seedEl = document.getElementById('hero-seed-label');
    if (nameEl) nameEl.textContent = preset.title;
    if (seedEl) seedEl.textContent = `SEED: ${preset.config.seed}`;
  }

  function cycleHeroPattern() {
    STATE.heroIndex = (STATE.heroIndex + 1) % STATE.heroPresets.length;
    renderHeroCanvas();
  }

  function initHero() {
    renderHeroCanvas();
    document.getElementById('btn-hero-cycle')?.addEventListener('click', cycleHeroPattern);
    document.getElementById('btn-hero-open-studio')?.addEventListener('click', () => {
      const preset = STATE.heroPresets[STATE.heroIndex % STATE.heroPresets.length];
      applyPatternPreset(preset.config);
      navigate('studio');
    });
  }

  /* ========================================================================
     SECTION 2: EXPLORE AFRICAN ART (DB-BACKED GALLERY)
     ======================================================================== */
  async function fetchArtworks(isInitial = false) {
    const params = new URLSearchParams();
    const fields = {
      q: 'explore-search',
      region: 'explore-region',
      discipline: 'explore-discipline',
      pattern_type: 'explore-pattern',
      color_palette: 'explore-palette',
      medium: 'explore-medium',
    };
    if (!isInitial) {
      for (const [k, elId] of Object.entries(fields)) {
        const val = document.getElementById(elId)?.value?.trim();
        if (val) params.set(k, val);
      }
    }

    try {
      const data = await API.request(`api/artworks.php?${params.toString()}`);
      if (isInitial) {
        STATE.artworks = data.artworks || [];
        populateExploreFacets(data.facets || {});
        renderHomeFeaturedArtworks(STATE.artworks.filter((a) => a.is_featured).slice(0, 4));
        renderInterpreterSamples(STATE.artworks.filter((a) => a.is_demo_sample));
        populateRemixAndA11yArtworkSelects(STATE.artworks);
      }
      renderExploreGrid(data.artworks || []);
    } catch (err) {
      document.getElementById('explore-gallery-grid').innerHTML =
        `<div class="empty-state" style="grid-column:1/-1;"><p>${API.escapeHtml(err.message)}</p></div>`;
    }
  }

  function populateSelect(id, options, defaultLabel) {
    const el = document.getElementById(id);
    if (!el) return;
    const prev = el.value;
    el.innerHTML = `<option value="">${defaultLabel}</option>` +
      options.map((opt) => `<option value="${API.escapeHtml(opt)}">${API.escapeHtml(formatLabel(opt))}</option>`).join('');
    if (prev) el.value = prev;
  }

  function populateExploreFacets(facets) {
    populateSelect('explore-region', facets.regions || [], 'All Regions');
    populateSelect('explore-discipline', facets.disciplines || [], 'All Disciplines');
    populateSelect('explore-pattern', facets.pattern_types || [], 'All Pattern Types');
    populateSelect('explore-palette', facets.color_palettes || [], 'All Palettes');
    populateSelect('explore-medium', facets.mediums || [], 'All Mediums');
  }

  function artworkCardHtml(art, compact = false) {
    const isFav = Boolean(art.is_favorited);
    return `
      <article class="artwork-card">
        <div class="artwork-thumb">
          <img src="${API.escapeHtml(art.image_path)}" alt="${API.escapeHtml(art.title)}" loading="lazy">
          ${art.is_demo_sample ? '<span class="demo-ribbon">Demo Ready</span>' : ''}
          <button type="button" class="fav-btn ${isFav ? 'active' : ''}" data-fav-artwork="${art.id}" aria-label="${isFav ? 'Remove from favorites' : 'Save to favorites'}" title="Save to Favorites">
            ${isFav ? '♥' : '♡'}
          </button>
        </div>
        <div class="artwork-body">
          <div class="artwork-meta-row">
            <span class="badge badge-indigo">${API.escapeHtml(art.region)}</span>
            <span class="badge badge-gold">${API.escapeHtml(art.discipline)}</span>
          </div>
          <h3>${API.escapeHtml(art.title)}</h3>
          <p>${API.escapeHtml(compact ? (art.subtitle || art.description.slice(0, 95) + '…') : art.description.slice(0, 145) + '…')}</p>
          <div class="artwork-attribution">
            <strong>Medium:</strong> ${API.escapeHtml(art.medium)}<br>
            ${art.artist_id && art.artist_name ? `<button type="button" class="btn-ghost" data-artist-profile="${art.artist_id}" style="padding:0;border:none;text-decoration:underline;font-size:0.75rem;color:var(--color-terracotta);">${API.escapeHtml(art.artist_name)}</button><br>` : ''}
            <span>${API.escapeHtml(art.attribution)}</span>
          </div>
          <div class="artwork-actions">
            <button type="button" class="btn btn-sm btn-outline" data-art-detail="${art.id}">Inspect</button>
            <button type="button" class="btn btn-sm btn-outline like-pill ${art.is_liked ? 'active' : ''}" data-like-artwork="${art.id}" title="Like artwork">👍 <span>${art.likes_count || 0}</span></button>
            ${art.demo_key ? `<button type="button" class="btn btn-sm btn-primary" data-art-analyze="${API.escapeHtml(art.demo_key)}">Analyze</button>` : ''}
            <button type="button" class="btn btn-sm btn-accent" data-art-remix="${art.id}">Remix</button>
          </div>
        </div>
      </article>
    `;
  }

  function renderHomeFeaturedArtworks(list) {
    const grid = document.getElementById('home-featured-grid');
    if (!grid) return;
    if (!list.length) {
      grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1;">No featured artworks found.</div>';
      return;
    }
    grid.innerHTML = list.map((a) => artworkCardHtml(a, true)).join('');
  }

  function renderExploreGrid(list) {
    const grid = document.getElementById('explore-gallery-grid');
    const badge = document.getElementById('explore-count-badge');
    if (badge) badge.textContent = `${list.length} Curated ${list.length === 1 ? 'Study' : 'Studies'}`;
    if (!grid) return;

    if (!list.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>No artworks match these filters</h3><p>Try clearing one or more filters to explore the full collection.</p></div>`;
      return;
    }
    grid.innerHTML = list.map((a) => artworkCardHtml(a, false)).join('');
  }

  async function openArtworkDetailModal(id) {
    let art = STATE.artworks.find((a) => a.id === Number(id));
    let related = [];
    try {
      const detail = await API.request(`api/artworks.php?id=${Number(id)}`);
      if (detail.artwork) art = detail.artwork;
      related = detail.related_artworks || [];
    } catch { /* fallback to cached artwork */ }
    if (!art) return;

    const relHtml = related.length ? `
      <div style="margin-top:8px;padding-top:12px;border-top:1px solid var(--border-subtle);">
        <strong class="field-label" style="display:block;margin-bottom:8px;">Related Artwork Recommendations</strong>
        <div class="grid-3" style="gap:10px;">
          ${related.map((r) => `
            <button type="button" class="sample-thumb-btn" data-art-detail="${r.id}">
              <img src="${API.escapeHtml(r.image_path)}" alt="${API.escapeHtml(r.title)}">
              <span>${API.escapeHtml(r.title)}</span>
            </button>
          `).join('')}
        </div>
      </div>
    ` : '';

    document.getElementById('detail-modal-kicker').textContent = `${art.region} • ${art.discipline}${art.country ? ' • ' + art.country : ''}`;
    document.getElementById('detail-modal-title').textContent = art.title;
    document.getElementById('detail-modal-body').innerHTML = `
      <div style="display:grid;gap:16px;">
        <img src="${API.escapeHtml(art.image_path)}" alt="${API.escapeHtml(art.title)}" style="width:100%;max-height:340px;object-fit:contain;background:#0F1A3D;border-radius:var(--radius-sm);">
        <p style="margin:0;">${API.escapeHtml(art.description)}</p>
        <div class="analysis-kv-grid">
          <div class="analysis-kv"><strong>Visual Summary</strong><p>${API.escapeHtml(art.visual_summary || art.subtitle || '')}</p></div>
          <div class="analysis-kv"><strong>Tradition Reference</strong><p>${API.escapeHtml(art.community || art.region)}</p></div>
          <div class="analysis-kv"><strong>Medium &amp; Pattern</strong><p>${API.escapeHtml(art.medium)} (${API.escapeHtml(formatLabel(art.pattern_type))})</p></div>
          <div class="analysis-kv"><strong>Attribution &amp; Source</strong><p>${API.escapeHtml(art.attribution)} ${art.source_info ? '— ' + API.escapeHtml(art.source_info) : ''}</p></div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:4px;">
          <button type="button" class="btn btn-sm btn-outline like-pill ${art.is_liked ? 'active' : ''}" data-like-artwork="${art.id}">👍 Like (<span>${art.likes_count || 0}</span>)</button>
          <button type="button" class="btn btn-sm btn-outline" data-fav-artwork="${art.id}">${art.is_favorited ? '♥ Favorited' : '♡ Favorite'}</button>
          <button type="button" class="btn btn-sm btn-outline" data-share-artwork="${art.id}" data-share-title="${API.escapeHtml(art.title)}">Share</button>
          <button type="button" class="btn btn-sm btn-ghost" data-report-artwork="${art.id}">Report</button>
          ${art.artist_id ? `<button type="button" class="btn btn-sm btn-outline" data-artist-profile="${art.artist_id}">Studio Profile</button>` : ''}
          ${art.is_community_upload && art.uploader_user_id ? `<button type="button" class="btn btn-sm btn-outline" data-creator-portfolio="${art.uploader_user_id}">Creator Portfolio</button>` : ''}
          ${art.demo_key ? `<button type="button" class="btn btn-sm btn-primary" data-modal-analyze="${API.escapeHtml(art.demo_key)}">AI Interpreter</button>` : ''}
          <button type="button" class="btn btn-sm btn-accent" data-modal-remix="${art.id}">Remix Studio</button>
          <button type="button" class="btn btn-sm btn-outline" data-modal-a11y="${art.id}">Accessibility</button>
        </div>
        ${art.is_community_upload ? '<p style="font-size:0.78rem;color:var(--color-sage-dark);margin:0;"><strong>Creator Rights Protected:</strong> Community upload — never used for AI model training.</p>' : ''}
        <div id="modal-artwork-ownership"></div>
        <div id="modal-artwork-comments" data-comments-artwork="${art.id}" style="padding-top:12px;border-top:1px solid var(--border-subtle);"></div>
        ${relHtml}
      </div>
    `;
    openModal('modal-detail');
    if (window.MotifPhase4) window.MotifPhase4.renderOwnershipBox(art);
    if (window.MotifPhase3) window.MotifPhase3.loadArtworkComments(art.id);
  }

  function initExplore() {
    ['explore-region', 'explore-discipline', 'explore-pattern', 'explore-palette', 'explore-medium'].forEach((id) => {
      document.getElementById(id)?.addEventListener('change', () => fetchArtworks(false));
    });
    let searchTimer = null;
    document.getElementById('explore-search')?.addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => fetchArtworks(false), 260);
    });
    document.getElementById('btn-explore-reset')?.addEventListener('click', () => {
      ['explore-search', 'explore-region', 'explore-discipline', 'explore-pattern', 'explore-palette', 'explore-medium'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      fetchArtworks(false);
    });

    // Delegate card & modal button actions
    document.addEventListener('click', (e) => {
      const detailBtn = e.target.closest('[data-art-detail]');
      if (detailBtn) openArtworkDetailModal(detailBtn.getAttribute('data-art-detail'));

      const analyzeBtn = e.target.closest('[data-art-analyze], [data-modal-analyze]');
      if (analyzeBtn) {
        const dk = analyzeBtn.getAttribute('data-art-analyze') || analyzeBtn.getAttribute('data-modal-analyze');
        closeModal('modal-detail');
        navigate('interpreter');
        selectInterpreterSample(dk, true);
      }

      const remixBtn = e.target.closest('[data-art-remix], [data-modal-remix]');
      if (remixBtn) {
        const id = Number(remixBtn.getAttribute('data-art-remix') || remixBtn.getAttribute('data-modal-remix'));
        closeModal('modal-detail');
        navigate('remix');
        loadRemixSourceByArtworkId(id);
      }

      const a11yBtn = e.target.closest('[data-modal-a11y]');
      if (a11yBtn) {
        const id = a11yBtn.getAttribute('data-modal-a11y');
        closeModal('modal-detail');
        navigate('accessibility');
        loadAccessibilitySource(`artwork_${id}`);
      }
    });
  }

  /* ========================================================================
     SECTION 3: AI ART INTERPRETER
     ======================================================================== */
  function renderInterpreterStatusPill() {
    const el = document.getElementById('interpreter-ai-status-pill');
    if (!el) return;
    if (STATE.geminiConfigured) {
      el.innerHTML = `<span class="badge badge-sage">Gemini Live Ready (${API.escapeHtml(STATE.geminiModel)})</span>`;
    } else {
      el.innerHTML = `<span class="badge badge-gold">Demo Mode &amp; Local Metrics Active (Add GEMINI_API_KEY for Live AI)</span>`;
    }
    const demoToggle = document.getElementById('interpreter-demo-toggle');
    if (demoToggle) demoToggle.checked = !STATE.geminiConfigured;
  }

  function renderInterpreterSamples(samples) {
    const grid = document.getElementById('interpreter-sample-grid');
    if (!grid) return;
    grid.innerHTML = samples.map((art) => `
      <button type="button" class="sample-thumb-btn" data-sample-key="${API.escapeHtml(art.demo_key)}">
        <img src="${API.escapeHtml(art.image_path)}" alt="${API.escapeHtml(art.title)}">
        <span>${API.escapeHtml(art.title.split(' ').slice(0, 3).join(' '))}</span>
      </button>
    `).join('');

    grid.querySelectorAll('[data-sample-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectInterpreterSample(btn.getAttribute('data-sample-key'), false);
      });
    });
  }

  function showInterpreterPreview(src, label) {
    const wrap = document.getElementById('interpreter-preview-wrap');
    const img = document.getElementById('interpreter-preview-img');
    const nameEl = document.getElementById('interpreter-preview-name');
    if (!wrap || !img) return;

    img.onload = () => {
      try {
        const metrics = API.analyzeImagePixelsLocally(img);
        STATE.interpreter.localMetrics = metrics;
        renderLocalMetricsCard(metrics);
      } catch {
        // Ignore cross-origin pixel read issues
      }
    };
    img.src = src;
    if (nameEl) nameEl.textContent = label;
    wrap.style.display = 'block';
    document.getElementById('btn-run-analysis').disabled = false;
  }

  function renderLocalMetricsCard(metrics) {
    const wrap = document.getElementById('interpreter-local-metrics');
    const body = document.getElementById('local-metrics-body');
    if (!wrap || !body || !metrics) return;
    wrap.style.display = 'block';

    const chips = (metrics.dominantColors || []).map((c) => `
      <span class="color-chip"><span class="dot" style="background:${c.hex};"></span>${c.hex} (${c.percent}%)</span>
    `).join('');

    body.innerHTML = `
      <div class="color-chip-row">${chips}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px;">
        <div><strong>Contrast Spread:</strong> ${metrics.contrastSpread}%</div>
        <div><strong>Avg Luminance:</strong> ${metrics.averageLuminance}/255</div>
        <div><strong>H-Symmetry Est.:</strong> ${metrics.horizontalSymmetryPct}%</div>
        <div><strong>V-Symmetry Est.:</strong> ${metrics.verticalSymmetryPct}%</div>
      </div>
    `;
  }

  function selectInterpreterSample(sampleKey, autoRun = false) {
    const art = STATE.artworks.find((a) => a.demo_key === sampleKey);
    if (!art) return;

    STATE.interpreter.sourceType = 'sample';
    STATE.interpreter.file = null;
    STATE.interpreter.sampleKey = sampleKey;
    STATE.interpreter.artworkId = art.id;
    STATE.interpreter.title = art.title;
    STATE.interpreter.previewUrl = art.image_path;

    document.querySelectorAll('.sample-thumb-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-sample-key') === sampleKey);
    });

    showInterpreterPreview(art.image_path, `${art.title} (Demo Sample)`);
    if (autoRun) runArtworkAnalysis();
  }

  function handleInterpreterFile(file) {
    if (!file) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      API.toast('Unsupported image type. Please upload JPG, JPEG, PNG, or WebP.', 'error');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      API.toast('File exceeds 8 MB limit.', 'error');
      return;
    }

    const url = URL.createObjectURL(file);
    STATE.interpreter.sourceType = 'upload';
    STATE.interpreter.file = file;
    STATE.interpreter.sampleKey = null;
    STATE.interpreter.artworkId = null;
    STATE.interpreter.title = file.name.replace(/\.[^.]+$/, '');
    STATE.interpreter.previewUrl = url;

    document.querySelectorAll('.sample-thumb-btn').forEach((b) => b.classList.remove('active'));
    showInterpreterPreview(url, file.name);
  }

  async function runArtworkAnalysis() {
    const area = document.getElementById('interpreter-results-area');
    const runBtn = document.getElementById('btn-run-analysis');
    const mode = document.getElementById('interpreter-mode')?.value || 'comprehensive';
    const useDemo = Boolean(document.getElementById('interpreter-demo-toggle')?.checked);

    if (!STATE.interpreter.sourceType) {
      API.toast('Please upload an artwork image or choose a demo sample first.', 'error');
      return;
    }

    runBtn.disabled = true;
    area.innerHTML = `
      <div class="empty-state">
        <span class="spinner" style="width:32px;height:32px;"></span>
        <h3>Analyzing Visual Structure &amp; Composition…</h3>
        <p>Evaluating dominant shapes, symmetry, rhythm, and transparent confidence boundaries.</p>
      </div>
    `;

    try {
      let response;
      if (STATE.interpreter.sourceType === 'upload' && STATE.interpreter.file) {
        const form = new FormData();
        form.append('image', STATE.interpreter.file);
        form.append('mode', mode);
        form.append('title', STATE.interpreter.title);
        form.append('_csrf', API.getCsrfToken());
        response = await API.request('api/analyze.php', { method: 'POST', body: form });
      } else {
        const payload = {
          sample_key: STATE.interpreter.sampleKey,
          artwork_id: STATE.interpreter.artworkId,
          title: STATE.interpreter.title,
          mode,
          demo_mode: useDemo || !STATE.geminiConfigured,
        };
        // If live Gemini is configured and user opted out of Demo Mode, send rasterized PNG of the SVG
        if (STATE.geminiConfigured && !useDemo && STATE.interpreter.previewUrl) {
          try {
            payload.raster_base64 = await API.rasterizeImageToPng(STATE.interpreter.previewUrl, 768);
          } catch {
            payload.demo_mode = true;
          }
        }
        response = await API.request('api/analyze.php', { method: 'POST', body: payload });
      }

      STATE.interpreter.lastResponse = response;
      STATE.lastAnalysis = response;
      renderAnalysisResults(response);
      document.getElementById('btn-reanalyze').disabled = false;
      const hasAnalysis = Boolean(response.analysis);
      document.getElementById('btn-save-analysis').disabled = !hasAnalysis;
      document.getElementById('btn-download-analysis-md').disabled = !hasAnalysis;
      document.getElementById('btn-download-analysis-json').disabled = !hasAnalysis;
      const pdfBtn = document.getElementById('btn-download-analysis-pdf');
      if (pdfBtn) pdfBtn.disabled = !hasAnalysis;
      if (window.MotifPhase4) window.MotifPhase4.loadNotifications();
    } catch (err) {
      area.innerHTML = `
        <div class="notice-banner warning">
          <div>
            <strong>Analysis Could Not Complete</strong>
            <p style="margin:6px 0 0;">${API.escapeHtml(err.message)}</p>
          </div>
        </div>
      `;
      API.toast(err.message, 'error');
    } finally {
      runBtn.disabled = false;
    }
  }

  function confidenceBadgeClass(level) {
    if (level === 'High') return 'badge-sage';
    if (level === 'Low') return 'badge-warning';
    return 'badge-indigo';
  }

  function renderAnalysisResults(resp) {
    const area = document.getElementById('interpreter-results-area');
    if (!area) return;

    // Graceful unavailable AI state (e.g. uploaded image when GEMINI_API_KEY is empty)
    if (!resp.analysis) {
      const m = STATE.interpreter.localMetrics;
      const localChips = (m?.dominantColors || []).map((c) => `
        <span class="color-chip"><span class="dot" style="background:${c.hex};"></span>${c.hex} (${c.percent}%)</span>
      `).join('');

      area.innerHTML = `
        <div class="analysis-stack">
          <div class="notice-banner warning">
            <i data-lucide="alert-triangle" style="flex-shrink:0;width:22px;height:22px;"></i>
            <div>
              <strong>Live Gemini AI Unavailable (${API.escapeHtml(resp.error_code || resp.ai_status)})</strong>
              <p style="margin:6px 0;">${API.escapeHtml(resp.message || 'Live AI analysis could not run.')}</p>
              <p style="margin:0;font-size:0.84rem;">${API.escapeHtml(resp.local_guidance || '')}</p>
            </div>
          </div>

          <div class="analysis-card">
            <div class="analysis-card-head">
              <h3>Local Deterministic Visual Inspection (Active Without AI Key)</h3>
              <span class="badge badge-sage">Validated Upload</span>
            </div>
            <p style="font-size:0.9rem;color:var(--text-secondary);">
              MotifBridge never fabricates fake AI interpretations. Below are genuine pixel-level measurements computed directly from your uploaded artwork (${resp.image_meta?.width || '?'} × ${resp.image_meta?.height || '?'} px, ${API.escapeHtml(resp.image_meta?.mime_type || '')}):
            </p>
            <div class="color-chip-row">${localChips}</div>
            <div class="analysis-kv-grid" style="margin-top:12px;">
              <div class="analysis-kv"><strong>Horizontal Mirror Symmetry</strong><p>${m?.horizontalSymmetryPct ?? '—'}% pixel correlation</p></div>
              <div class="analysis-kv"><strong>Vertical Mirror Symmetry</strong><p>${m?.verticalSymmetryPct ?? '—'}% pixel correlation</p></div>
              <div class="analysis-kv"><strong>Luminance Contrast Spread</strong><p>${m?.contrastSpread ?? '—'}%</p></div>
              <div class="analysis-kv"><strong>Next Creative Actions</strong><p>Open this uploaded image in Remix Studio, or test a Prepared Demo Study to inspect the full 7-section AI format.</p></div>
            </div>
            <div style="margin-top:16px;display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-accent btn-sm" id="btn-unavail-demo">Try Prepared Demo Study</button>
              <button type="button" class="btn btn-outline btn-sm" data-nav="studio">Open Pattern Studio (Works Offline)</button>
            </div>
          </div>
        </div>
      `;
      document.getElementById('btn-unavail-demo')?.addEventListener('click', () => selectInterpreterSample('adire_grid', true));
      refreshIcons();
      return;
    }

    const a = resp.analysis;
    const vd = a.visual_description || {};
    const ga = a.geometric_analysis || {};
    const at = a.artistic_techniques || {};
    const ai = a.artistic_interpretation || {};
    const cc = a.cultural_context || {};
    const cs = a.creative_suggestions || {};
    const conf = a.ai_confidence || {};

    const colorsHtml = (vd.colors || []).map((c) => `
      <span class="color-chip">
        <span class="dot" style="background:${API.escapeHtml(c.hex)};"></span>
        <span><strong>${API.escapeHtml(c.name)}</strong> (${API.escapeHtml(c.hex)}) — ${API.escapeHtml(c.role)}</span>
      </span>
    `).join('');

    const palettesHtml = (cs.complementary_palettes || []).map((p, idx) => `
      <div class="analysis-kv" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <div>
          <strong>${API.escapeHtml(p.name)}</strong>
          <div style="display:flex;gap:4px;margin-top:6px;">
            ${(p.colors || []).map((hex) => `<span title="${API.escapeHtml(hex)}" style="width:22px;height:22px;border-radius:5px;background:${API.escapeHtml(hex)};border:1px solid rgba(0,0,0,0.18);"></span>`).join('')}
          </div>
        </div>
        <button type="button" class="btn btn-sm btn-outline" data-apply-suggested-palette="${idx}">Use in Studio</button>
      </div>
    `).join('');

    area.innerHTML = `
      <div class="analysis-stack">
        ${resp.is_sample_demo ? `
          <div class="notice-banner" style="margin-bottom:0;">
            <i data-lucide="sparkles" style="flex-shrink:0;width:20px;height:20px;color:var(--color-terracotta);"></i>
            <div>
              <strong>Sample Demonstration Analysis (Prepared Content):</strong>
              ${API.escapeHtml(resp.notice || 'Explicitly labelled curated demonstration analysis.')}
            </div>
          </div>
        ` : `
          <div class="notice-banner sage" style="margin-bottom:0;">
            <i data-lucide="check-circle" style="flex-shrink:0;width:20px;height:20px;color:var(--color-sage-dark);"></i>
            <div><strong>Live Multimodal AI Analysis</strong> powered by ${API.escapeHtml(resp.provider)} (${API.escapeHtml(resp.model || '')}).</div>
          </div>
        `}

        <!-- Executive Summary + Confidence Overview -->
        <div class="analysis-card" style="border-left:4px solid var(--color-indigo);">
          <div class="analysis-card-head">
            <h3>${API.escapeHtml(resp.artwork_title || 'Artwork Analysis')}</h3>
            <span class="badge ${confidenceBadgeClass(conf.overall_level)}">${API.escapeHtml(conf.overall_level || 'Moderate')} Overall Confidence</span>
          </div>
          <p style="font-size:0.98rem;margin-bottom:14px;">${API.escapeHtml(a.summary || '')}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-gold" id="btn-analysis-to-a11y">Listen in Accessibility Studio</button>
            ${cs.recommended_studio_preset ? `<button type="button" class="btn btn-sm btn-accent" id="btn-analysis-to-studio">Generate Inspired Pattern</button>` : ''}
          </div>
        </div>

        <!-- A. Visual Description -->
        <div class="analysis-card">
          <div class="analysis-card-head"><h3>A. Visual Description</h3><span class="badge badge-indigo">Observed Evidence</span></div>
          <p>${API.escapeHtml(vd.overview || '')}</p>
          <div class="color-chip-row">${colorsHtml}</div>
          <div class="analysis-kv-grid">
            <div class="analysis-kv"><strong>Dominant Shapes</strong><p>${API.escapeHtml((vd.dominant_shapes || []).join(' • '))}</p></div>
            <div class="analysis-kv"><strong>Composition</strong><p>${API.escapeHtml(vd.composition || '')}</p></div>
          </div>
        </div>

        <!-- B. Geometric Analysis -->
        <div class="analysis-card">
          <div class="analysis-card-head"><h3>B. Geometric Analysis</h3><span class="badge badge-indigo">Structure</span></div>
          <div class="analysis-kv-grid">
            <div class="analysis-kv"><strong>Symmetry</strong><p>${API.escapeHtml(ga.symmetry || '')}</p></div>
            <div class="analysis-kv"><strong>Repetition</strong><p>${API.escapeHtml(ga.repetition || '')}</p></div>
            <div class="analysis-kv"><strong>Geometry</strong><p>${API.escapeHtml(ga.geometry || '')}</p></div>
            <div class="analysis-kv"><strong>Line Structures</strong><p>${API.escapeHtml(ga.line_structures || '')}</p></div>
            <div class="analysis-kv"><strong>Pattern Density</strong><p>${API.escapeHtml(ga.pattern_density || '')}</p></div>
            <div class="analysis-kv"><strong>Spatial Organization</strong><p>${API.escapeHtml(ga.spatial_organization || '')}</p></div>
          </div>
        </div>

        <!-- C. Artistic Techniques -->
        <div class="analysis-card">
          <div class="analysis-card-head"><h3>C. Artistic Techniques &amp; Visual Craft</h3><span class="badge badge-terracotta">Evidence-Bound</span></div>
          <p>${API.escapeHtml(at.observed_visual_structure || '')}</p>
          <div class="analysis-kv-grid" style="margin-bottom:12px;">
            <div class="analysis-kv"><strong>Possible Craft Affinities</strong><ul class="bullet-list">${(at.possible_craft_affinities || []).map((i) => `<li>${API.escapeHtml(i)}</li>`).join('')}</ul></div>
            <div class="analysis-kv"><strong>Repeated Motifs</strong><ul class="bullet-list">${(at.repeated_motifs || []).map((i) => `<li>${API.escapeHtml(i)}</li>`).join('')}</ul></div>
            <div class="analysis-kv"><strong>Layering &amp; Contrast</strong><p>${API.escapeHtml(at.layering_and_contrast || '')}</p></div>
            <div class="analysis-kv"><strong>Visual Rhythm</strong><p>${API.escapeHtml(at.visual_rhythm || '')}</p></div>
          </div>
          <p style="font-size:0.82rem;color:var(--text-muted);margin:0;"><strong>Material Evidence Note:</strong> ${API.escapeHtml(at.evidence_disclaimer || '')}</p>
        </div>

        <!-- D. Artistic Interpretation -->
        <div class="analysis-card">
          <div class="analysis-card-head"><h3>D. Artistic Interpretation</h3></div>
          <div class="analysis-kv-grid">
            <div class="analysis-kv"><strong>Visual Mood</strong><p>${API.escapeHtml(ai.visual_mood || '')}</p></div>
            <div class="analysis-kv"><strong>Composition Character</strong><p>${API.escapeHtml(ai.composition_character || '')}</p></div>
            <div class="analysis-kv"><strong>Design Characteristics</strong><p>${API.escapeHtml((ai.design_characteristics || []).join(', '))}</p></div>
            <div class="analysis-kv"><strong>Possible Inspirations</strong><p>${API.escapeHtml(ai.possible_inspirations || '')}</p></div>
          </div>
        </div>

        <!-- E. Cultural Context -->
        <div class="analysis-card" style="border-left:4px solid var(--color-gold);">
          <div class="analysis-card-head">
            <h3>E. Cultural Context</h3>
            <span class="badge ${confidenceBadgeClass(cc.confidence)}">Cultural Confidence: ${API.escapeHtml(cc.confidence || 'Low')}</span>
          </div>
          <div class="analysis-kv-grid" style="margin-bottom:12px;">
            <div class="analysis-kv"><strong>Established Visual Observations</strong><p>${API.escapeHtml(cc.established_observations || '')}</p></div>
            <div class="analysis-kv"><strong>Possible Cultural Associations (Hypotheses)</strong><p>${API.escapeHtml(cc.possible_associations || '')}</p></div>
          </div>
          <p style="font-size:0.86rem;color:var(--text-secondary);"><strong>Uncertainty &amp; Attribution Boundaries:</strong> ${API.escapeHtml(cc.uncertainty_notes || '')}</p>
          ${(cc.references && cc.references.length) ? `
            <div style="margin-top:10px;">
              <strong class="field-label">Suggested References</strong>
              <ul class="bullet-list">${cc.references.map((r) => `<li>${API.escapeHtml(r)}</li>`).join('')}</ul>
            </div>
          ` : ''}
        </div>

        <!-- F. Creative Suggestions -->
        <div class="analysis-card">
          <div class="analysis-card-head"><h3>F. Creative Suggestions</h3><span class="badge badge-sage">Next Experiments</span></div>
          <div class="analysis-kv-grid" style="margin-bottom:12px;">
            <div class="analysis-kv"><strong>Reinterpretation Ideas</strong><ul class="bullet-list">${(cs.reinterpretation_ideas || []).map((i) => `<li>${API.escapeHtml(i)}</li>`).join('')}</ul></div>
            <div class="analysis-kv"><strong>Modern Applications</strong><ul class="bullet-list">${(cs.modern_applications || []).map((i) => `<li>${API.escapeHtml(i)}</li>`).join('')}</ul></div>
          </div>
          <strong class="field-label" style="display:block;margin-bottom:8px;">Complementary Palettes</strong>
          <div class="analysis-kv-grid">${palettesHtml}</div>
        </div>

        <!-- G. AI Confidence -->
        <div class="analysis-card">
          <div class="analysis-card-head"><h3>G. AI Confidence &amp; Transparency</h3></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <span class="badge ${confidenceBadgeClass(conf.overall_level)}">Overall: ${API.escapeHtml(conf.overall_level || 'Moderate')}</span>
            <span class="badge ${confidenceBadgeClass(conf.visual_confidence)}">Visual Geometry: ${API.escapeHtml(conf.visual_confidence || 'High')}</span>
            <span class="badge ${confidenceBadgeClass(conf.cultural_confidence)}">Cultural Context: ${API.escapeHtml(conf.cultural_confidence || 'Low')}</span>
          </div>
          <p style="margin:0;font-size:0.9rem;color:var(--text-secondary);">${API.escapeHtml(conf.explanation || '')}</p>
        </div>
      </div>
    `;

    // Wire action buttons inside analysis output
    area.querySelectorAll('[data-apply-suggested-palette]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-apply-suggested-palette'));
        const pal = (cs.complementary_palettes || [])[idx];
        if (pal && Array.isArray(pal.colors) && pal.colors.length >= 4) {
          applyPatternPreset({
            palette: 'custom',
            customColors: pal.colors.slice(0, 4),
            patternType: cs.recommended_studio_preset?.patternType || STATE.pattern.patternType,
            symmetry: cs.recommended_studio_preset?.symmetry || STATE.pattern.symmetry,
          });
          navigate('studio');
          API.toast(`Applied "${pal.name}" palette in Pattern Studio!`, 'success');
        }
      });
    });

    document.getElementById('btn-analysis-to-studio')?.addEventListener('click', () => {
      const rec = cs.recommended_studio_preset || {};
      applyPatternPreset({
        patternType: rec.patternType || 'grid_based',
        symmetry: rec.symmetry || 'four_way',
        complexity: rec.complexity || 'medium',
        seed: PatternEngine.randomSeedString('AI'),
      });
      navigate('studio');
    });

    document.getElementById('btn-analysis-to-a11y')?.addEventListener('click', () => {
      STATE.a11y.currentDescription = {
        short_alt: a.summary || '',
        full_narration: a.accessibility_narration || a.summary || '',
        spatial_layout: ga.spatial_organization || '',
        shapes_and_patterns: (vd.dominant_shapes || []).join(', '),
        color_relationships: (vd.colors || []).map((c) => `${c.name} (${c.role})`).join('; '),
        visual_atmosphere: ai.visual_mood || '',
        tactile_guidance: 'Adjust relief depth and simplification below to convert geometry into raised tactile contours.',
      };
      navigate('accessibility');
      renderAccessibilityDescription(STATE.a11y.currentDescription);
    });

    refreshIcons();
    if (window.MotifExtensions && typeof window.MotifExtensions.afterAnalysisRendered === 'function') {
      window.MotifExtensions.afterAnalysisRendered(resp);
    }
  }

  function buildAnalysisMarkdownReport(resp) {
    const a = resp.analysis;
    return [
      `# MotifBridge AI — Artwork Analysis Report`,
      `**Artwork:** ${resp.artwork_title}`,
      `**Mode:** ${resp.mode} | **Source:** ${resp.provider} (${resp.model || ''})`,
      `**Generated:** ${new Date().toISOString()}`,
      '',
      `## Summary`,
      a.summary,
      '',
      `## A. Visual Description`,
      a.visual_description?.overview || '',
      `- Dominant Shapes: ${(a.visual_description?.dominant_shapes || []).join(', ')}`,
      `- Composition: ${a.visual_description?.composition || ''}`,
      '',
      `## B. Geometric Analysis`,
      `- Symmetry: ${a.geometric_analysis?.symmetry || ''}`,
      `- Repetition: ${a.geometric_analysis?.repetition || ''}`,
      `- Geometry: ${a.geometric_analysis?.geometry || ''}`,
      `- Line Structures: ${a.geometric_analysis?.line_structures || ''}`,
      `- Pattern Density: ${a.geometric_analysis?.pattern_density || ''}`,
      `- Spatial Organization: ${a.geometric_analysis?.spatial_organization || ''}`,
      '',
      `## C. Artistic Techniques`,
      a.artistic_techniques?.observed_visual_structure || '',
      `- Disclaimer: ${a.artistic_techniques?.evidence_disclaimer || ''}`,
      '',
      `## D. Artistic Interpretation`,
      `- Visual Mood: ${a.artistic_interpretation?.visual_mood || ''}`,
      `- Possible Inspirations: ${a.artistic_interpretation?.possible_inspirations || ''}`,
      '',
      `## E. Cultural Context (Confidence: ${a.cultural_context?.confidence || 'Low'})`,
      `- Established Observations: ${a.cultural_context?.established_observations || ''}`,
      `- Possible Associations: ${a.cultural_context?.possible_associations || ''}`,
      `- Uncertainty Notes: ${a.cultural_context?.uncertainty_notes || ''}`,
      '',
      `## F. Creative Suggestions`,
      ...(a.creative_suggestions?.reinterpretation_ideas || []).map((x) => `- ${x}`),
      '',
      `## G. AI Confidence`,
      `- Overall: ${a.ai_confidence?.overall_level} | Visual: ${a.ai_confidence?.visual_confidence} | Cultural: ${a.ai_confidence?.cultural_confidence}`,
      a.ai_confidence?.explanation || '',
    ].join('\n');
  }

  function initInterpreter() {
    renderInterpreterStatusPill();

    const dropzone = document.getElementById('interpreter-dropzone');
    const fileInput = document.getElementById('interpreter-file-input');

    dropzone?.addEventListener('click', () => fileInput?.click());
    dropzone?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput?.click();
      }
    });
    dropzone?.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
    dropzone?.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone?.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      if (e.dataTransfer?.files?.[0]) handleInterpreterFile(e.dataTransfer.files[0]);
    });
    fileInput?.addEventListener('change', (e) => {
      if (e.target.files?.[0]) handleInterpreterFile(e.target.files[0]);
    });

    document.getElementById('btn-interpreter-clear')?.addEventListener('click', () => {
      STATE.interpreter = { sourceType: null, file: null, sampleKey: null, artworkId: null, title: '', previewUrl: '', lastResponse: null, localMetrics: null };
      if (fileInput) fileInput.value = '';
      document.getElementById('interpreter-preview-wrap').style.display = 'none';
      document.getElementById('interpreter-local-metrics').style.display = 'none';
      document.getElementById('btn-run-analysis').disabled = true;
      document.getElementById('btn-reanalyze').disabled = true;
      document.getElementById('btn-save-analysis').disabled = true;
      document.getElementById('btn-download-analysis-md').disabled = true;
      document.getElementById('btn-download-analysis-json').disabled = true;
      document.querySelectorAll('.sample-thumb-btn').forEach((b) => b.classList.remove('active'));
    });

    document.getElementById('btn-run-analysis')?.addEventListener('click', runArtworkAnalysis);
    document.getElementById('btn-reanalyze')?.addEventListener('click', runArtworkAnalysis);
    document.getElementById('btn-interpreter-quick-demo')?.addEventListener('click', () => selectInterpreterSample('adire_grid', true));

    document.getElementById('btn-download-analysis-md')?.addEventListener('click', () => {
      if (!STATE.interpreter.lastResponse?.analysis) return;
      const md = buildAnalysisMarkdownReport(STATE.interpreter.lastResponse);
      downloadFile(md, `motifbridge-analysis-${Date.now()}.md`, 'text/markdown;charset=utf-8');
    });
    document.getElementById('btn-download-analysis-json')?.addEventListener('click', () => {
      if (!STATE.interpreter.lastResponse?.analysis) return;
      downloadFile(JSON.stringify(STATE.interpreter.lastResponse, null, 2), `motifbridge-analysis-${Date.now()}.json`, 'application/json;charset=utf-8');
    });

    document.getElementById('btn-save-analysis')?.addEventListener('click', async () => {
      const resp = STATE.interpreter.lastResponse;
      if (!resp?.analysis) return;
      if (!STATE.user) {
        API.toast('Please sign in to save analyses to My Creations.', 'info');
        openModal('modal-auth');
        return;
      }
      try {
        await API.request('api/analyses.php', {
          method: 'POST',
          body: {
            artwork_id: resp.artwork_id || null,
            source_type: STATE.interpreter.sourceType || 'sample',
            image_path: resp.image_path || '',
            artwork_title: resp.artwork_title || 'Artwork Analysis',
            analysis_mode: resp.mode || 'comprehensive',
            ai_provider: resp.provider || 'Gemini',
            ai_model: resp.model || '',
            is_sample_demo: Boolean(resp.is_sample_demo),
            analysis: resp.analysis,
          },
        });
        API.toast('Analysis saved to My Creations!', 'success');
      } catch (err) {
        API.toast(err.message, 'error');
      }
    });
  }

  /* ========================================================================
     SECTION 4: GENERATIVE PATTERN STUDIO
     ======================================================================== */
  function pushPatternHistory() {
    const snap = JSON.stringify(STATE.pattern);
    if (STATE.patternHistory[STATE.patternHistoryIdx] === snap) return;
    STATE.patternHistory = STATE.patternHistory.slice(0, STATE.patternHistoryIdx + 1);
    STATE.patternHistory.push(snap);
    if (STATE.patternHistory.length > 40) STATE.patternHistory.shift();
    STATE.patternHistoryIdx = STATE.patternHistory.length - 1;
    updatePatternUndoButtons();
  }

  function updatePatternUndoButtons() {
    const undoBtn = document.getElementById('btn-pat-undo');
    const redoBtn = document.getElementById('btn-pat-redo');
    if (undoBtn) undoBtn.disabled = STATE.patternHistoryIdx <= 0;
    if (redoBtn) redoBtn.disabled = STATE.patternHistoryIdx >= STATE.patternHistory.length - 1;
  }

  function syncPatternInputsFromState() {
    const p = STATE.pattern;
    const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
    setVal('pat-type', p.patternType);
    setVal('pat-complexity', p.complexity);
    setVal('pat-symmetry', p.symmetry);
    setVal('pat-density', p.density);
    setVal('pat-size', p.shapeSize);
    setVal('pat-rotation', p.rotation);
    setVal('pat-repetition', p.repetition);
    setVal('pat-spacing', p.spacing);
    setVal('pat-seed', p.seed);

    document.getElementById('pat-density-val').textContent = String(p.density);
    document.getElementById('pat-size-val').textContent = `${p.shapeSize}%`;
    document.getElementById('pat-rotation-val').textContent = `${p.rotation}°`;
    document.getElementById('pat-repetition-val').textContent = `${p.repetition} × ${p.repetition}`;
    document.getElementById('pat-spacing-val').textContent = `${p.spacing}px`;

    document.querySelectorAll('.palette-pill').forEach((pill) => {
      pill.classList.toggle('active', pill.getAttribute('data-palette') === p.palette);
    });

    const customWrap = document.getElementById('pat-custom-colors');
    if (customWrap) customWrap.style.display = p.palette === 'custom' ? 'grid' : 'none';
    if (Array.isArray(p.customColors)) {
      p.customColors.slice(0, 4).forEach((hex, idx) => setVal(`pat-col-${idx}`, hex));
    }
  }

  function getPatternTargetDimensions() {
    const p = STATE.pattern;
    const preset = PatternEngine.CANVAS_PRESETS[p.canvasPreset || 'square'] || PatternEngine.CANVAS_PRESETS.square;
    if (p.canvasPreset === 'custom') {
      return {
        w: Math.max(300, Math.min(1200, Number(p.canvasWidth) || 600)),
        h: Math.max(300, Math.min(1200, Number(p.canvasHeight) || 600)),
        printW: Math.max(1200, Math.min(3200, (Number(p.canvasWidth) || 600) * 3)),
        printH: Math.max(1200, Math.min(3200, (Number(p.canvasHeight) || 600) * 3)),
      };
    }
    return preset;
  }

  function renderPatternStudio(recordHistory = true) {
    const canvas = document.getElementById('pattern-studio-canvas');
    if (!canvas) return;
    const dims = getPatternTargetDimensions();
    PatternEngine.renderToCanvas(canvas, STATE.pattern, dims.w, dims.h);
    const frame = document.getElementById('pat-canvas-frame');
    if (frame) {
      frame.style.aspectRatio = `${dims.w} / ${dims.h}`;
      frame.style.background = STATE.pattern.transparentBg ? 'transparent' : 'var(--color-white)';
    }
    if (recordHistory) pushPatternHistory();

    const meta = document.getElementById('pat-stage-meta');
    if (meta) {
      meta.textContent = `Seed: ${STATE.pattern.seed} • ${formatLabel(STATE.pattern.patternType)} • ${dims.w}×${dims.h}px${STATE.pattern.transparentBg ? ' (Transparent)' : ''}`;
    }
  }

  function applyPatternPreset(partialConfig) {
    STATE.pattern = Object.assign({}, STATE.pattern, partialConfig);
    syncPatternInputsFromState();
    renderPatternStudio(true);
  }

  async function fetchPatternPresets() {
    try {
      const data = await API.request('api/patterns.php');
      STATE.presets = data.patterns || [];
      const wrap = document.getElementById('studio-preset-pills');
      if (!wrap) return;
      wrap.innerHTML = STATE.presets.slice(0, 4).map((pr) => `
        <button type="button" class="btn btn-sm btn-outline" data-load-preset="${pr.id}">${API.escapeHtml(pr.title)}</button>
      `).join('');
      wrap.querySelectorAll('[data-load-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const found = STATE.presets.find((x) => x.id === Number(btn.getAttribute('data-load-preset')));
          if (found?.config) {
            applyPatternPreset(found.config);
            API.toast(`Loaded preset "${found.title}"`, 'success');
          }
        });
      });
    } catch {
      // Presets optional
    }
  }

  function initPatternStudio() {
    // Build palette selector pills
    const palGrid = document.getElementById('pat-palette-grid');
    if (palGrid) {
      palGrid.innerHTML = Object.entries(PatternEngine.PALETTES).map(([key, pal]) => {
        const swatches = [pal.bg, ...pal.colors.slice(0, 3)].map((hex) => `<span style="background:${hex};"></span>`).join('');
        return `
          <button type="button" class="palette-pill ${key === STATE.pattern.palette ? 'active' : ''}" data-palette="${key}">
            <span class="swatch-strip">${swatches}</span>
            <span>${API.escapeHtml(pal.label)}</span>
          </button>
        `;
      }).join('');

      palGrid.querySelectorAll('.palette-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          STATE.pattern.palette = btn.getAttribute('data-palette');
          syncPatternInputsFromState();
          renderPatternStudio(true);
        });
      });
    }

    // Bind controls
    const bindChange = (id, key, transform = (v) => v) => {
      const el = document.getElementById(id);
      if (!el) return;
      const evt = el.type === 'range' || el.type === 'color' ? 'input' : 'change';
      el.addEventListener(evt, () => {
        STATE.pattern[key] = transform(el.value);
        syncPatternInputsFromState();
        renderPatternStudio(evt === 'change');
      });
      if (el.type === 'range') {
        el.addEventListener('change', () => pushPatternHistory());
      }
    };

    bindChange('pat-type', 'patternType');
    bindChange('pat-complexity', 'complexity');
    bindChange('pat-symmetry', 'symmetry');
    bindChange('pat-density', 'density', Number);
    bindChange('pat-size', 'shapeSize', Number);
    bindChange('pat-rotation', 'rotation', Number);
    bindChange('pat-repetition', 'repetition', Number);
    bindChange('pat-spacing', 'spacing', Number);
    bindChange('pat-seed', 'seed', (v) => v.trim() || 'MOTIF-2027');

    [0, 1, 2, 3].forEach((idx) => {
      document.getElementById(`pat-col-${idx}`)?.addEventListener('input', (e) => {
        STATE.pattern.palette = 'custom';
        STATE.pattern.customColors[idx] = e.target.value;
        renderPatternStudio(false);
      });
      document.getElementById(`pat-col-${idx}`)?.addEventListener('change', () => pushPatternHistory());
    });

    document.getElementById('btn-pat-generate')?.addEventListener('click', () => renderPatternStudio(true));
    document.getElementById('btn-pat-variation')?.addEventListener('click', () => {
      STATE.pattern.seed = PatternEngine.randomSeedString('VAR');
      syncPatternInputsFromState();
      renderPatternStudio(true);
    });
    document.getElementById('btn-pat-randomize')?.addEventListener('click', () => {
      const types = ['grid_based', 'geometric', 'symmetrical', 'repeating', 'radial', 'abstract', 'organic_inspired', 'contemporary_textile'];
      const pals = ['indigo_cream', 'terracotta_gold', 'earth_tones', 'vibrant_african', 'monochrome'];
      const syms = ['none', 'horizontal', 'vertical', 'radial', 'four_way'];
      const comps = ['simple', 'medium', 'complex'];
      STATE.pattern = Object.assign({}, STATE.pattern, {
        patternType: types[Math.floor(Math.random() * types.length)],
        palette: pals[Math.floor(Math.random() * pals.length)],
        symmetry: syms[Math.floor(Math.random() * syms.length)],
        complexity: comps[Math.floor(Math.random() * comps.length)],
        density: 3 + Math.floor(Math.random() * 6),
        shapeSize: 55 + Math.floor(Math.random() * 35),
        rotation: [0, 0, 15, 30, 45][Math.floor(Math.random() * 5)],
        repetition: 1 + Math.floor(Math.random() * 3),
        spacing: [4, 6, 8, 10, 12][Math.floor(Math.random() * 5)],
        seed: PatternEngine.randomSeedString('RND'),
      });
      syncPatternInputsFromState();
      renderPatternStudio(true);
    });

    document.getElementById('btn-pat-undo')?.addEventListener('click', () => {
      if (STATE.patternHistoryIdx > 0) {
        STATE.patternHistoryIdx--;
        STATE.pattern = JSON.parse(STATE.patternHistory[STATE.patternHistoryIdx]);
        syncPatternInputsFromState();
        renderPatternStudio(false);
        updatePatternUndoButtons();
      }
    });
    document.getElementById('btn-pat-redo')?.addEventListener('click', () => {
      if (STATE.patternHistoryIdx < STATE.patternHistory.length - 1) {
        STATE.patternHistoryIdx++;
        STATE.pattern = JSON.parse(STATE.patternHistory[STATE.patternHistoryIdx]);
        syncPatternInputsFromState();
        renderPatternStudio(false);
        updatePatternUndoButtons();
      }
    });
    document.getElementById('btn-pat-reset')?.addEventListener('click', () => {
      STATE.pattern = Object.assign({}, PatternEngine.DEFAULT_CONFIG);
      STATE.patternZoom = 1;
      applyPatternZoom();
      syncPatternInputsFromState();
      renderPatternStudio(true);
    });

    // Zoom controls
    const applyPatternZoom = () => {
      const frame = document.getElementById('pat-canvas-frame');
      if (frame) frame.style.transform = `scale(${STATE.patternZoom.toFixed(2)})`;
      const lbl = document.getElementById('pat-zoom-label');
      if (lbl) lbl.textContent = `${Math.round(STATE.patternZoom * 100)}%`;
    };
    document.getElementById('btn-pat-zoom-in')?.addEventListener('click', () => {
      STATE.patternZoom = Math.min(1.75, STATE.patternZoom + 0.15);
      applyPatternZoom();
    });
    document.getElementById('btn-pat-zoom-out')?.addEventListener('click', () => {
      STATE.patternZoom = Math.max(0.55, STATE.patternZoom - 0.15);
      applyPatternZoom();
    });

    // Export PNG (Hi-Res 1600x1600) & Vector SVG
    document.getElementById('btn-pat-dl-png')?.addEventListener('click', () => {
      const hiRes = document.createElement('canvas');
      PatternEngine.renderToCanvas(hiRes, STATE.pattern, 1600);
      downloadCanvasPng(hiRes, `motifbridge-${STATE.pattern.seed.toLowerCase()}.png`);
      API.toast('Downloaded 1600×1600 PNG artwork!', 'success');
    });
    document.getElementById('btn-pat-dl-svg')?.addEventListener('click', () => {
      const svg = PatternEngine.renderToSvgString(STATE.pattern, 1000);
      downloadFile(svg, `motifbridge-${STATE.pattern.seed.toLowerCase()}.svg`, 'image/svg+xml;charset=utf-8');
      API.toast('Downloaded crisp vector SVG!', 'success');
    });

    // Save to My Creations
    document.getElementById('btn-pat-save')?.addEventListener('click', () => {
      promptSaveCreation('pattern', `${formatLabel(STATE.pattern.patternType)} (${STATE.pattern.seed})`, () => ({
        creation_type: 'pattern',
        seed: STATE.pattern.seed,
        config: STATE.pattern,
        preview_data: PatternEngine.renderToSvgString(STATE.pattern, 360),
      }));
    });

    // Direct studio handoffs
    document.getElementById('btn-pat-to-remix')?.addEventListener('click', () => sendCurrentPatternToRemix());
    document.getElementById('btn-pat-to-tactile')?.addEventListener('click', () => sendCurrentPatternToAccessibility());

    syncPatternInputsFromState();
    renderPatternStudio(true);
  }

  /* ========================================================================
     SECTION 5: CREATIVE REMIX STUDIO
     ======================================================================== */
  function pushRemixHistory() {
    const snap = JSON.stringify(STATE.remix);
    if (STATE.remixHistory[STATE.remixHistoryIdx] === snap) return;
    STATE.remixHistory = STATE.remixHistory.slice(0, STATE.remixHistoryIdx + 1);
    STATE.remixHistory.push(snap);
    if (STATE.remixHistory.length > 35) STATE.remixHistory.shift();
    STATE.remixHistoryIdx = STATE.remixHistory.length - 1;
    updateRemixUndoButtons();
  }

  function updateRemixUndoButtons() {
    const u = document.getElementById('btn-rmx-undo');
    const r = document.getElementById('btn-rmx-redo');
    if (u) u.disabled = STATE.remixHistoryIdx <= 0;
    if (r) r.disabled = STATE.remixHistoryIdx >= STATE.remixHistory.length - 1;
  }

  function syncRemixInputsFromState() {
    const x = STATE.remix;
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    setVal('rmx-color', x.colorMode);
    setVal('rmx-hue', x.hue);
    setVal('rmx-sat', x.saturation);
    setVal('rmx-contrast', x.contrast);
    setVal('rmx-geometric', x.geometricMode);
    setVal('rmx-symmetry', x.symmetryMode);
    setVal('rmx-repeat', x.repeatCount);
    setVal('rmx-rotation', x.rotation);
    setVal('rmx-scale', x.scale);
    setVal('rmx-overlay', x.overlayMode);
    setVal('rmx-bg', x.backgroundMode);
    setVal('rmx-blend-type', x.blendPatternType);
    setVal('rmx-blend-mode', x.blendMode);
    setVal('rmx-blend-opacity', x.blendOpacity);
    const brickEl = document.getElementById('rmx-brick');
    if (brickEl) brickEl.checked = Boolean(x.brickOffset);

    document.getElementById('rmx-hue-val').textContent = `${x.hue}°`;
    document.getElementById('rmx-sat-val').textContent = `${x.saturation}%`;
    document.getElementById('rmx-contrast-val').textContent = `${x.contrast}%`;
    document.getElementById('rmx-repeat-val').textContent = `${x.repeatCount}×${x.repeatCount}`;
    document.getElementById('rmx-rotation-val').textContent = `${x.rotation}°`;
    document.getElementById('rmx-scale-val').textContent = `${x.scale}%`;
    document.getElementById('rmx-blend-opacity-val').textContent = `${x.blendOpacity}%`;
  }

  function renderRemixStudio(recordHistory = true) {
    if (!STATE.remixSourceDrawable) return;
    const beforeC = document.getElementById('remix-before-canvas');
    const afterC = document.getElementById('remix-after-canvas');
    const sideB = document.getElementById('remix-side-before');
    const sideA = document.getElementById('remix-side-after');

    RemixEngine.renderOriginal(beforeC, STATE.remixSourceDrawable, 560);
    RemixEngine.renderRemix(afterC, STATE.remixSourceDrawable, STATE.remix, 560);
    if (sideB && sideA) {
      RemixEngine.renderOriginal(sideB, STATE.remixSourceDrawable, 400);
      RemixEngine.renderRemix(sideA, STATE.remixSourceDrawable, STATE.remix, 400);
    }
    if (recordHistory) pushRemixHistory();
  }

  function loadRemixSourceFromUrl(url, title, artworkId = null) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      STATE.remixSourceDrawable = img;
      STATE.remixSourceTitle = title;
      STATE.remixSourceArtworkId = artworkId;
      renderRemixStudio(false);
    };
    img.src = url;
  }

  function loadRemixSourceByArtworkId(id) {
    const art = STATE.artworks.find((a) => a.id === Number(id));
    if (!art) return;
    const sel = document.getElementById('remix-source-select');
    if (sel) sel.value = String(art.id);
    loadRemixSourceFromUrl(art.image_path, art.title, art.id);
  }

  function ensureRemixSourceLoaded() {
    if (!STATE.remixSourceDrawable && STATE.artworks.length > 0) {
      loadRemixSourceByArtworkId(STATE.artworks[0].id);
    }
  }

  function sendCurrentPatternToRemix(presetRemixOverrides = null) {
    const offscreen = document.createElement('canvas');
    PatternEngine.renderToCanvas(offscreen, STATE.pattern, 600);
    STATE.remixSourceDrawable = offscreen;
    STATE.remixSourceTitle = `Generated Pattern (${STATE.pattern.seed})`;
    STATE.remixSourceArtworkId = null;

    const sel = document.getElementById('remix-source-select');
    if (sel) {
      let opt = sel.querySelector('option[value="__pattern__"]');
      if (!opt) {
        opt = document.createElement('option');
        opt.value = '__pattern__';
        sel.prepend(opt);
      }
      opt.textContent = `Studio Pattern (${STATE.pattern.seed})`;
      sel.value = '__pattern__';
    }

    if (presetRemixOverrides) {
      STATE.remix = Object.assign({}, RemixEngine.DEFAULT_STATE, presetRemixOverrides);
      syncRemixInputsFromState();
    }
    navigate('remix');
    renderRemixStudio(true);
    API.toast('Imported current Pattern Studio composition into Remix Studio!', 'success');
  }

  function populateRemixAndA11yArtworkSelects(artworks) {
    const rmxSel = document.getElementById('remix-source-select');
    if (rmxSel) {
      rmxSel.innerHTML = artworks.map((a) => `<option value="${a.id}">${API.escapeHtml(a.title)}</option>`).join('');
    }
    const a11ySel = document.getElementById('a11y-source-select');
    if (a11ySel) {
      a11ySel.innerHTML = `<option value="current_pattern">Current Generated Pattern (${API.escapeHtml(STATE.pattern.seed)})</option>` +
        artworks.map((a) => `<option value="artwork_${a.id}">${API.escapeHtml(a.title)} (${API.escapeHtml(a.region)})</option>`).join('');
    }
  }

  function initRemixStudio() {
    const bindRmx = (id, key, transform = (v) => v) => {
      const el = document.getElementById(id);
      if (!el) return;
      const evt = el.type === 'range' ? 'input' : 'change';
      el.addEventListener(evt, () => {
        STATE.remix[key] = el.type === 'checkbox' ? el.checked : transform(el.value);
        syncRemixInputsFromState();
        renderRemixStudio(evt === 'change');
      });
      if (el.type === 'range') el.addEventListener('change', () => pushRemixHistory());
    };

    bindRmx('rmx-color', 'colorMode');
    bindRmx('rmx-hue', 'hue', Number);
    bindRmx('rmx-sat', 'saturation', Number);
    bindRmx('rmx-contrast', 'contrast', Number);
    bindRmx('rmx-geometric', 'geometricMode');
    bindRmx('rmx-symmetry', 'symmetryMode');
    bindRmx('rmx-repeat', 'repeatCount', Number);
    bindRmx('rmx-rotation', 'rotation', Number);
    bindRmx('rmx-scale', 'scale', Number);
    bindRmx('rmx-brick', 'brickOffset');
    bindRmx('rmx-overlay', 'overlayMode');
    bindRmx('rmx-bg', 'backgroundMode');
    bindRmx('rmx-blend-type', 'blendPatternType');
    bindRmx('rmx-blend-mode', 'blendMode');
    bindRmx('rmx-blend-opacity', 'blendOpacity', Number);

    document.getElementById('remix-source-select')?.addEventListener('change', (e) => {
      if (e.target.value === '__pattern__') {
        sendCurrentPatternToRemix();
        return;
      }
      loadRemixSourceByArtworkId(Number(e.target.value));
    });
    document.getElementById('remix-file-input')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      loadRemixSourceFromUrl(url, file.name.replace(/\.[^.]+$/, ''));
      API.toast(`Loaded "${file.name}" into Remix Studio`, 'success');
    });
    document.getElementById('btn-remix-import-pattern')?.addEventListener('click', () => sendCurrentPatternToRemix());

    // Split slider interaction (clip-path keeps Original canvas 100% crisp & un-squished!)
    const slider = document.getElementById('remix-split-slider');
    const beforeCanvas = document.getElementById('remix-before-canvas');
    const divider = document.getElementById('remix-split-divider');
    const updateSplit = (pct) => {
      const val = Math.max(0, Math.min(100, Number(pct)));
      if (beforeCanvas) beforeCanvas.style.clipPath = `inset(0 ${100 - val}% 0 0)`;
      if (divider) divider.style.left = `${val}%`;
    };
    slider?.addEventListener('input', () => updateSplit(slider.value));
    updateSplit(50);

    // View mode toggles
    const splitBtn = document.getElementById('btn-rmx-view-split');
    const sideBtn = document.getElementById('btn-rmx-view-side');
    const captionEl = document.getElementById('remix-stage-caption');
    splitBtn?.addEventListener('click', () => {
      document.getElementById('remix-split-view').style.display = 'block';
      document.getElementById('remix-side-view').style.display = 'none';
      splitBtn.className = 'btn btn-sm btn-primary';
      sideBtn.className = 'btn btn-sm btn-outline';
      if (captionEl) captionEl.textContent = 'Drag across the artwork to compare Original vs. Remixed in real time. All transformations execute deterministically via Canvas API.';
    });
    sideBtn?.addEventListener('click', () => {
      document.getElementById('remix-split-view').style.display = 'none';
      document.getElementById('remix-side-view').style.display = 'grid';
      sideBtn.className = 'btn btn-sm btn-primary';
      splitBtn.className = 'btn btn-sm btn-outline';
      if (captionEl) captionEl.textContent = 'Comparing Original Source (left) alongside Transformed Remix (right). All transformations execute deterministically via Canvas API.';
      renderRemixStudio(false);
    });

    // Undo / Redo / Restore
    document.getElementById('btn-rmx-undo')?.addEventListener('click', () => {
      if (STATE.remixHistoryIdx > 0) {
        STATE.remixHistoryIdx--;
        STATE.remix = JSON.parse(STATE.remixHistory[STATE.remixHistoryIdx]);
        syncRemixInputsFromState();
        renderRemixStudio(false);
        updateRemixUndoButtons();
      }
    });
    document.getElementById('btn-rmx-redo')?.addEventListener('click', () => {
      if (STATE.remixHistoryIdx < STATE.remixHistory.length - 1) {
        STATE.remixHistoryIdx++;
        STATE.remix = JSON.parse(STATE.remixHistory[STATE.remixHistoryIdx]);
        syncRemixInputsFromState();
        renderRemixStudio(false);
        updateRemixUndoButtons();
      }
    });
    document.getElementById('btn-rmx-restore')?.addEventListener('click', () => {
      STATE.remix = Object.assign({}, RemixEngine.DEFAULT_STATE);
      syncRemixInputsFromState();
      renderRemixStudio(true);
      API.toast('Restored original composition.', 'info');
    });

    // Exports & Save
    document.getElementById('btn-rmx-dl-png')?.addEventListener('click', () => {
      if (!STATE.remixSourceDrawable) return;
      const hiRes = document.createElement('canvas');
      RemixEngine.renderRemix(hiRes, STATE.remixSourceDrawable, STATE.remix, 1200);
      downloadCanvasPng(hiRes, `motifbridge-remix-${Date.now()}.png`);
      API.toast('Exported 1200×1200 PNG remix!', 'success');
    });
    document.getElementById('btn-rmx-dl-svg')?.addEventListener('click', () => {
      const c = document.getElementById('remix-after-canvas');
      if (!c) return;
      const svg = RemixEngine.exportRemixAsSvg(c, `${STATE.remixSourceTitle} Remix`);
      downloadFile(svg, `motifbridge-remix-${Date.now()}.svg`, 'image/svg+xml;charset=utf-8');
      API.toast('Exported SVG remix!', 'success');
    });
    document.getElementById('btn-rmx-save')?.addEventListener('click', () => {
      const c = document.getElementById('remix-after-canvas');
      const thumb = document.createElement('canvas');
      thumb.width = 320;
      thumb.height = 320;
      thumb.getContext('2d').drawImage(c, 0, 0, 320, 320);

      promptSaveCreation('remix', `${STATE.remixSourceTitle} — Remix`, () => ({
        creation_type: 'remix',
        source_artwork_id: STATE.remixSourceArtworkId,
        config: { remix: STATE.remix, sourceTitle: STATE.remixSourceTitle },
        preview_data: thumb.toDataURL('image/jpeg', 0.82),
      }));
    });

    // AI / Curated Remix Direction Suggestions
    document.getElementById('btn-remix-ai-suggest')?.addEventListener('click', async () => {
      const bar = document.getElementById('remix-directions-bar');
      bar.style.display = 'block';
      bar.innerHTML = `<div class="studio-panel" style="display:flex;align-items:center;gap:10px;"><span class="spinner"></span><span>Generating creative remix directions…</span></div>`;
      try {
        const res = await API.request('api/remix_suggest.php', {
          method: 'POST',
          body: { title: STATE.remixSourceTitle, context: `Color: ${STATE.remix.colorMode}, Symmetry: ${STATE.remix.symmetryMode}` },
        });
        const cards = (res.directions || []).map((dir, i) => `
          <div class="card" style="padding:16px;">
            <strong style="display:block;color:var(--text-heading);margin-bottom:4px;">${API.escapeHtml(dir.name)}</strong>
            <p style="font-size:0.82rem;color:var(--text-secondary);margin-bottom:10px;">${API.escapeHtml(dir.rationale)}</p>
            <button type="button" class="btn btn-sm btn-primary" data-apply-remix-dir="${i}">Apply Direction</button>
          </div>
        `).join('');

        bar.innerHTML = `
          <div class="studio-panel">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;flex-wrap:wrap;">
              <strong>${API.escapeHtml(res.provider || 'Creative Remix Directions')}</strong>
              <button type="button" class="btn btn-sm btn-ghost" id="btn-close-remix-dirs">Dismiss</button>
            </div>
            ${res.notice ? `<p style="font-size:0.8rem;color:var(--text-muted);margin-bottom:12px;">${API.escapeHtml(res.notice)}</p>` : ''}
            <div class="grid-3">${cards}</div>
          </div>
        `;
        document.getElementById('btn-close-remix-dirs')?.addEventListener('click', () => { bar.style.display = 'none'; });
        bar.querySelectorAll('[data-apply-remix-dir]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const dir = res.directions[Number(btn.getAttribute('data-apply-remix-dir'))];
            if (!dir) return;
            STATE.remix = Object.assign({}, STATE.remix, {
              colorMode: dir.colorMode || 'original',
              symmetryMode: dir.symmetryMode || 'none',
              geometricMode: dir.geometricMode || 'none',
              overlayMode: dir.overlayMode || 'none',
              repeatCount: Math.max(1, Math.min(4, Number(dir.repeatCount) || 1)),
              rotation: Number(dir.rotation) || 0,
              blendOpacity: Number(dir.blendOpacity) || 20,
            });
            syncRemixInputsFromState();
            renderRemixStudio(true);
            API.toast(`Applied "${dir.name}" via deterministic Canvas engine!`, 'success');
          });
        });
      } catch (err) {
        bar.style.display = 'none';
        API.toast(err.message, 'error');
      }
    });

    syncRemixInputsFromState();
    pushRemixHistory();
  }

  /* ========================================================================
     SECTION 6: CULTURAL STORIES (ART STORYTELLER + CMS)
     ======================================================================== */
  async function fetchStories(isInitial = false) {
    const params = new URLSearchParams();
    if (!isInitial) {
      const q = document.getElementById('story-search')?.value?.trim();
      const region = document.getElementById('story-region')?.value;
      const discipline = document.getElementById('story-discipline')?.value;
      const medium = document.getElementById('story-medium')?.value;
      if (q) params.set('q', q);
      if (region) params.set('region', region);
      if (discipline) params.set('discipline', discipline);
      if (medium) params.set('medium', medium);
    }

    try {
      const data = await API.request(`api/stories.php?${params.toString()}`);
      STATE.stories = data.stories || [];
      if (isInitial) {
        populateSelect('story-region', data.facets?.regions || [], 'All Regions');
        populateSelect('story-discipline', data.facets?.disciplines || [], 'All Disciplines');
        populateSelect('story-medium', data.facets?.mediums || [], 'All Mediums');
      }
      renderStoriesGrid(STATE.stories);
    } catch (err) {
      document.getElementById('stories-list-grid').innerHTML =
        `<div class="empty-state" style="grid-column:1/-1;"><p>${API.escapeHtml(err.message)}</p></div>`;
    }
  }

  function renderStoriesGrid(list) {
    const grid = document.getElementById('stories-list-grid');
    if (!grid) return;
    if (!list.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>No cultural stories match your filter</h3><p>Try resetting filters or contribute a verified entry.</p></div>`;
      return;
    }

    grid.innerHTML = list.map((s) => `
      <article class="story-card">
        <div class="story-card-media">
          <img src="${API.escapeHtml(s.artwork_image || 'assets/artworks/indigo-compartment-study.svg')}" alt="${API.escapeHtml(s.title)}" loading="lazy">
        </div>
        <div class="story-card-body">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <span class="badge badge-indigo">${API.escapeHtml(s.region)}</span>
            <span class="badge badge-sage">Curated Educational</span>
          </div>
          <h3>${API.escapeHtml(s.title)}</h3>
          <p>${API.escapeHtml(s.summary)}</p>
          <div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:12px;">
            <strong>Community:</strong> ${API.escapeHtml(s.community)}<br>
            <strong>References:</strong> ${(s.references || []).length} verified source(s)
          </div>
          <div>
            <button type="button" class="btn btn-sm btn-primary" data-open-story="${s.id}">Read Full Story &amp; Sources</button>
          </div>
        </div>
      </article>
    `).join('');
  }

  function openStoryModal(id) {
    const s = STATE.stories.find((x) => x.id === Number(id));
    if (!s) return;

    document.getElementById('detail-modal-kicker').textContent = `Curated Educational Content • ${s.region} • ${s.discipline}`;
    document.getElementById('detail-modal-title').textContent = s.title;

    const refsHtml = (s.references || []).map((r) => `
      <div class="reference-item">
        <strong>${API.escapeHtml(r.title)}</strong> — ${API.escapeHtml(r.author_or_institution)}
        ${r.publication_year ? `(${API.escapeHtml(r.publication_year)})` : ''}
        <span class="badge badge-indigo" style="margin-left:6px;">${API.escapeHtml(r.source_type)}</span>
        ${r.notes ? `<div style="margin-top:4px;color:var(--text-secondary);">${API.escapeHtml(r.notes)}</div>` : ''}
        ${r.url ? `<div style="margin-top:4px;"><a href="${API.escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer" style="color:var(--color-terracotta);text-decoration:underline;">Visit Institution Archive ↗</a></div>` : ''}
      </div>
    `).join('');

    const locNote = window.MotifI18n?.getLocalizedTraditionNote(s.slug) || '';
    document.getElementById('detail-modal-body').innerHTML = `
      ${locNote ? `<div class="notice-banner indigo" style="margin-bottom:12px;"><div><strong>Localized Summary (Original Terminology Preserved):</strong> ${API.escapeHtml(locNote)}</div></div>` : ''}
      <div class="notice-banner sage" style="margin-bottom:16px;">
        <div><strong>Verified Educational Resource:</strong> Authored and referenced independently from AI-generated artwork interpretation. Contributor: ${API.escapeHtml(s.contributor_name)}.</div>
      </div>
      <div class="analysis-kv-grid" style="margin-bottom:18px;">
        <div class="analysis-kv"><strong>Region &amp; Community</strong><p>${API.escapeHtml(s.region)} — ${API.escapeHtml(s.community)}</p></div>
        <div class="analysis-kv"><strong>Medium &amp; Technique</strong><p>${API.escapeHtml(s.medium)} • ${API.escapeHtml(s.technique)}</p></div>
      </div>
      <div class="story-detail-section"><h4>Historical Context</h4><p>${API.escapeHtml(s.historical_context)}</p></div>
      <div class="story-detail-section"><h4>Materials &amp; Techniques</h4><p>${API.escapeHtml(s.materials_techniques)}</p></div>
      <div class="story-detail-section"><h4>Visual Characteristics</h4><p>${API.escapeHtml(s.visual_characteristics)}</p></div>
      <div class="story-detail-section"><h4>Contemporary Applications</h4><p>${API.escapeHtml(s.contemporary_applications)}</p></div>
      <div class="story-detail-section"><h4>Verified References &amp; Attribution</h4>${refsHtml || '<p>References pending review.</p>'}</div>
      ${s.hero_artwork_id ? `
        <div style="display:flex;gap:10px;align-items:center;padding-top:12px;border-top:1px solid var(--border-subtle);flex-wrap:wrap;">
          <button type="button" class="btn btn-sm btn-accent" data-modal-remix="${s.hero_artwork_id}">Remix Related Visual Study</button>
          <button type="button" class="btn btn-sm btn-outline" data-modal-a11y="${s.hero_artwork_id}">Listen in Accessibility Studio</button>
        </div>
      ` : ''}
    `;
    openModal('modal-detail');
  }

  function initStories() {
    ['story-region', 'story-discipline', 'story-medium'].forEach((id) => {
      document.getElementById(id)?.addEventListener('change', () => fetchStories(false));
    });
    let t = null;
    document.getElementById('story-search')?.addEventListener('input', () => {
      clearTimeout(t);
      t = setTimeout(() => fetchStories(false), 260);
    });
    document.getElementById('btn-story-reset')?.addEventListener('click', () => {
      ['story-search', 'story-region', 'story-discipline', 'story-medium'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      fetchStories(false);
    });

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-open-story]');
      if (btn) openStoryModal(btn.getAttribute('data-open-story'));
    });

    document.getElementById('btn-open-story-cms')?.addEventListener('click', () => {
      if (!STATE.user) {
        API.toast('Please sign in to contribute a verified cultural story.', 'info');
        openModal('modal-auth');
        return;
      }
      openModal('modal-story-cms');
    });

    document.getElementById('form-story-cms')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = Object.fromEntries(fd.entries());
      try {
        const res = await API.request('api/stories.php', { method: 'POST', body: payload });
        closeModal('modal-story-cms');
        e.target.reset();
        API.toast(res.message || 'Cultural story added!', 'success');
        fetchStories(true);
      } catch (err) {
        API.toast(err.message, 'error');
      }
    });
  }

  /* ========================================================================
     SECTION 7: ACCESSIBILITY STUDIO (VISUAL MODES, AUDIO, TACTILE SVG)
     ======================================================================== */
  function applyVisualA11yPrefs() {
    const html = document.documentElement;
    html.setAttribute('data-contrast', STATE.a11y.contrast);
    html.setAttribute('data-grayscale', String(STATE.a11y.grayscale));
    html.setAttribute('data-simplified', String(STATE.a11y.simplified));
    html.setAttribute('data-text-size', STATE.a11y.textSize);

    const setCard = (cardId, btnId, active, activeText, inactiveText) => {
      document.getElementById(cardId)?.classList.toggle('active', active);
      const b = document.getElementById(btnId);
      if (b) {
        b.setAttribute('aria-pressed', String(active));
        b.textContent = active ? activeText : inactiveText;
        b.className = active ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-outline';
      }
    };

    setCard('a11y-card-contrast', 'btn-a11y-contrast', STATE.a11y.contrast === 'high', 'High Contrast Active', 'Enable High Contrast');
    setCard('a11y-card-grayscale', 'btn-a11y-grayscale', STATE.a11y.grayscale, 'Grayscale Active', 'Enable Grayscale');
    setCard('a11y-card-simplified', 'btn-a11y-simplified', STATE.a11y.simplified, 'Simplified UI Active', 'Enable Simplified UI');

    document.querySelectorAll('[data-text-scale]').forEach((b) => {
      const active = b.getAttribute('data-text-scale') === STATE.a11y.textSize;
      b.className = active ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-outline';
    });

    try {
      localStorage.setItem('mb_a11y_prefs', JSON.stringify({
        contrast: STATE.a11y.contrast,
        grayscale: STATE.a11y.grayscale,
        simplified: STATE.a11y.simplified,
        textSize: STATE.a11y.textSize,
      }));
    } catch { /* ignore storage errors */ }
  }

  function loadAccessibilitySource(sourceValue) {
    const sel = document.getElementById('a11y-source-select');
    if (sel) sel.value = sourceValue;

    if (sourceValue === 'current_pattern') {
      STATE.a11y.tactilePatternConfig = null;
      const desc = PatternEngine.describePatternStructurally(STATE.pattern);
      STATE.a11y.currentDescription = desc;
      renderAccessibilityDescription(desc);
      renderTactilePreview();
      return;
    }

    if (sourceValue.startsWith('artwork_')) {
      const id = Number(sourceValue.replace('artwork_', ''));
      const art = STATE.artworks.find((a) => a.id === id);
      if (art) {
        const desc = {
          short_alt: `${art.title} — ${art.subtitle || art.discipline}`,
          full_narration: `${art.title}. ${art.visual_summary || ''} ${art.description} Attribution: ${art.attribution}.`,
          spatial_layout: art.visual_summary || art.description,
          shapes_and_patterns: `${formatLabel(art.pattern_type)} architecture inspired by ${art.discipline}.`,
          color_relationships: `Rendered in the ${formatLabel(art.color_palette)} palette (${art.medium}).`,
          visual_atmosphere: 'Structured, balanced visual rhythm organized for clear study and creative inspiration.',
          tactile_guidance: 'The tactile panel alongside maps this tradition’s geometric structure into simplified raised contours.',
        };
        STATE.a11y.currentDescription = desc;
        STATE.a11y.tactilePatternConfig = Object.assign({}, PatternEngine.DEFAULT_CONFIG, {
          patternType: art.pattern_type || 'grid_based',
          palette: art.color_palette || 'indigo_cream',
          seed: `ART-${art.id}-TACTILE`,
          repetition: art.pattern_type === 'radial' ? 1 : 2,
          symmetry: art.pattern_type === 'radial' ? 'radial' : 'four_way',
        });
        renderAccessibilityDescription(desc);
        renderTactilePreview();
      }
    }
  }

  function renderAccessibilityDescription(desc) {
    const box = document.getElementById('a11y-narration-text');
    const details = document.getElementById('a11y-structured-details');
    if (!box || !desc) return;

    const sentences = AudioNarrator.splitSentences(desc.full_narration);
    box.innerHTML = sentences.map((s, idx) =>
      `<span class="narration-sentence" data-sent-idx="${idx}">${API.escapeHtml(s)}</span> `
    ).join('');

    if (details) {
      details.innerHTML = `
        <div class="analysis-kv"><strong>Spatial Layout</strong><p>${API.escapeHtml(desc.spatial_layout || '')}</p></div>
        <div class="analysis-kv"><strong>Shapes &amp; Patterns</strong><p>${API.escapeHtml(desc.shapes_and_patterns || '')}</p></div>
        <div class="analysis-kv"><strong>Color Relationships</strong><p>${API.escapeHtml(desc.color_relationships || '')}</p></div>
        <div class="analysis-kv"><strong>Visual Atmosphere</strong><p>${API.escapeHtml(desc.visual_atmosphere || '')}</p></div>
      `;
    }
    if (window.MotifPhase3) window.MotifPhase3.updateBraillePreview(desc);
  }

  function renderTactilePreview() {
    const box = document.getElementById('tactile-preview-box');
    if (!box) return;
    const patCfg = STATE.a11y.tactilePatternConfig || STATE.pattern;
    const svg = TactileEngine.generateTactileSvg(patCfg, STATE.a11y.tactile, 540);
    box.innerHTML = svg;
  }

  function sendCurrentPatternToAccessibility() {
    STATE.a11y.tactilePatternConfig = null;
    navigate('accessibility');
    const sel = document.getElementById('a11y-source-select');
    if (sel && sel.options[0]) {
      sel.options[0].textContent = `Current Generated Pattern (${STATE.pattern.seed})`;
    }
    loadAccessibilitySource('current_pattern');
  }

  function populateVoices() {
    const sel = document.getElementById('a11y-voice-select');
    if (!sel) return;
    const voices = AudioNarrator.getVoices();
    if (!voices.length) return;
    const current = sel.value;
    sel.innerHTML = `<option value="">Browser Default Voice</option>` +
      voices.slice(0, 40).map((v) => `<option value="${API.escapeHtml(v.voiceURI)}">${API.escapeHtml(v.name)} (${API.escapeHtml(v.lang)})</option>`).join('');
    if (current) sel.value = current;
  }

  function initAccessibilityStudio() {
    // Restore saved display preferences
    try {
      const saved = JSON.parse(localStorage.getItem('mb_a11y_prefs') || 'null');
      if (saved) Object.assign(STATE.a11y, saved);
    } catch { /* ignore */ }
    applyVisualA11yPrefs();

    const toggleContrast = () => {
      STATE.a11y.contrast = STATE.a11y.contrast === 'high' ? 'standard' : 'high';
      applyVisualA11yPrefs();
    };
    document.getElementById('btn-a11y-contrast')?.addEventListener('click', toggleContrast);
    document.getElementById('btn-quick-contrast')?.addEventListener('click', toggleContrast);

    document.getElementById('btn-a11y-grayscale')?.addEventListener('click', () => {
      STATE.a11y.grayscale = !STATE.a11y.grayscale;
      applyVisualA11yPrefs();
    });
    document.getElementById('btn-a11y-simplified')?.addEventListener('click', () => {
      STATE.a11y.simplified = !STATE.a11y.simplified;
      applyVisualA11yPrefs();
    });
    document.querySelectorAll('[data-text-scale]').forEach((btn) => {
      btn.addEventListener('click', () => {
        STATE.a11y.textSize = btn.getAttribute('data-text-scale');
        applyVisualA11yPrefs();
      });
    });

    // Audio Narrator Setup
    AudioNarrator.setCallbacks({
      onSentence: (idx) => {
        document.querySelectorAll('.narration-sentence').forEach((el) => {
          el.classList.toggle('speaking', Number(el.getAttribute('data-sent-idx')) === idx);
        });
      },
      onState: ({ status }) => {
        const badge = document.getElementById('a11y-speech-status');
        if (badge) badge.textContent = formatLabel(status);
      },
    });

    populateVoices();
    if (window.speechSynthesis && 'onvoiceschanged' in window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = populateVoices;
    }

    document.getElementById('a11y-source-select')?.addEventListener('change', (e) => {
      AudioNarrator.stop();
      loadAccessibilitySource(e.target.value);
    });
    document.getElementById('a11y-voice-select')?.addEventListener('change', (e) => AudioNarrator.setVoice(e.target.value));
    document.getElementById('a11y-rate')?.addEventListener('input', (e) => {
      AudioNarrator.setRate(Number(e.target.value));
      document.getElementById('a11y-rate-val').textContent = `${Number(e.target.value).toFixed(1)}×`;
    });

    document.getElementById('btn-a11y-play')?.addEventListener('click', () => {
      if (!AudioNarrator.supported) {
        API.toast('Browser speech synthesis is not supported in this browser.', 'error');
        return;
      }
      const text = STATE.a11y.currentDescription?.full_narration || '';
      if (!text) loadAccessibilitySource('current_pattern');
      AudioNarrator.play(STATE.a11y.currentDescription?.full_narration || '');
    });
    document.getElementById('btn-a11y-pause')?.addEventListener('click', () => AudioNarrator.pause());
    document.getElementById('btn-a11y-resume')?.addEventListener('click', () => AudioNarrator.resume());
    document.getElementById('btn-a11y-stop')?.addEventListener('click', () => AudioNarrator.stop());

    document.getElementById('btn-a11y-ai-describe')?.addEventListener('click', async () => {
      const srcVal = document.getElementById('a11y-source-select')?.value || 'current_pattern';
      let title = `Generated Pattern (${STATE.pattern.seed})`;
      let raster = null;
      if (srcVal === 'current_pattern') {
        const c = document.createElement('canvas');
        PatternEngine.renderToCanvas(c, STATE.pattern, 512);
        raster = c.toDataURL('image/png');
      } else {
        const art = STATE.artworks.find((a) => `artwork_${a.id}` === srcVal);
        if (art) {
          title = art.title;
          try { raster = await API.rasterizeImageToPng(art.image_path, 512); } catch { /* ignore */ }
        }
      }

      try {
        const res = await API.request('api/describe.php', {
          method: 'POST',
          body: { title, context: STATE.a11y.currentDescription?.short_alt || '', raster_base64: raster },
        });
        if (res.description) {
          STATE.a11y.currentDescription = res.description;
          renderAccessibilityDescription(res.description);
          API.toast(`Generated live description via ${res.provider}`, 'success');
        } else {
          API.toast(res.notice || 'Using deterministic structural description.', 'info');
        }
      } catch (err) {
        API.toast(err.message, 'error');
      }
    });

    // Tactile Relief Studio Controls
    const bindTac = (id, key, valId, fmt) => {
      const el = document.getElementById(id);
      if (!el) return;
      const evt = el.type === 'range' ? 'input' : 'change';
      el.addEventListener(evt, () => {
        STATE.a11y.tactile[key] = el.type === 'checkbox' ? el.checked : Number(el.value);
        if (valId && fmt) document.getElementById(valId).textContent = fmt(STATE.a11y.tactile[key]);
        renderTactilePreview();
      });
    };
    bindTac('tac-depth', 'reliefDepthMm', 'tac-depth-val', (v) => `${v.toFixed(1)} mm`);
    bindTac('tac-thickness', 'lineThickness', 'tac-thickness-val', (v) => `${v.toFixed(1)} px`);
    bindTac('tac-separation', 'shapeSeparation', 'tac-separation-val', (v) => `${v}%`);
    bindTac('tac-simplify', 'simplification');
    bindTac('tac-high-contrast', 'highContrastOutline');

    const embossBtn = document.getElementById('btn-tac-mode-emboss');
    const heightBtn = document.getElementById('btn-tac-mode-height');
    embossBtn?.addEventListener('click', () => {
      STATE.a11y.tactile.previewMode = 'emboss';
      embossBtn.className = 'btn btn-sm btn-primary';
      heightBtn.className = 'btn btn-sm btn-outline';
      renderTactilePreview();
    });
    heightBtn?.addEventListener('click', () => {
      STATE.a11y.tactile.previewMode = 'heightmap';
      heightBtn.className = 'btn btn-sm btn-primary';
      embossBtn.className = 'btn btn-sm btn-outline';
      renderTactilePreview();
    });

    document.getElementById('btn-tac-dl-svg')?.addEventListener('click', () => {
      const patCfg = STATE.a11y.tactilePatternConfig || STATE.pattern;
      const svg = TactileEngine.generateTactileSvg(patCfg, STATE.a11y.tactile, 800);
      downloadFile(svg, `motifbridge-tactile-${(patCfg.seed || 'relief').toLowerCase()}.svg`, 'image/svg+xml;charset=utf-8');
      API.toast('Downloaded tactile-ready raised-relief SVG!', 'success');
    });
    document.getElementById('btn-tac-dl-heightmap')?.addEventListener('click', () => {
      const patCfg = STATE.a11y.tactilePatternConfig || STATE.pattern;
      TactileEngine.exportHeightmapPng(patCfg, STATE.a11y.tactile, `motifbridge-heightmap-${(patCfg.seed || 'relief').toLowerCase()}.png`);
      API.toast('Downloaded 1024×1024 3D grayscale heightmap PNG!', 'success');
    });
    document.getElementById('btn-tac-save')?.addEventListener('click', () => {
      const patCfg = STATE.a11y.tactilePatternConfig || STATE.pattern;
      promptSaveCreation('tactile', `Tactile Relief (${patCfg.seed || 'Study'})`, () => ({
        creation_type: 'tactile',
        seed: patCfg.seed || '',
        config: { pattern: patCfg, tactile: STATE.a11y.tactile },
        preview_data: TactileEngine.generateTactileSvg(patCfg, STATE.a11y.tactile, 360),
      }));
    });
  }

  /* ========================================================================
     SECTION 8: AUTHENTICATION & MY CREATIONS
     ======================================================================== */
  function updateAuthUI() {
    const trigger = document.getElementById('btn-auth-trigger');
    const controls = document.getElementById('creations-user-controls');
    const guest = document.getElementById('creations-guest-banner');
    const authed = document.getElementById('creations-authenticated-view');

    if (STATE.user) {
      const displayName = STATE.user.display_name || STATE.user.full_name;
      if (trigger) trigger.textContent = displayName.split(' ')[0];
      if (controls) {
        controls.innerHTML = `
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span class="badge badge-indigo">${API.escapeHtml(displayName)} (${API.escapeHtml(STATE.user.email)})</span>
            <button type="button" id="btn-signout" class="btn btn-sm btn-outline">Sign Out</button>
          </div>
        `;
        document.getElementById('btn-signout')?.addEventListener('click', performLogout);
      }
      if (guest) guest.style.display = 'none';
      if (authed) authed.style.display = 'block';
    } else {
      if (trigger) trigger.textContent = 'Sign In';
      if (controls) controls.innerHTML = '';
      if (guest) guest.style.display = 'block';
      if (authed) authed.style.display = 'none';
    }
    if (window.MotifPhase4) window.MotifPhase4.updateAdminAndBellUI();
  }

  async function performLogin(email, password) {
    try {
      const res = await API.request('auth/login.php', { method: 'POST', body: { email, password } });
      STATE.user = res.user;
      updateAuthUI();
      closeModal('modal-auth');
      API.toast(`Welcome back, ${res.user.display_name || res.user.full_name}!`, 'success');
      if (window.MotifPhase3) window.MotifPhase3.refreshWorkspace();
      fetchArtworks(true);
      if (STATE.currentSection === 'creations') loadMyCreations();
    } catch (err) {
      API.toast(err.message, 'error');
    }
  }

  async function performLogout() {
    try {
      await API.request('auth/logout.php', { method: 'POST', body: {} });
      STATE.user = null;
      STATE.savedCreations = [];
      STATE.savedAnalyses = [];
      updateAuthUI();
      API.toast('Signed out safely.', 'info');
    } catch (err) {
      API.toast(err.message, 'error');
    }
  }

  function promptSaveCreation(type, defaultTitle, payloadBuilder) {
    if (!STATE.user) {
      API.toast('Please sign in to save your creations to My Creations.', 'info');
      openModal('modal-auth');
      return;
    }
    STATE.pendingSaveAction = payloadBuilder;
    document.getElementById('save-creation-title').value = defaultTitle;
    document.getElementById('save-creation-desc').value = '';
    openModal('modal-save-creation');
  }

  async function loadMyCreations() {
    updateAuthUI();
    if (!STATE.user) return;
    const grid = document.getElementById('creations-grid');
    if (grid) grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><span class="spinner"></span></div>`;

    try {
      const [creRes, anaRes] = await Promise.all([
        API.request('api/creations.php'),
        API.request('api/analyses.php'),
      ]);
      STATE.savedCreations = creRes.creations || [];
      STATE.savedAnalyses = anaRes.analyses || [];
      renderMyCreationsGrid();
      if (window.MotifPhase3) window.MotifPhase3.refreshWorkspace();
    } catch (err) {
      if (grid) grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><p>${API.escapeHtml(err.message)}</p></div>`;
    }
  }

  function renderMyCreationsGrid() {
    const grid = document.getElementById('creations-grid');
    if (!grid) return;

    if (STATE.creationsTab === 'analyses') {
      if (!STATE.savedAnalyses.length) {
        grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>No Saved AI Analyses Yet</h3><p>Analyze an artwork in the AI Art Interpreter and click "Save Analysis".</p></div>`;
        return;
      }
      grid.innerHTML = STATE.savedAnalyses.map((item) => `
        <article class="card" style="display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <div style="display:flex;justify-content:space-between;gap:6px;margin-bottom:8px;">
              <span class="badge ${confidenceBadgeClass(item.confidence_level)}">${API.escapeHtml(item.confidence_level)} Confidence</span>
              <span class="badge badge-indigo">${API.escapeHtml(formatLabel(item.analysis_mode))}</span>
            </div>
            <h3 style="font-size:1.12rem;">${API.escapeHtml(item.artwork_title)}</h3>
            <p style="font-size:0.86rem;color:var(--text-secondary);">${API.escapeHtml((item.analysis?.summary || '').slice(0, 140))}…</p>
            <p style="font-size:0.75rem;color:var(--text-muted);">${API.escapeHtml(item.ai_provider)} • ${API.escapeHtml(item.created_at)}</p>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;">
            <button type="button" class="btn btn-sm btn-primary" data-view-saved-analysis="${item.id}">Open Report</button>
            <button type="button" class="btn btn-sm btn-outline" data-dl-saved-analysis="${item.id}">Download JSON</button>
            <button type="button" class="btn btn-sm btn-danger" data-del-saved-analysis="${item.id}">Delete</button>
          </div>
        </article>
      `).join('');
      return;
    }

    const filtered = STATE.creationsTab === 'all'
      ? STATE.savedCreations
      : STATE.savedCreations.filter((c) => c.creation_type === STATE.creationsTab);

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <h3>No Saved ${STATE.creationsTab === 'all' ? 'Creations' : formatLabel(STATE.creationsTab) + 's'} Yet</h3>
          <p>Create something in Pattern Studio, Remix Studio, or Accessibility Studio and save it here.</p>
          <button type="button" class="btn btn-primary" data-nav="studio">Open Pattern Studio</button>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map((c) => {
      let previewHtml = '';
      if (c.preview_data && c.preview_data.trim().startsWith('<svg')) {
        previewHtml = c.preview_data;
      } else if (c.preview_data && c.preview_data.startsWith('data:image/')) {
        previewHtml = `<img src="${API.escapeHtml(c.preview_data)}" alt="${API.escapeHtml(c.title)}">`;
      } else if (c.creation_type === 'pattern' && c.config) {
        previewHtml = PatternEngine.renderToSvgString(c.config, 320);
      } else {
        previewHtml = `<div style="padding:24px;text-align:center;color:var(--text-muted);">Saved ${API.escapeHtml(formatLabel(c.creation_type))}</div>`;
      }

      return `
        <article class="artwork-card">
          <div class="creation-preview-box">${previewHtml}</div>
          <div class="artwork-body">
            <div class="artwork-meta-row">
              <span class="badge badge-indigo">${API.escapeHtml(formatLabel(c.creation_type))}</span>
              ${c.collection_name ? `<span class="badge badge-sage">${API.escapeHtml(c.collection_name)}</span>` : ''}
              <span class="badge ${c.visibility === 'public' ? 'badge-gold' : 'badge-indigo'}">${c.visibility === 'public' ? 'Public' : 'Private'}</span>
            </div>
            <h3>${API.escapeHtml(c.title)}</h3>
            <p>${API.escapeHtml(c.description || 'Saved MotifBridge AI project configuration.')}</p>
            <div class="artwork-actions">
              <button type="button" class="btn btn-sm btn-primary" data-reopen-creation="${c.id}">Edit</button>
              <button type="button" class="btn btn-sm btn-outline" data-rename-creation="${c.id}">Rename</button>
              <button type="button" class="btn btn-sm btn-outline" data-dup-creation="${c.id}">Duplicate</button>
              <button type="button" class="btn btn-sm btn-outline" data-vis-creation="${c.id}">${c.visibility === 'public' ? 'Make Private' : 'Share Public'}</button>
              <button type="button" class="btn btn-sm btn-outline" data-history-creation="${c.id}">History</button>
              <button type="button" class="btn btn-sm btn-outline" data-dl-creation="${c.id}">Export</button>
              <button type="button" class="btn btn-sm btn-danger" data-del-creation="${c.id}">Delete</button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  function initAuthAndCreations() {
    updateAuthUI();

    document.getElementById('btn-auth-trigger')?.addEventListener('click', () => {
      if (STATE.user) navigate('creations');
      else openModal('modal-auth');
    });
    document.getElementById('btn-creations-signin')?.addEventListener('click', () => openModal('modal-auth'));
    document.getElementById('btn-creations-demo-login')?.addEventListener('click', () => performLogin('demo@motifbridge.ai', 'InnovArt2027!'));
    document.getElementById('btn-fill-demo-login')?.addEventListener('click', () => performLogin('demo@motifbridge.ai', 'InnovArt2027!'));

    // Toggle login/register/reset tabs (coordinated with phase3-app.js)
    const tabLogin = document.getElementById('tab-auth-login');
    const tabReg = document.getElementById('tab-auth-register');
    const fLogin = document.getElementById('form-login');
    const fReg = document.getElementById('form-register');
    if (tabLogin && !document.getElementById('tab-auth-reset')) {
      tabLogin.addEventListener('click', () => {
        tabLogin.classList.add('active'); tabReg.classList.remove('active');
        fLogin.style.display = 'block'; fReg.style.display = 'none';
      });
      tabReg?.addEventListener('click', () => {
        tabReg.classList.add('active'); tabLogin.classList.remove('active');
        fReg.style.display = 'block'; fLogin.style.display = 'none';
      });
    }

    fLogin?.addEventListener('submit', (e) => {
      e.preventDefault();
      performLogin(
        document.getElementById('login-email').value,
        document.getElementById('login-password').value
      );
    });

    fReg?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const res = await API.request('auth/register.php', {
          method: 'POST',
          body: {
            full_name: document.getElementById('reg-name').value,
            organization: document.getElementById('reg-org').value,
            email: document.getElementById('reg-email').value,
            password: document.getElementById('reg-password').value,
          },
        });
        STATE.user = res.user;
        updateAuthUI();
        closeModal('modal-auth');
        API.toast(res.message || 'Welcome to MotifBridge AI!', 'success');
        if (window.MotifPhase3) window.MotifPhase3.refreshWorkspace();
        fetchArtworks(true);
        if (STATE.currentSection === 'creations') loadMyCreations();
      } catch (err) {
        API.toast(err.message, 'error');
      }
    });

    // Save creation modal submit
    document.getElementById('form-save-creation')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (typeof STATE.pendingSaveAction !== 'function') return;
      const body = Object.assign({}, STATE.pendingSaveAction(), {
        title: document.getElementById('save-creation-title').value,
        description: document.getElementById('save-creation-desc').value,
        collection_id: document.getElementById('save-creation-collection')?.value || null,
        is_public_showcase: Boolean(document.getElementById('save-creation-showcase')?.checked),
      });
      try {
        const res = await API.request('api/creations.php', { method: 'POST', body });
        closeModal('modal-save-creation');
        API.toast(res.message || 'Saved to Workspace!', 'success');
        if (body.is_public_showcase && window.MotifExtensions) window.MotifExtensions.loadShowcase();
        if (window.MotifPhase3) window.MotifPhase3.refreshWorkspace();
      } catch (err) {
        API.toast(err.message, 'error');
      }
    });

    // My Creations Tabs
    document.querySelectorAll('[data-creation-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-creation-tab]').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        STATE.creationsTab = tab.getAttribute('data-creation-tab');
        renderMyCreationsGrid();
      });
    });

    // Creations grid action delegation
    document.addEventListener('click', async (e) => {
      const reopenBtn = e.target.closest('[data-reopen-creation]');
      if (reopenBtn) {
        const c = STATE.savedCreations.find((x) => x.id === Number(reopenBtn.getAttribute('data-reopen-creation')));
        if (!c) return;
        if (c.creation_type === 'pattern' && c.config) {
          applyPatternPreset(c.config);
          navigate('studio');
          API.toast(`Reopened "${c.title}" in Pattern Studio`, 'success');
        } else if (c.creation_type === 'tactile' && c.config) {
          if (c.config.pattern) STATE.a11y.tactilePatternConfig = c.config.pattern;
          if (c.config.tactile) Object.assign(STATE.a11y.tactile, c.config.tactile);
          navigate('accessibility');
          renderTactilePreview();
          API.toast(`Reopened "${c.title}" in Tactile Studio`, 'success');
        } else if (c.creation_type === 'remix' && c.config?.remix) {
          STATE.remix = Object.assign({}, RemixEngine.DEFAULT_STATE, c.config.remix);
          syncRemixInputsFromState();
          navigate('remix');
          if (c.source_artwork_id) loadRemixSourceByArtworkId(c.source_artwork_id);
          else renderRemixStudio(true);
          API.toast(`Reopened "${c.title}" in Remix Studio`, 'success');
        } else if (c.creation_type === 'design_concept' && c.config) {
          window.MotifPhase3?.loadSavedDesignConcept(c.config);
          API.toast(`Reopened "${c.title}" in Design Concept Studio`, 'success');
        }
      }

      const dlBtn = e.target.closest('[data-dl-creation]');
      if (dlBtn) {
        const c = STATE.savedCreations.find((x) => x.id === Number(dlBtn.getAttribute('data-dl-creation')));
        if (!c) return;
        if (c.creation_type === 'pattern' && c.config) {
          downloadFile(PatternEngine.renderToSvgString(c.config, 1000), `${c.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.svg`, 'image/svg+xml');
        } else if (c.creation_type === 'tactile' && c.config?.pattern) {
          downloadFile(TactileEngine.generateTactileSvg(c.config.pattern, c.config.tactile || {}, 800), `${c.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.svg`, 'image/svg+xml');
        } else if (c.creation_type === 'design_concept' && c.config?.pattern && c.config?.design && window.MotifDesignEngine) {
          const dim = window.MotifDesignEngine.DIMENSIONS[c.config.design.dimension] || window.MotifDesignEngine.DIMENSIONS.landscape;
          const hi = document.createElement('canvas');
          window.MotifDesignEngine.renderConcept(hi, c.config.pattern, c.config.design, dim.exportW, dim.exportH);
          downloadCanvasPng(hi, `${c.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`);
        } else if (c.preview_data && c.preview_data.startsWith('data:image/')) {
          const a = document.createElement('a'); a.href = c.preview_data; a.download = `${c.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.jpg`; a.click();
        }
      }

      const delBtn = e.target.closest('[data-del-creation]');
      if (delBtn) {
        const id = Number(delBtn.getAttribute('data-del-creation'));
        const item = STATE.savedCreations.find((x) => x.id === id);
        if (!window.confirm(`Delete "${item?.title || 'this creation'}" permanently?`)) return;
        try {
          await API.request('api/creations.php', { method: 'DELETE', body: { id } });
          STATE.savedCreations = STATE.savedCreations.filter((x) => x.id !== id);
          renderMyCreationsGrid();
          if (window.MotifPhase3) window.MotifPhase3.refreshWorkspace();
          API.toast('Creation deleted.', 'info');
        } catch (err) {
          API.toast(err.message, 'error');
        }
      }

      const viewAnaBtn = e.target.closest('[data-view-saved-analysis]');
      if (viewAnaBtn) {
        const item = STATE.savedAnalyses.find((x) => x.id === Number(viewAnaBtn.getAttribute('data-view-saved-analysis')));
        if (!item) return;
        navigate('interpreter');
        renderAnalysisResults({
          ok: true,
          is_sample_demo: item.is_sample_demo,
          provider: item.ai_provider,
          model: item.ai_model,
          mode: item.analysis_mode,
          artwork_title: item.artwork_title,
          analysis: item.analysis,
        });
      }

      const dlAnaBtn = e.target.closest('[data-dl-saved-analysis]');
      if (dlAnaBtn) {
        const item = STATE.savedAnalyses.find((x) => x.id === Number(dlAnaBtn.getAttribute('data-dl-saved-analysis')));
        if (item) downloadFile(JSON.stringify(item, null, 2), `saved-analysis-${item.id}.json`, 'application/json');
      }

      const delAnaBtn = e.target.closest('[data-del-saved-analysis]');
      if (delAnaBtn) {
        const id = Number(delAnaBtn.getAttribute('data-del-saved-analysis'));
        if (!window.confirm('Delete this saved artwork analysis permanently?')) return;
        try {
          await API.request('api/analyses.php', { method: 'DELETE', body: { id } });
          STATE.savedAnalyses = STATE.savedAnalyses.filter((x) => x.id !== id);
          renderMyCreationsGrid();
          if (window.MotifPhase3) window.MotifPhase3.refreshWorkspace();
          API.toast('Saved analysis deleted.', 'info');
        } catch (err) {
          API.toast(err.message, 'error');
        }
      }
    });
  }

  /* ========================================================================
     BOOTSTRAP APPLICATION
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initHero();
    initExplore();
    initInterpreter();
    initPatternStudio();
    initRemixStudio();
    initStories();
    initAccessibilityStudio();
    initAuthAndCreations();

    // Initialize 6-step InnovArt 2027 Guided Judge Demo
    window.MotifDemoGuide?.init({
      navigate,
      cycleHeroPattern,
      selectInterpreterSample,
      applyPatternPreset,
      sendCurrentPatternToRemix,
      sendCurrentPatternToAccessibility,
    });

    // Load initial DB-backed collections
    fetchArtworks(true);
    fetchStories(true);
    fetchPatternPresets();

    // Expose safe internal bridge for extensions.js & phase3-app.js
    window.MotifApp = {
      STATE,
      navigate,
      openModal,
      closeModal,
      refreshIcons,
      downloadFile,
      downloadCanvasPng,
      formatLabel,
      renderHeroCanvas,
      fetchArtworks,
      renderExploreGrid,
      openArtworkDetailModal,
      fetchStories,
      openStoryModal,
      selectInterpreterSample,
      showInterpreterPreview,
      renderAnalysisResults,
      runArtworkAnalysis,
      applyPatternPreset,
      syncPatternInputsFromState,
      renderPatternStudio,
      getPatternTargetDimensions,
      pushPatternHistory,
      syncRemixInputsFromState,
      renderRemixStudio,
      pushRemixHistory,
      renderAccessibilityDescription,
      loadMyCreations,
      renderMyCreationsGrid,
      promptSaveCreation,
      updateAuthUI,
    };

    if (window.MotifExtensions && typeof window.MotifExtensions.init === 'function') {
      window.MotifExtensions.init(window.MotifApp);
    }
    if (window.MotifPhase3 && typeof window.MotifPhase3.init === 'function') {
      window.MotifPhase3.init(window.MotifApp);
    }
    if (window.MotifPhase4 && typeof window.MotifPhase4.init === 'function') {
      window.MotifPhase4.init(window.MotifApp);
    }

    // Respect initial URL hash after all extension & workspace controllers are initialized
    const initialHash = window.location.hash.replace('#', '');
    if (VALID_SECTIONS.includes(initialHash) && initialHash !== 'home') {
      navigate(initialHash, false);
    }

    refreshIcons();
  });
})();
