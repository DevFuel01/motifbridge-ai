/**
 * MotifBridge AI — Phase-2 Feature Extensions Controller
 *
 * Powers:
 * 1. Animated Hero Toggle, Community Creative Showcase, Genuine Testimonials & Contact Form
 * 2. Interpreter Image Cropping, Side-by-Side Original vs. Analyzed Geometric Structure, Session History
 * 3. Pattern Studio Shape Replacement, Custom/Print Dimensions, Transparent Export, Drag-Pan & Fullscreen
 * 4. Remix Studio Element Rotation, Artistic Filters & Generate 4 Variations Strip
 * 5. Explore Collection Tabs, Favorites Toggle, Contributor Profiles & Related Artworks
 * 6. Verified Interactive Africa Heritage Map, Story Glossary, Documented Perspectives & Period/Country Filters
 * 7. AI Art Education & Creative Coach (Ask, Lessons, Practice Challenges, Live Design Critique & Studio Exercises)
 */

window.MotifExtensions = (() => {
  const API = window.MotifAPI;
  const PatternEngine = window.MotifPatternEngine;
  const RemixEngine = window.MotifRemixEngine;
  const StructureAnalyzer = window.MotifStructureAnalyzer;
  const AfricaMap = window.MotifAfricaMap;

  let APP = null;
  let heroAnimTimer = null;
  let heroAnimating = true;
  let sessionAnalysisHistory = [];
  let activeCollection = 'all';
  let panState = { x: 0, y: 0, dragging: false, startX: 0, startY: 0 };
  let activeStoryPinId = null;
  let coachLoaded = false;

  function init(appBridge) {
    APP = appBridge;
    initHeroAnimation();
    initShowcaseTestimonialsContact();
    initExploreEnhancements();
    initInterpreterEnhancements();
    initPatternStudioEnhancements();
    initRemixEnhancements();
    initHeritageMapAndStories();
    initCreativeCoach();
  }

  /* ========================================================================
     1. ANIMATED HERO, CREATIVE SHOWCASE, TESTIMONIALS & CONTACT FORM
     ======================================================================== */
  function initHeroAnimation() {
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const btn = document.getElementById('btn-hero-animate');
    heroAnimating = !prefersReduced;
    let angle = 0;

    const tick = () => {
      if (!heroAnimating) return;
      if (document.documentElement.getAttribute('data-simplified') === 'true') return;
      if (APP.STATE.currentSection !== 'home') return;

      const preset = APP.STATE.heroPresets[APP.STATE.heroIndex % APP.STATE.heroPresets.length];
      const canvas = document.getElementById('hero-pattern-canvas');
      if (!canvas || !preset) return;
      angle = (angle + 1.5) % 360;
      const pulse = Math.round(Math.sin((angle * Math.PI) / 180) * 6);
      PatternEngine.renderToCanvas(canvas, Object.assign({}, preset.config, {
        rotation: Math.round(angle / 3),
        shapeSize: Math.max(55, Math.min(92, (preset.config.shapeSize || 74) + pulse)),
      }), 560);
    };

    const start = () => {
      stop();
      heroAnimTimer = setInterval(tick, 180);
    };
    const stop = () => {
      if (heroAnimTimer) {
        clearInterval(heroAnimTimer);
        heroAnimTimer = null;
      }
    };

    if (btn) {
      btn.textContent = heroAnimating ? 'Pause Motion' : 'Animate';
      btn.setAttribute('aria-pressed', String(heroAnimating));
      btn.addEventListener('click', () => {
        heroAnimating = !heroAnimating;
        btn.textContent = heroAnimating ? 'Pause Motion' : 'Animate';
        btn.setAttribute('aria-pressed', String(heroAnimating));
        if (heroAnimating) start();
        else {
          stop();
          APP.renderHeroCanvas();
        }
      });
    }

    if (heroAnimating) start();
  }

  async function loadShowcase() {
    const grid = document.getElementById('home-showcase-grid');
    if (!grid) return;
    try {
      const res = await API.request('api/showcase.php');
      const items = res.showcase || [];
      if (!items.length) {
        grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>Community Showcase Open</h3><p>Save a pattern and check "Share to Public Showcase" to display your creation here with attribution.</p></div>`;
        return;
      }
      grid.innerHTML = items.slice(0, 6).map((item) => {
        let visual = '';
        if (item.preview_data && item.preview_data.trim().startsWith('<svg')) {
          visual = item.preview_data;
        } else if (item.preview_data && item.preview_data.startsWith('data:image/')) {
          visual = `<img src="${API.escapeHtml(item.preview_data)}" alt="${API.escapeHtml(item.title)}">`;
        } else if (item.config) {
          visual = PatternEngine.renderToSvgString(item.config, 360);
        }
        return `
          <article class="artwork-card">
            <div class="creation-preview-box">${visual}</div>
            <div class="artwork-body">
              <div class="artwork-meta-row">
                <span class="badge badge-sage">Shared With Permission</span>
                ${item.seed ? `<span class="badge badge-gold">${API.escapeHtml(item.seed)}</span>` : ''}
              </div>
              <h3>${API.escapeHtml(item.title)}</h3>
              <p>${API.escapeHtml(item.description || 'Original community creation generated in MotifBridge AI.')}</p>
              <div class="artwork-attribution">
                <strong>Creator:</strong> ${API.escapeHtml(item.creator_name)}${item.creator_org ? ` (${API.escapeHtml(item.creator_org)})` : ''}
              </div>
              ${item.creation_type === 'pattern' && item.config ? `
                <button type="button" class="btn btn-sm btn-outline" data-showcase-load='${API.escapeHtml(JSON.stringify(item.config))}'>Load Seed in Pattern Studio</button>
              ` : ''}
            </div>
          </article>
        `;
      }).join('');

      grid.querySelectorAll('[data-showcase-load]').forEach((btn) => {
        btn.addEventListener('click', () => {
          try {
            const cfg = JSON.parse(btn.getAttribute('data-showcase-load'));
            APP.applyPatternPreset(cfg);
            APP.navigate('studio');
            API.toast('Loaded community showcase seed in Pattern Studio!', 'success');
          } catch { /* ignore */ }
        });
      });
    } catch {
      grid.innerHTML = '';
    }
  }

  async function loadTestimonials() {
    const grid = document.getElementById('home-testimonials-grid');
    if (!grid) return;
    try {
      const res = await API.request('api/testimonials.php');
      const list = res.testimonials || [];
      if (!list.length) {
        grid.innerHTML = `
          <div class="empty-state" style="grid-column:1/-1;">
            <h3>Authentic Feedback Ledger — No Fabricated Quotes</h3>
            <p style="max-width:56ch;margin:8px auto 14px;">
              MotifBridge AI only publishes real feedback submitted by artists, educators, judges, and visitors. Explore the studios and be among the first to share a genuine reflection!
            </p>
            <button type="button" class="btn btn-primary btn-sm" id="btn-empty-testimonial">Leave Authentic Feedback</button>
          </div>
        `;
        document.getElementById('btn-empty-testimonial')?.addEventListener('click', () => APP.openModal('modal-testimonial'));
        return;
      }
      grid.innerHTML = list.map((t) => `
        <article class="card">
          <p style="font-style:italic;font-size:0.94rem;color:var(--text-primary);">“${API.escapeHtml(t.quote)}”</p>
          <div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--border-subtle);font-size:0.82rem;">
            <strong style="color:var(--text-heading);">${API.escapeHtml(t.author_name)}</strong>
            <div style="color:var(--text-muted);">${API.escapeHtml(t.author_role)}</div>
          </div>
        </article>
      `).join('');
    } catch {
      grid.innerHTML = '';
    }
  }

  function initShowcaseTestimonialsContact() {
    loadShowcase();
    loadTestimonials();

    document.getElementById('btn-open-testimonial-modal')?.addEventListener('click', () => {
      if (APP.STATE.user) {
        const nameEl = document.getElementById('testi-name');
        const roleEl = document.getElementById('testi-role');
        if (nameEl && !nameEl.value) nameEl.value = APP.STATE.user.full_name || '';
        if (roleEl && !roleEl.value) roleEl.value = APP.STATE.user.organization || 'Creator';
      }
      APP.openModal('modal-testimonial');
    });

    document.getElementById('form-testimonial')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(e.target).entries());
      try {
        const res = await API.request('api/testimonials.php', { method: 'POST', body: payload });
        APP.closeModal('modal-testimonial');
        e.target.reset();
        API.toast(res.message || 'Feedback published!', 'success');
        loadTestimonials();
      } catch (err) {
        API.toast(err.message, 'error');
      }
    });

    document.getElementById('form-contact')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(e.target).entries());
      try {
        const res = await API.request('api/contact.php', { method: 'POST', body: payload });
        e.target.reset();
        API.toast(res.message || 'Message received by DevFuel Technologies Ltd.!', 'success');
      } catch (err) {
        API.toast(err.message, 'error');
      }
    });
  }

  /* ========================================================================
     2. EXPLORE COLLECTIONS, FAVORITES & ARTIST PROFILES
     ======================================================================== */
  async function loadFilteredExploreByCollection() {
    const params = new URLSearchParams();
    params.set('collection', activeCollection);
    const map = {
      q: 'explore-search',
      region: 'explore-region',
      discipline: 'explore-discipline',
      pattern_type: 'explore-pattern',
      color_palette: 'explore-palette',
      medium: 'explore-medium',
    };
    for (const [k, id] of Object.entries(map)) {
      const val = document.getElementById(id)?.value?.trim();
      if (val) params.set(k, val);
    }
    try {
      const data = await API.request(`api/artworks.php?${params.toString()}`);
      APP.renderExploreGrid(data.artworks || []);
    } catch (err) {
      API.toast(err.message, 'error');
    }
  }

  async function openArtistProfileModal(artistId = null) {
    try {
      if (artistId) {
        const res = await API.request(`api/artists.php?id=${artistId}`);
        const ar = res.artist;
        document.getElementById('detail-modal-kicker').textContent = `Verified Contributor Profile • ${ar.region} (${ar.country})`;
        document.getElementById('detail-modal-title').textContent = ar.name;
        document.getElementById('detail-modal-body').innerHTML = `
          <div style="display:grid;gap:14px;">
            <span class="badge badge-sage" style="width:fit-content;">${API.escapeHtml(ar.role_title)}</span>
            <p style="margin:0;">${API.escapeHtml(ar.bio)}</p>
            <div class="analysis-kv-grid">
              <div class="analysis-kv"><strong>Visual Specialty</strong><p>${API.escapeHtml(ar.specialty)}</p></div>
              <div class="analysis-kv"><strong>Attribution Standard</strong><p>${API.escapeHtml(ar.attribution_note)}</p></div>
            </div>
            <div>
              <strong class="field-label" style="display:block;margin-bottom:8px;">Contributed Visual Studies (${(ar.artworks || []).length})</strong>
              <div class="grid-3" style="gap:10px;">
                ${(ar.artworks || []).map((a) => `
                  <button type="button" class="sample-thumb-btn" data-art-detail="${a.id}">
                    <img src="${API.escapeHtml(a.image_path)}" alt="${API.escapeHtml(a.title)}">
                    <span>${API.escapeHtml(a.title)}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
        `;
        APP.openModal('modal-detail');
      } else {
        const res = await API.request('api/artists.php');
        const list = res.artists || [];
        document.getElementById('detail-modal-kicker').textContent = 'MotifBridge AI Discovery Library';
        document.getElementById('detail-modal-title').textContent = 'Verified Contributor & Studio Profiles';
        document.getElementById('detail-modal-body').innerHTML = `
          <div style="display:grid;gap:14px;">
            ${list.map((ar) => `
              <div class="card" style="padding:16px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                  <strong>${API.escapeHtml(ar.name)}</strong>
                  <span class="badge badge-indigo">${API.escapeHtml(ar.region)}</span>
                </div>
                <p style="font-size:0.86rem;color:var(--text-secondary);margin-bottom:10px;">${API.escapeHtml(ar.bio)}</p>
                <button type="button" class="btn btn-sm btn-outline" data-artist-profile="${ar.id}">View Profile &amp; Studies</button>
              </div>
            `).join('')}
          </div>
        `;
        APP.openModal('modal-detail');
      }
    } catch (err) {
      API.toast(err.message, 'error');
    }
  }

  function initExploreEnhancements() {
    document.querySelectorAll('[data-explore-collection]').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-explore-collection]').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        activeCollection = tab.getAttribute('data-explore-collection');
        if (activeCollection === 'favorites' && !APP.STATE.user) {
          API.toast('Sign in to view your saved Favorite artworks!', 'info');
          APP.openModal('modal-auth');
          return;
        }
        loadFilteredExploreByCollection();
      });
    });

    document.getElementById('btn-open-artists-directory')?.addEventListener('click', () => openArtistProfileModal(null));

    document.addEventListener('click', async (e) => {
      const favBtn = e.target.closest('[data-fav-artwork]');
      if (favBtn) {
        e.stopPropagation();
        if (!APP.STATE.user) {
          API.toast('Sign in (or use Demo Curator) to save artworks to Favorites.', 'info');
          APP.openModal('modal-auth');
          return;
        }
        const artId = Number(favBtn.getAttribute('data-fav-artwork'));
        try {
          const res = await API.request('api/favorites.php', { method: 'POST', body: { artwork_id: artId } });
          const art = APP.STATE.artworks.find((a) => a.id === artId);
          if (art) {
            art.is_favorited = res.favorited;
            art.favorites_count = res.favorites_count;
          }
          document.querySelectorAll(`[data-fav-artwork="${artId}"]`).forEach((b) => {
            if (b.classList.contains('fav-btn')) {
              b.classList.toggle('active', res.favorited);
              b.textContent = res.favorited ? '♥' : '♡';
              b.setAttribute('aria-label', res.favorited ? 'Remove from favorites' : 'Save to favorites');
            } else {
              b.textContent = res.favorited ? '♥ Favorited' : '♡ Save to Favorites';
            }
          });
          API.toast(res.message, 'success');
          if (activeCollection === 'favorites') loadFilteredExploreByCollection();
        } catch (err) {
          API.toast(err.message, 'error');
        }
      }

      const artistBtn = e.target.closest('[data-artist-profile]');
      if (artistBtn) {
        e.stopPropagation();
        openArtistProfileModal(Number(artistBtn.getAttribute('data-artist-profile')));
      }
    });
  }

  /* ========================================================================
     3. INTERPRETER: CROP TOOL, SIDE-BY-SIDE GEOMETRIC STRUCTURE & HISTORY
     ======================================================================== */
  function initInterpreterEnhancements() {
    const panel = document.getElementById('interpreter-crop-panel');
    document.getElementById('btn-toggle-crop-panel')?.addEventListener('click', () => {
      if (panel) panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
    });

    const xSlider = document.getElementById('crop-x');
    const ySlider = document.getElementById('crop-y');
    const sizeSlider = document.getElementById('crop-size');

    document.querySelectorAll('[data-crop-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = btn.getAttribute('data-crop-preset');
        if (preset === 'full') { xSlider.value = 0; ySlider.value = 0; sizeSlider.value = 100; }
        else if (preset === 'center_sq') { xSlider.value = 10; ySlider.value = 10; sizeSlider.value = 80; }
        else if (preset === 'detail') { xSlider.value = 20; ySlider.value = 20; sizeSlider.value = 60; }
      });
    });

    document.getElementById('btn-apply-crop')?.addEventListener('click', async () => {
      const img = document.getElementById('interpreter-preview-img');
      if (!img || !img.src) return;
      try {
        const wPct = Number(sizeSlider.value);
        const xPct = Math.min(100 - wPct, Number(xSlider.value));
        const yPct = Math.min(100 - wPct, Number(ySlider.value));
        const cropped = await StructureAnalyzer.cropImage(img, { xPct, yPct, wPct, hPct: wPct }, `${(APP.STATE.interpreter.title || 'artwork').replace(/[^a-z0-9]+/gi, '_')}_crop.png`);
        APP.STATE.interpreter.sourceType = 'upload';
        APP.STATE.interpreter.file = cropped.file;
        APP.STATE.interpreter.previewUrl = cropped.dataUrl;
        APP.showInterpreterPreview(cropped.dataUrl, `${APP.STATE.interpreter.title || 'Artwork'} (Cropped ${cropped.width}×${cropped.height})`);
        if (panel) panel.style.display = 'none';
        API.toast(`Applied crop (${cropped.width}×${cropped.height}px) ready for analysis!`, 'success');
      } catch (err) {
        API.toast(err.message, 'error');
      }
    });

    document.getElementById('btn-reset-crop')?.addEventListener('click', () => {
      xSlider.value = 0; ySlider.value = 0; sizeSlider.value = 100;
      if (APP.STATE.interpreter.sampleKey) {
        APP.selectInterpreterSample(APP.STATE.interpreter.sampleKey, false);
      }
    });
  }

  function afterAnalysisRendered(resp) {
    if (!resp || !resp.analysis) return;

    // 1. Add to In-Interpreter Session History
    const existingIdx = sessionAnalysisHistory.findIndex((h) => h.artwork_title === resp.artwork_title && h.mode === resp.mode);
    if (existingIdx >= 0) sessionAnalysisHistory.splice(existingIdx, 1);
    sessionAnalysisHistory.unshift({
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      artwork_title: resp.artwork_title || 'Artwork Analysis',
      mode: resp.mode || 'comprehensive',
      provider: resp.provider || '',
      response: resp,
    });
    if (sessionAnalysisHistory.length > 8) sessionAnalysisHistory.pop();
    renderInterpreterHistory();

    // 2. Inject Advanced Side-by-Side Original vs. Analyzed Geometric Structure Comparison Card
    const stack = document.querySelector('#interpreter-results-area .analysis-stack');
    const previewImg = document.getElementById('interpreter-preview-img');
    if (!stack || !previewImg || !previewImg.src) return;

    const card = document.createElement('div');
    card.className = 'analysis-card';
    card.style.borderLeft = '4px solid var(--color-terracotta)';
    card.innerHTML = `
      <div class="analysis-card-head">
        <h3>Side-by-Side Visual Comparison: Original vs. Analyzed Geometric Structure</h3>
        <span class="badge badge-terracotta">Deterministic Structural Overlay</span>
      </div>
      <div style="display:flex;gap:12px;flex-wrap:wrap;font-size:0.82rem;margin-bottom:8px;">
        <label style="display:inline-flex;align-items:center;gap:5px;"><input type="checkbox" id="struct-edges" checked> Edge Contours</label>
        <label style="display:inline-flex;align-items:center;gap:5px;"><input type="checkbox" id="struct-sym" checked> Symmetry Axes</label>
        <label style="display:inline-flex;align-items:center;gap:5px;"><input type="checkbox" id="struct-grid" checked> Modular Grid</label>
        <label style="display:inline-flex;align-items:center;gap:5px;"><input type="checkbox" id="struct-zones"> Quantized Color Regions</label>
      </div>
      <div class="structure-compare-grid">
        <div class="structure-canvas-card">
          <header>Original Artwork</header>
          <canvas id="struct-orig-canvas" width="360" height="360"></canvas>
        </div>
        <div class="structure-canvas-card">
          <header>Analyzed Geometric Structure</header>
          <canvas id="struct-geo-canvas" width="360" height="360"></canvas>
        </div>
      </div>
      <p id="struct-metrics-caption" style="font-size:0.8rem;color:var(--text-muted);margin:10px 0 0;"></p>
    `;

    // Insert right after the Executive Summary card
    const insertTarget = stack.children[2] || null;
    stack.insertBefore(card, insertTarget);

    const drawStructure = () => {
      const origC = document.getElementById('struct-orig-canvas');
      const geoC = document.getElementById('struct-geo-canvas');
      if (!origC || !geoC) return;
      const metrics = StructureAnalyzer.renderGeometricComparison(origC, geoC, previewImg, {
        showEdges: document.getElementById('struct-edges')?.checked,
        showSymmetry: document.getElementById('struct-sym')?.checked,
        showGrid: document.getElementById('struct-grid')?.checked,
        showColorZones: document.getElementById('struct-zones')?.checked,
      });
      const cap = document.getElementById('struct-metrics-caption');
      if (cap && metrics) {
        cap.textContent = `Measured Horizontal Mirror Correlation: ${metrics.hSymPct}% • Vertical Mirror Correlation: ${metrics.vSymPct}% • Structural Edge Density: ${metrics.edgeDensityPct}%`;
      }
    };

    if (previewImg.complete) drawStructure();
    else previewImg.addEventListener('load', drawStructure, { once: true });

    ['struct-edges', 'struct-sym', 'struct-grid', 'struct-zones'].forEach((id) => {
      document.getElementById(id)?.addEventListener('change', drawStructure);
    });
  }

  function renderInterpreterHistory() {
    const list = document.getElementById('interpreter-history-list');
    if (!list) return;
    if (!sessionAnalysisHistory.length) return;
    list.innerHTML = sessionAnalysisHistory.map((item, idx) => `
      <button type="button" class="history-item-btn" data-reload-history="${idx}">
        <span><strong>${API.escapeHtml(item.artwork_title)}</strong><br><small style="color:var(--text-muted);">${API.escapeHtml(APP.formatLabel(item.mode))} • ${item.timestamp}</small></span>
        <span class="badge badge-indigo">View</span>
      </button>
    `).join('');
    list.querySelectorAll('[data-reload-history]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const entry = sessionAnalysisHistory[Number(btn.getAttribute('data-reload-history'))];
        if (entry?.response) APP.renderAnalysisResults(entry.response);
      });
    });
  }

  /* ========================================================================
     4. PATTERN STUDIO: SHAPES, CUSTOM/PRINT DIMS, TRANSPARENT BG, PAN & FULLSCREEN
     ======================================================================== */
  function applyPanZoomTransform() {
    const frame = document.getElementById('pat-canvas-frame');
    if (!frame) return;
    frame.style.transform = `translate(${panState.x}px, ${panState.y}px) scale(${APP.STATE.patternZoom.toFixed(2)})`;
  }

  function initPatternStudioEnhancements() {
    document.getElementById('pat-shape-family')?.addEventListener('change', (e) => {
      APP.STATE.pattern.shapeFamily = e.target.value;
      APP.renderPatternStudio(true);
    });

    const presetSel = document.getElementById('pat-canvas-preset');
    const customBox = document.getElementById('pat-custom-dims');
    presetSel?.addEventListener('change', (e) => {
      APP.STATE.pattern.canvasPreset = e.target.value;
      if (customBox) customBox.style.display = e.target.value === 'custom' ? 'grid' : 'none';
      APP.renderPatternStudio(true);
    });

    ['pat-custom-w', 'pat-custom-h'].forEach((id) => {
      document.getElementById(id)?.addEventListener('change', () => {
        APP.STATE.pattern.canvasWidth = Number(document.getElementById('pat-custom-w').value) || 600;
        APP.STATE.pattern.canvasHeight = Number(document.getElementById('pat-custom-h').value) || 600;
        APP.renderPatternStudio(true);
      });
    });

    document.getElementById('pat-transparent-bg')?.addEventListener('change', (e) => {
      APP.STATE.pattern.transparentBg = e.target.checked;
      APP.renderPatternStudio(true);
    });

    // High-Resolution 300-DPI Printable PNG Export
    document.getElementById('btn-pat-dl-print')?.addEventListener('click', () => {
      const dims = APP.getPatternTargetDimensions();
      const hiRes = document.createElement('canvas');
      PatternEngine.renderToCanvas(hiRes, APP.STATE.pattern, dims.printW, dims.printH);
      APP.downloadCanvasPng(hiRes, `motifbridge-print-${dims.printW}x${dims.printH}-${APP.STATE.pattern.seed.toLowerCase()}.png`);
      API.toast(`Exported printable ${dims.printW}×${dims.printH}px PNG!`, 'success');
    });

    // Override SVG export to respect current custom aspect ratio
    document.getElementById('btn-pat-dl-svg')?.addEventListener('click', (e) => {
      const dims = APP.getPatternTargetDimensions();
      if (dims.w !== dims.h) {
        e.stopImmediatePropagation();
        const svg = PatternEngine.renderToSvgString(APP.STATE.pattern, dims.w * 2, dims.h * 2);
        APP.downloadFile(svg, `motifbridge-${dims.w}x${dims.h}-${APP.STATE.pattern.seed.toLowerCase()}.svg`, 'image/svg+xml;charset=utf-8');
        API.toast(`Exported ${dims.w * 2}×${dims.h * 2} vector SVG!`, 'success');
      }
    }, true);

    // Drag-to-Pan on Pattern Viewport
    const viewport = document.getElementById('pat-canvas-viewport');
    viewport?.addEventListener('mousedown', (e) => {
      panState.dragging = true;
      panState.startX = e.clientX - panState.x;
      panState.startY = e.clientY - panState.y;
    });
    window.addEventListener('mousemove', (e) => {
      if (!panState.dragging) return;
      panState.x = Math.max(-260, Math.min(260, e.clientX - panState.startX));
      panState.y = Math.max(-260, Math.min(260, e.clientY - panState.startY));
      applyPanZoomTransform();
    });
    window.addEventListener('mouseup', () => { panState.dragging = false; });

    document.getElementById('btn-pat-pan-reset')?.addEventListener('click', () => {
      panState.x = 0; panState.y = 0;
      APP.STATE.patternZoom = 1;
      document.getElementById('pat-zoom-label').textContent = '100%';
      applyPanZoomTransform();
    });

    // Full-Screen Studio Toggle
    const stageCard = document.getElementById('pat-stage-card');
    const fsBtn = document.getElementById('btn-pat-fullscreen');
    const toggleFs = () => {
      if (!stageCard) return;
      const on = stageCard.classList.toggle('is-fullscreen');
      if (fsBtn) fsBtn.textContent = on ? 'Exit Full Screen' : 'Full Screen';
    };
    fsBtn?.addEventListener('click', toggleFs);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && stageCard?.classList.contains('is-fullscreen')) toggleFs();
    });

    // Coach Critique & Exercise Banner hooks
    document.getElementById('btn-pat-to-coach')?.addEventListener('click', () => runCoachCritiqueCurrentPattern());
    document.getElementById('btn-studio-ask-critique')?.addEventListener('click', () => runCoachCritiqueCurrentPattern());
    document.getElementById('btn-studio-dismiss-coach')?.addEventListener('click', () => {
      const b = document.getElementById('studio-coach-banner');
      if (b) b.style.display = 'none';
    });
  }

  /* ========================================================================
     5. REMIX STUDIO: ELEMENT ROTATION, ARTISTIC FILTERS & 4 VARIATIONS
     ======================================================================== */
  function initRemixEnhancements() {
    const elemRot = document.getElementById('rmx-elem-rot');
    elemRot?.addEventListener('input', () => {
      APP.STATE.remix.elementRotation = Number(elemRot.value);
      document.getElementById('rmx-elem-rot-val').textContent = `${elemRot.value}°`;
      APP.renderRemixStudio(false);
    });
    elemRot?.addEventListener('change', () => APP.pushRemixHistory());

    document.getElementById('rmx-elem-alt')?.addEventListener('change', (e) => {
      APP.STATE.remix.alternateElementRot = e.target.checked;
      APP.renderRemixStudio(true);
    });

    document.getElementById('rmx-filter')?.addEventListener('change', (e) => {
      APP.STATE.remix.artisticFilter = e.target.value;
      APP.renderRemixStudio(true);
    });

    document.getElementById('btn-rmx-variations')?.addEventListener('click', () => {
      if (!APP.STATE.remixSourceDrawable) {
        API.toast('Select or import a source artwork first.', 'info');
        return;
      }
      const strip = document.getElementById('remix-variations-strip');
      if (!strip) return;
      const presets = RemixEngine.buildVariationPresets(APP.STATE.remix);
      strip.style.display = 'grid';
      strip.innerHTML = presets.map((p, idx) => `
        <button type="button" class="variation-card" data-apply-var="${idx}">
          <canvas id="rmx-var-canvas-${idx}" width="180" height="180"></canvas>
          <span>${API.escapeHtml(p.label)}</span>
        </button>
      `).join('');

      presets.forEach((p, idx) => {
        const c = document.getElementById(`rmx-var-canvas-${idx}`);
        if (c) RemixEngine.renderRemix(c, APP.STATE.remixSourceDrawable, p.state, 180);
      });

      strip.querySelectorAll('[data-apply-var]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = presets[Number(btn.getAttribute('data-apply-var'))];
          if (!p) return;
          APP.STATE.remix = Object.assign({}, p.state);
          APP.syncRemixInputsFromState();
          const filterSel = document.getElementById('rmx-filter');
          if (filterSel) filterSel.value = APP.STATE.remix.artisticFilter || 'none';
          const er = document.getElementById('rmx-elem-rot');
          if (er) { er.value = APP.STATE.remix.elementRotation || 0; document.getElementById('rmx-elem-rot-val').textContent = `${er.value}°`; }
          const ea = document.getElementById('rmx-elem-alt');
          if (ea) ea.checked = Boolean(APP.STATE.remix.alternateElementRot);
          APP.renderRemixStudio(true);
          API.toast(`Applied "${p.label}" variation!`, 'success');
        });
      });
    });
  }

  /* ========================================================================
     6. INTERACTIVE AFRICA HERITAGE MAP, GLOSSARY & RICH STORY FILTERS
     ======================================================================== */
  async function fetchStoriesEnhanced(isInitial = false) {
    const params = new URLSearchParams();
    if (!isInitial) {
      const fields = {
        q: 'story-search',
        country: 'story-country',
        region: 'story-region',
        discipline: 'story-discipline',
        historical_period: 'story-period',
        educational_collection: 'story-collection',
      };
      for (const [k, id] of Object.entries(fields)) {
        const v = document.getElementById(id)?.value?.trim();
        if (v) params.set(k, v);
      }
    }
    try {
      const data = await API.request(`api/stories.php?${params.toString()}`);
      APP.STATE.stories = data.stories || [];
      if (isInitial) {
        const fill = (id, opts, def) => {
          const el = document.getElementById(id);
          if (!el) return;
          el.innerHTML = `<option value="">${def}</option>` + (opts || []).map((o) => `<option value="${API.escapeHtml(o)}">${API.escapeHtml(o)}</option>`).join('');
        };
        fill('story-country', data.facets?.countries, 'All Countries');
        fill('story-period', data.facets?.periods, 'All Periods');
        fill('story-collection', data.facets?.collections, 'All Collections');
      }
      refreshHeritageMap();
      renderEnhancedStoriesGrid(APP.STATE.stories);
    } catch { /* fallback handled by app.js */ }
  }

  function renderEnhancedStoriesGrid(list) {
    const grid = document.getElementById('stories-list-grid');
    if (!grid) return;
    if (!list.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>No cultural stories match these filters</h3><p>Reset filters or click "Show All" on the Africa Heritage Map.</p></div>`;
      return;
    }
    grid.innerHTML = list.map((s) => `
      <article class="story-card">
        <div class="story-card-media">
          <img src="${API.escapeHtml(s.artwork_image || 'assets/artworks/indigo-compartment-study.svg')}" alt="${API.escapeHtml(s.title)}" loading="lazy">
        </div>
        <div class="story-card-body">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <span class="badge badge-indigo">${API.escapeHtml(s.country || s.region)}</span>
            <span class="badge badge-gold">${API.escapeHtml(s.historical_period || '')}</span>
          </div>
          <h3>${API.escapeHtml(s.title)}</h3>
          <p>${API.escapeHtml(s.summary)}</p>
          <div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:12px;">
            <strong>Community:</strong> ${API.escapeHtml(s.community)}<br>
            <strong>Collection:</strong> ${API.escapeHtml(s.educational_collection || '')} • ${(s.references || []).length} verified source(s)
          </div>
          <div>
            <button type="button" class="btn btn-sm btn-primary" data-open-rich-story="${s.id}">Read Full Story, Glossary &amp; Sources</button>
          </div>
        </div>
      </article>
    `).join('');
  }

  function openRichStoryModal(id) {
    const s = APP.STATE.stories.find((x) => x.id === Number(id));
    if (!s) return;
    activeStoryPinId = s.id;
    refreshHeritageMap();

    const refsHtml = (s.references || []).map((r) => `
      <div class="reference-item">
        <strong>${API.escapeHtml(r.title)}</strong> — ${API.escapeHtml(r.author_or_institution)} ${r.publication_year ? `(${API.escapeHtml(r.publication_year)})` : ''}
        <span class="badge badge-indigo" style="margin-left:6px;">${API.escapeHtml(r.source_type)}</span>
        ${r.notes ? `<div style="margin-top:4px;color:var(--text-secondary);">${API.escapeHtml(r.notes)}</div>` : ''}
        ${r.url ? `<div style="margin-top:4px;"><a href="${API.escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer" style="color:var(--color-terracotta);text-decoration:underline;">Visit Institution Archive ↗</a></div>` : ''}
      </div>
    `).join('');

    const glossaryHtml = (s.terminology && s.terminology.length) ? `
      <div class="story-detail-section">
        <h4>Cultural Terminology Glossary</h4>
        <div class="glossary-grid">
          ${s.terminology.map((g) => `<div class="analysis-kv"><strong>${API.escapeHtml(g.term)}</strong><p>${API.escapeHtml(g.meaning)}</p></div>`).join('')}
        </div>
      </div>
    ` : '';

    const relatedHtml = (s.related_slugs && s.related_slugs.length) ? `
      <div class="story-detail-section">
        <h4>Related Artistic Traditions</h4>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${s.related_slugs.map((slug) => {
            const match = APP.STATE.stories.find((st) => st.slug === slug);
            return match ? `<button type="button" class="btn btn-sm btn-outline" data-open-rich-story="${match.id}">${API.escapeHtml(match.title.split(':')[0])} →</button>` : '';
          }).join('')}
        </div>
      </div>
    ` : '';

    const locNote = window.MotifI18n?.getLocalizedTraditionNote(s.slug) || '';
    document.getElementById('detail-modal-kicker').textContent = `Curated Educational Archive • ${s.country} (${s.region}) • ${s.historical_period}`;
    document.getElementById('detail-modal-title').textContent = s.title;
    document.getElementById('detail-modal-body').innerHTML = `
      ${locNote ? `<div class="notice-banner indigo" style="margin-bottom:14px;"><div><strong>Localized Summary (Original Terminology Preserved):</strong> ${API.escapeHtml(locNote)}</div></div>` : ''}
      <div class="notice-banner sage" style="margin-bottom:16px;">
        <div><strong>Verified Educational Resource:</strong> Collection — <em>${API.escapeHtml(s.educational_collection || 'Heritage Archive')}</em>. Authored with verifiable sources independently from AI interpretation.</div>
      </div>
      <div class="analysis-kv-grid" style="margin-bottom:16px;">
        <div class="analysis-kv"><strong>Verified Community &amp; Country</strong><p>${API.escapeHtml(s.community)} (${API.escapeHtml(s.country)})</p></div>
        <div class="analysis-kv"><strong>Medium, Technique &amp; Period</strong><p>${API.escapeHtml(s.medium)} • ${API.escapeHtml(s.technique)} (${API.escapeHtml(s.historical_period)})</p></div>
      </div>
      <div class="story-detail-section"><h4>Historical Background</h4><p>${API.escapeHtml(s.historical_context)}</p></div>
      <div class="story-detail-section"><h4>Materials, Tools &amp; Techniques</h4><p>${API.escapeHtml(s.materials_techniques)}</p></div>
      <div class="story-detail-section"><h4>Visual Characteristics</h4><p>${API.escapeHtml(s.visual_characteristics)}</p></div>
      ${glossaryHtml}
      ${s.documented_perspective ? `<div class="story-detail-section"><h4>Curatorial &amp; Documented Perspective</h4><div class="notice-banner indigo" style="margin:0;"><div>${API.escapeHtml(s.documented_perspective)}</div></div></div>` : ''}
      <div class="story-detail-section"><h4>Contemporary Applications</h4><p>${API.escapeHtml(s.contemporary_applications)}</p></div>
      ${relatedHtml}
      <div class="story-detail-section"><h4>Verified References &amp; Attribution</h4>${refsHtml || '<p>References pending review.</p>'}</div>
      ${s.hero_artwork_id ? `
        <div style="display:flex;gap:10px;padding-top:12px;border-top:1px solid var(--border-subtle);flex-wrap:wrap;">
          <button type="button" class="btn btn-sm btn-accent" data-modal-remix="${s.hero_artwork_id}">Remix Related Visual Study</button>
          <button type="button" class="btn btn-sm btn-outline" data-modal-a11y="${s.hero_artwork_id}">Listen in Accessibility Studio</button>
        </div>
      ` : ''}
    `;
    APP.openModal('modal-detail');
  }

  function refreshHeritageMap() {
    const mapPanel = document.getElementById('heritage-map-panel');
    if (!mapPanel || !AfricaMap) return;
    AfricaMap.render(
      mapPanel,
      APP.STATE.stories,
      activeStoryPinId,
      (storyId) => openRichStoryModal(storyId),
      (region) => {
        const regSel = document.getElementById('story-region');
        if (regSel) regSel.value = region || '';
        fetchStoriesEnhanced(false);
      }
    );
  }

  function initHeritageMapAndStories() {
    ['story-country', 'story-period', 'story-collection', 'story-region', 'story-discipline'].forEach((id) => {
      document.getElementById(id)?.addEventListener('change', () => fetchStoriesEnhanced(false));
    });
    document.getElementById('btn-story-reset')?.addEventListener('click', () => {
      ['story-search', 'story-country', 'story-region', 'story-discipline', 'story-period', 'story-collection'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      activeStoryPinId = null;
      fetchStoriesEnhanced(false);
    });

    document.addEventListener('click', (e) => {
      const richBtn = e.target.closest('[data-open-rich-story]');
      if (richBtn) openRichStoryModal(richBtn.getAttribute('data-open-rich-story'));
    });

    setTimeout(() => fetchStoriesEnhanced(true), 250);
  }

  /* ========================================================================
     7. AI ART EDUCATION & CREATIVE COACH
     ======================================================================== */
  async function loadCoachCurriculum() {
    try {
      const res = await API.request('api/coach.php');
      const listEl = document.getElementById('coach-lessons-list');
      if (listEl) {
        listEl.innerHTML = (res.lessons || []).map((ls) => `
          <button type="button" class="coach-lesson-btn" data-coach-lesson-q="${API.escapeHtml(ls.question)}" data-coach-lesson-topic="${API.escapeHtml(ls.topic)}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:3px;">
              <strong style="font-size:0.86rem;color:var(--text-heading);">${API.escapeHtml(ls.title)}</strong>
              <span class="badge badge-gold">${API.escapeHtml(ls.level)}</span>
            </div>
            <span style="font-size:0.78rem;color:var(--text-secondary);">${API.escapeHtml(ls.summary)}</span>
          </button>
        `).join('');

        listEl.querySelectorAll('[data-coach-lesson-q]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const q = btn.getAttribute('data-coach-lesson-q');
            const topic = btn.getAttribute('data-coach-lesson-topic');
            document.getElementById('coach-question').value = q;
            document.getElementById('coach-topic').value = topic;
            submitCoachRequest('ask', q, topic);
          });
        });
      }

      const histWrap = document.getElementById('coach-history-wrap');
      const histList = document.getElementById('coach-history-list');
      if (histWrap && histList && res.history && res.history.length) {
        histWrap.style.display = 'block';
        histList.innerHTML = res.history.map((h, idx) => `
          <button type="button" class="history-item-btn" data-coach-hist="${idx}">
            <span><strong>${API.escapeHtml(h.response?.title || h.prompt_text.slice(0, 48))}</strong><br><small style="color:var(--text-muted);">${API.escapeHtml(APP.formatLabel(h.session_type))} • ${API.escapeHtml(h.ai_model || '')}</small></span>
            <span class="badge badge-indigo">Open</span>
          </button>
        `).join('');
        histList.querySelectorAll('[data-coach-hist]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const h = res.history[Number(btn.getAttribute('data-coach-hist'))];
            if (h?.response) renderCoachResponse({ ok: true, ai_status: 'saved', provider: h.ai_model || 'Saved Session', coach: h.response });
          });
        });
      }
      coachLoaded = true;
    } catch { /* ignore */ }
  }

  let coachBusy = false;

  async function submitCoachRequest(action, question, topicOverride = null, extraBody = {}) {
    if (coachBusy) return;
    coachBusy = true;
    const lockBtns = ['btn-coach-submit', 'btn-coach-challenge', 'btn-coach-critique-studio'];
    lockBtns.forEach((id) => { const el = document.getElementById(id); if (el) el.disabled = true; });

    const area = document.getElementById('coach-response-area');
    const topic = topicOverride || document.getElementById('coach-topic')?.value || 'pattern_design';
    const skillLevel = document.getElementById('coach-level')?.value || 'intermediate';

    if (area) {
      area.innerHTML = `
        <div class="empty-state">
          <span class="spinner" style="width:30px;height:30px;"></span>
          <h3>Creative Coach is Preparing Your ${action === 'critique' ? 'Design Critique' : action === 'challenge' ? 'Practice Challenge' : 'Lesson & Interactive Exercise'}…</h3>
          <p>Analyzing artistic principles, mathematical symmetry, and hands-on Pattern Studio steps.</p>
        </div>
      `;
    }

    try {
      const res = await API.request('api/coach.php', {
        method: 'POST',
        body: Object.assign({ action, question, topic, skill_level: skillLevel }, extraBody),
      });
      renderCoachResponse(res);
      if (APP.STATE.user) loadCoachCurriculum();
    } catch (err) {
      if (area) area.innerHTML = `<div class="notice-banner warning"><div><strong>Creative Coach Error:</strong> ${API.escapeHtml(err.message)}</div></div>`;
      API.toast(err.message, 'error');
    } finally {
      coachBusy = false;
      lockBtns.forEach((id) => { const el = document.getElementById(id); if (el) el.disabled = false; });
    }
  }

  function runCoachCritiqueCurrentPattern() {
    APP.navigate('coach');
    const c = document.createElement('canvas');
    PatternEngine.renderToCanvas(c, APP.STATE.pattern, 512, 512);
    const raster = c.toDataURL('image/png');
    const p = APP.STATE.pattern;
    const designMeta = `Type: ${p.patternType}, Palette: ${p.palette}, Symmetry: ${p.symmetry}, Complexity: ${p.complexity}, Density: ${p.density}, Repetition: ${p.repetition}x${p.repetition}, Seed: ${p.seed}`;
    submitCoachRequest(
      'critique',
      'Review my current MotifBridge Pattern Studio creation for visual balance, symmetry harmony, color contrast, and concrete improvement suggestions.',
      'composition',
      { raster_base64: raster, design_meta: designMeta }
    );
  }

  function renderCoachResponse(res) {
    const area = document.getElementById('coach-response-area');
    const c = res?.coach;
    if (!area || !c) return;

    area.innerHTML = `
      <div class="analysis-stack">
        <div class="notice-banner ${res.ai_status === 'live' ? 'sage' : 'indigo'}" style="margin-bottom:0;">
          <div><strong>${res.ai_status === 'live' ? 'Live AI Creative Coach' : 'Creative Coach Curriculum'}</strong> — Powered by ${API.escapeHtml(res.provider || 'MotifBridge')}</div>
        </div>

        <div class="analysis-card" style="border-left:4px solid var(--color-indigo);">
          <div class="analysis-card-head">
            <h3>${API.escapeHtml(c.title)}</h3>
            <span class="badge badge-terracotta">${API.escapeHtml(APP.formatLabel(res.action || 'Lesson'))}</span>
          </div>
          <p style="font-size:0.96rem;">${API.escapeHtml(c.explanation)}</p>
          <div class="analysis-kv-grid">
            <div class="analysis-kv"><strong>Mathematical &amp; Geometric Structure</strong><p>${API.escapeHtml(c.mathematical_structure || '')}</p></div>
            <div class="analysis-kv"><strong>Cultural &amp; Craft Context</strong><p>${API.escapeHtml(c.cultural_context_note || '')}</p></div>
          </div>
        </div>

        ${(c.strengths?.length || c.improvement_tips?.length) ? `
          <div class="analysis-card">
            <div class="analysis-kv-grid">
              <div class="analysis-kv"><strong>Key Strengths &amp; Principles</strong><ul class="bullet-list">${(c.strengths || []).map((s) => `<li>${API.escapeHtml(s)}</li>`).join('')}</ul></div>
              <div class="analysis-kv"><strong>Improvement Opportunities</strong><ul class="bullet-list">${(c.improvement_tips || []).map((t) => `<li>${API.escapeHtml(t)}</li>`).join('')}</ul></div>
            </div>
          </div>
        ` : ''}

        <div class="analysis-card" style="border-left:4px solid var(--color-gold);">
          <div class="analysis-card-head">
            <h3>${API.escapeHtml(c.exercise_title || 'Interactive Pattern Studio Exercise')}</h3>
            <button type="button" id="btn-launch-coach-exercise" class="btn btn-sm btn-accent">Launch Exercise in Pattern Studio →</button>
          </div>
          <ol class="bullet-list" style="padding-left:20px;margin-bottom:14px;">
            ${(c.step_by_step_exercise || []).map((st) => `<li>${API.escapeHtml(st)}</li>`).join('')}
          </ol>
          <div class="analysis-kv">
            <strong>Hands-On Practice Challenge</strong>
            <p>${API.escapeHtml(c.practice_challenge || '')}</p>
          </div>
        </div>

        <div class="analysis-card">
          <strong class="field-label" style="display:block;margin-bottom:8px;">Personalized Next Learning Recommendations</strong>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${(c.recommended_next_topics || []).map((nt) => `
              <button type="button" class="btn btn-sm btn-outline" data-coach-followup="${API.escapeHtml(nt)}">${API.escapeHtml(nt)} →</button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-launch-coach-exercise')?.addEventListener('click', () => {
      const pr = c.studio_preset || {};
      APP.applyPatternPreset({
        patternType: pr.patternType || 'repeating',
        palette: pr.palette || 'indigo_cream',
        symmetry: pr.symmetry || 'four_way',
        complexity: pr.complexity || 'medium',
        density: Math.max(2, Math.min(10, Number(pr.density) || 6)),
        repetition: Math.max(1, Math.min(5, Number(pr.repetition) || 2)),
        seed: PatternEngine.randomSeedString('COACH'),
      });
      const banner = document.getElementById('studio-coach-banner');
      const bTitle = document.getElementById('studio-coach-banner-title');
      const bSteps = document.getElementById('studio-coach-banner-steps');
      if (banner && bTitle && bSteps) {
        bTitle.textContent = c.exercise_title || 'Active Creative Coach Exercise';
        bSteps.innerHTML = (c.step_by_step_exercise || []).map((st) => `<li>${API.escapeHtml(st)}</li>`).join('');
        banner.style.display = 'flex';
      }
      APP.navigate('studio');
      API.toast('Interactive exercise loaded in Pattern Studio!', 'success');
    });

    area.querySelectorAll('[data-coach-followup]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const topicText = btn.getAttribute('data-coach-followup');
        document.getElementById('coach-question').value = `Teach me about: ${topicText}`;
        submitCoachRequest('ask', `Teach me about: ${topicText}`);
      });
    });

    APP.refreshIcons();
  }

  function initCreativeCoach() {
    document.getElementById('form-coach-ask')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = document.getElementById('coach-question')?.value?.trim();
      if (!q) return;
      submitCoachRequest('ask', q);
    });

    document.getElementById('btn-coach-sample-q')?.addEventListener('click', () => {
      const sample = 'How can I create a repeating geometric textile pattern?';
      document.getElementById('coach-question').value = sample;
      submitCoachRequest('ask', sample, 'pattern_design');
    });

    document.getElementById('btn-coach-challenge')?.addEventListener('click', () => {
      submitCoachRequest('challenge', 'Generate a creative African heritage-inspired pattern practice challenge.');
    });

    document.getElementById('btn-coach-critique-studio')?.addEventListener('click', () => runCoachCritiqueCurrentPattern());
  }

  function onOpenCoach() {
    if (!coachLoaded) loadCoachCurriculum();
  }

  return {
    init,
    loadShowcase,
    loadTestimonials,
    afterAnalysisRendered,
    refreshHeritageMap,
    onOpenCoach,
  };
})();
