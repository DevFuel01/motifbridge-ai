/**
 * MotifBridge AI — Phase-3 Unified Application Controller (Sections 8–14)
 *
 * Wires:
 * 8. Accessibility+ (Reduced Motion, Simplified Narration, Braille Unicode/.BRF, 3D Binary .STL)
 * 9. Embedded Multi-Turn AI Creative Assistant Drawer (Creative Briefs + 1-Click Apply in Studio)
 * 10. Pattern Intelligence Lab (CV Extraction, Segmentation, Motifs, Blueprint) & Compare Two Patterns
 * 11. Pattern-to-Design Concept Studio (9 Applications, 4 Variations, Export & Save)
 * 12. Community Gallery (Upload + Zero-AI-Training Pledge, Likes, Share, Comments w/ Moderation, Reports, Creators, Collections)
 * 13. My Creative Workspace (Welcome, Stats, Rename/Duplicate/Update/Visibility/Collections, Learning & Activity Feed)
 * 14. Password Reset, Email Verification & Full Creator Profile / Public Portfolio Editor
 */

window.MotifPhase3 = (() => {
  const API = window.MotifAPI;
  const PatternEngine = window.MotifPatternEngine;
  const A11yPlus = window.MotifA11yPlus;
  const Intel = window.MotifIntelligenceEngine;
  const DesignEngine = window.MotifDesignTransform;

  let APP = null;
  let reducedMotion = false;
  let simplifiedNarration = false;
  let rawDetailedDescription = null;
  let assistantHistory = [];
  let assistantBusy = false;
  let lastIntelMetrics = null;
  let customIntelImage = null;
  let designState = {
    application: 'fashion',
    dimension: 'landscape',
    paletteOverride: 'keep',
    scale: 80,
    offsetX: 0,
    offsetY: 0,
    rotation: 0,
    titleText: 'INNOVART 2027 COLLECTION',
  };
  let workspaceData = null;

  function init(appBridge) {
    APP = appBridge;
    initAccessibilityPlus();
    initAssistantDrawer();
    initPatternIntelligenceLab();
    initDesignConceptStudio();
    initCommunityGallery();
    initWorkspaceAndProfiles();
    initAuthResetAndVerify();
  }

  /* ========================================================================
     8. ACCESSIBILITY STUDIO PLUS (REDUCED MOTION, SIMPLIFIED, BRAILLE, STL)
     ======================================================================== */
  function applyReducedMotionPref() {
    document.documentElement.setAttribute('data-reduced-motion', String(reducedMotion));
    const card = document.getElementById('a11y-card-motion');
    const btn = document.getElementById('btn-a11y-motion');
    card?.classList.toggle('active', reducedMotion);
    if (btn) {
      btn.setAttribute('aria-pressed', String(reducedMotion));
      btn.textContent = reducedMotion ? 'Reduced Motion On' : 'Reduce Motion';
      btn.className = reducedMotion ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-outline';
    }
    try { localStorage.setItem('mb_reduced_motion', String(reducedMotion)); } catch { /* ignore */ }
  }

  function updateBraillePreview(desc) {
    if (!desc) return;
    if (!desc.simplified_active) rawDetailedDescription = desc;
    const box = document.getElementById('a11y-braille-preview');
    if (box && A11yPlus) {
      box.textContent = A11yPlus.toUnicodeBraille(desc.full_narration || desc.short_alt || '');
    }
  }

  function initAccessibilityPlus() {
    try {
      reducedMotion = localStorage.getItem('mb_reduced_motion') === 'true'
        || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch { /* ignore */ }
    applyReducedMotionPref();

    document.getElementById('btn-a11y-motion')?.addEventListener('click', () => {
      reducedMotion = !reducedMotion;
      applyReducedMotionPref();
      API.toast(reducedMotion ? 'Reduced Motion enabled.' : 'Standard motion restored.', 'info');
    });

    // Simplified vs Detailed Artwork Description toggle
    const simpBtn = document.getElementById('btn-a11y-simplify-desc');
    simpBtn?.addEventListener('click', () => {
      simplifiedNarration = !simplifiedNarration;
      simpBtn.setAttribute('aria-pressed', String(simplifiedNarration));
      simpBtn.className = simplifiedNarration ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-outline';
      simpBtn.textContent = simplifiedNarration ? 'Simplified Language: ON' : 'Simplified Language';

      const base = rawDetailedDescription || APP.STATE.a11y.currentDescription;
      if (!base) return;
      const shown = simplifiedNarration ? A11yPlus.simplifyDescription(base) : base;
      APP.STATE.a11y.currentDescription = shown;
      APP.renderAccessibilityDescription(shown);
    });

    // Download .BRF Braille-Ready File
    document.getElementById('btn-a11y-dl-brf')?.addEventListener('click', () => {
      const desc = APP.STATE.a11y.currentDescription;
      if (!desc) return;
      const brf = A11yPlus.toBrfText(desc.short_alt || 'Artwork Description', desc.full_narration || '');
      APP.downloadFile(brf, `motifbridge-braille-${Date.now()}.brf`, 'text/plain;charset=ascii');
      API.toast('Downloaded 40-column .BRF Braille-Ready description file!', 'success');
    });

    // Export 3D-Printable Watertight Binary .STL Relief Mesh
    document.getElementById('btn-tac-dl-stl')?.addEventListener('click', async () => {
      const patCfg = APP.STATE.a11y.tactilePatternConfig || APP.STATE.pattern;
      try {
        const stats = await A11yPlus.exportTactileStl(
          patCfg,
          APP.STATE.a11y.tactile,
          `motifbridge-tactile-${(patCfg.seed || 'relief').toLowerCase()}.stl`
        );
        API.toast(`Exported watertight 3D .STL relief mesh (${stats.triangles.toLocaleString()} triangles)!`, 'success');
      } catch (err) {
        API.toast(err.message, 'error');
      }
    });
  }

  /* ========================================================================
     9. EMBEDDED MULTI-TURN AI CREATIVE ASSISTANT DRAWER
     ======================================================================== */
  function appendAssistantBubble(role, htmlContent) {
    const feed = document.getElementById('assistant-messages');
    if (!feed) return;
    const div = document.createElement('div');
    div.className = `assistant-msg ${role === 'user' ? 'user' : 'bot'}`;
    div.innerHTML = htmlContent;
    feed.appendChild(div);
    feed.scrollTop = feed.scrollHeight;
    return div;
  }

  async function sendAssistantMessage(text) {
    if (assistantBusy || !text.trim()) return;
    assistantBusy = true;
    const sendBtn = document.getElementById('btn-assistant-send');
    if (sendBtn) sendBtn.disabled = true;

    appendAssistantBubble('user', API.escapeHtml(text));
    const loadingBubble = appendAssistantBubble('bot', '<span class="spinner" style="width:16px;height:16px;"></span> Thinking with studio context…');

    const p = APP.STATE.pattern;
    const studioContext = `Pattern: ${p.patternType}, Palette: ${p.palette}, Symmetry: ${p.symmetry}, Complexity: ${p.complexity}, Density: ${p.density}, Repetition: ${p.repetition}x${p.repetition}, Seed: ${p.seed}`;
    let raster = null;
    if (document.getElementById('assistant-attach-canvas')?.checked) {
      const c = document.createElement('canvas');
      PatternEngine.renderToCanvas(c, p, 384, 384);
      raster = c.toDataURL('image/png');
    }

    try {
      const res = await API.request('api/assistant.php', {
        method: 'POST',
        body: {
          message: text,
          history: assistantHistory,
          active_section: APP.STATE.currentSection,
          studio_context: studioContext,
          raster_base64: raster,
        },
      });
      loadingBubble?.remove();

      const a = res.assistant || {};
      assistantHistory.push({ role: 'user', text });
      assistantHistory.push({ role: 'assistant', text: a.reply || '' });
      if (assistantHistory.length > 14) assistantHistory = assistantHistory.slice(-14);

      const brief = a.creative_brief;
      const briefHtml = (brief && brief.include) ? `
        <div class="assistant-brief-box">
          <strong>Creative Brief: ${API.escapeHtml(brief.project_title)}</strong><br>
          <span>${API.escapeHtml(brief.visual_direction)}</span><br>
          <em>Palette:</em> ${API.escapeHtml(brief.palette_notes)}<br>
          <em>Recommended Use:</em> ${API.escapeHtml(brief.recommended_use)}
        </div>
      ` : '';

      const termsHtml = (a.terminology_notes && a.terminology_notes.length)
        ? `<div style="margin-top:6px;font-size:0.78rem;color:var(--text-secondary);"><strong>Terminology:</strong> ${API.escapeHtml(a.terminology_notes[0])}</div>`
        : '';

      const preset = a.apply_preset;
      const applyBtnHtml = (preset && preset.available)
        ? `<div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap;">
             <button type="button" class="btn btn-sm btn-accent" data-assistant-apply='${API.escapeHtml(JSON.stringify(preset))}'>Apply "${API.escapeHtml(preset.label)}" in Studio →</button>
             <button type="button" class="btn btn-sm btn-outline" data-assistant-design='${API.escapeHtml(JSON.stringify(preset))}'>Preview in Design Lab</button>
           </div>`
        : '';

      const bubble = appendAssistantBubble('bot', `
        <div style="font-size:0.7rem;color:var(--text-muted);margin-bottom:4px;">${API.escapeHtml(res.provider || 'AI Assistant')}</div>
        <div>${API.escapeHtml(a.reply || '')}</div>
        ${a.design_rationale ? `<div style="margin-top:6px;font-size:0.8rem;color:var(--text-secondary);"><strong>Why it works:</strong> ${API.escapeHtml(a.design_rationale)}</div>` : ''}
        ${briefHtml}
        ${termsHtml}
        ${applyBtnHtml}
      `);

      bubble?.querySelector('[data-assistant-apply]')?.addEventListener('click', (e) => {
        const pr = JSON.parse(e.currentTarget.getAttribute('data-assistant-apply'));
        APP.applyPatternPreset({
          patternType: pr.patternType,
          palette: pr.palette,
          symmetry: pr.symmetry,
          complexity: pr.complexity,
          density: Math.max(2, Math.min(10, Number(pr.density) || 6)),
          repetition: Math.max(1, Math.min(5, Number(pr.repetition) || 2)),
          shapeSize: Math.max(40, Math.min(95, Number(pr.shapeSize) || 74)),
          rotation: Number(pr.rotation) || 0,
          seed: PatternEngine.randomSeedString('AI'),
        });
        APP.navigate('studio');
        API.toast(`Applied "${pr.label}" directly in Pattern Studio!`, 'success');
      });

      bubble?.querySelector('[data-assistant-design]')?.addEventListener('click', (e) => {
        const pr = JSON.parse(e.currentTarget.getAttribute('data-assistant-design'));
        APP.applyPatternPreset({
          patternType: pr.patternType,
          palette: pr.palette,
          symmetry: pr.symmetry,
          complexity: pr.complexity,
          density: Math.max(2, Math.min(10, Number(pr.density) || 6)),
          repetition: Math.max(1, Math.min(5, Number(pr.repetition) || 2)),
          seed: PatternEngine.randomSeedString('DES'),
        });
        APP.navigate('design');
        renderDesignConcept();
      });
    } catch (err) {
      loadingBubble?.remove();
      appendAssistantBubble('bot', `<span style="color:var(--color-danger);">${API.escapeHtml(err.message)}</span>`);
    } finally {
      assistantBusy = false;
      if (sendBtn) sendBtn.disabled = false;
    }
  }

  function initAssistantDrawer() {
    const drawer = document.getElementById('assistant-drawer');
    const openBtn = document.getElementById('btn-open-ai-assistant');
    const closeBtn = document.getElementById('btn-assistant-close');
    const clearBtn = document.getElementById('btn-assistant-clear');
    const form = document.getElementById('form-assistant-chat');
    const input = document.getElementById('assistant-input');

    openBtn?.addEventListener('click', () => {
      drawer?.classList.add('open');
      input?.focus();
    });
    closeBtn?.addEventListener('click', () => drawer?.classList.remove('open'));
    clearBtn?.addEventListener('click', () => {
      assistantHistory = [];
      const feed = document.getElementById('assistant-messages');
      if (feed) {
        feed.innerHTML = `<div class="assistant-msg bot"><strong>Fresh conversation started.</strong> Ask for a pattern idea, creative brief, color palette, or studio walkthrough!</div>`;
      }
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = input?.value?.trim();
      if (!q) return;
      input.value = '';
      sendAssistantMessage(q);
    });

    document.querySelectorAll('[data-assistant-quick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const q = btn.getAttribute('data-assistant-quick');
        if (q.toLowerCase().includes('current pattern')) {
          const chk = document.getElementById('assistant-attach-canvas');
          if (chk) chk.checked = true;
        }
        sendAssistantMessage(q);
      });
    });
  }

  /* ========================================================================
     10. PATTERN INTELLIGENCE ENGINE & COMPARE TWO PATTERNS
     ======================================================================== */
  function populateIntelligenceSelects() {
    const arts = APP.STATE.artworks || [];
    const optionsHtml = `<option value="__studio__">Current Pattern Studio Canvas (${API.escapeHtml(APP.STATE.pattern.seed)})</option>` +
      arts.map((a) => `<option value="art_${a.id}">${API.escapeHtml(a.title)}</option>`).join('');

    ['intel-source-select', 'cmp-pattern-a', 'cmp-pattern-b'].forEach((id, idx) => {
      const sel = document.getElementById(id);
      if (!sel) return;
      const prev = sel.value;
      sel.innerHTML = optionsHtml;
      if (prev && sel.querySelector(`option[value="${prev}"]`)) sel.value = prev;
      else if (idx === 1 && arts[0]) sel.value = `art_${arts[0].id}`;
      else if (idx === 2 && arts[1]) sel.value = `art_${arts[1].id}`;
    });
  }

  function resolveDrawableFromSelectValue(val) {
    return new Promise((resolve, reject) => {
      if (val === '__custom__' && customIntelImage) {
        resolve(customIntelImage);
        return;
      }
      if (val === '__studio__') {
        const c = document.createElement('canvas');
        PatternEngine.renderToCanvas(c, APP.STATE.pattern, 400, 400);
        resolve(c);
        return;
      }
      const id = Number(String(val).replace('art_', ''));
      const art = (APP.STATE.artworks || []).find((a) => a.id === id);
      if (!art) {
        reject(new Error('Selected artwork not found.'));
        return;
      }
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Could not load artwork image.'));
      img.src = art.image_path;
    });
  }

  async function runPatternIntelligence() {
    const val = document.getElementById('intel-source-select')?.value || '__studio__';
    const area = document.getElementById('intelligence-results-area');
    try {
      const drawable = await resolveDrawableFromSelectValue(val);
      const m = Intel.analyzeImage(drawable);
      lastIntelMetrics = m;
      document.getElementById('btn-intel-open-blueprint').disabled = false;

      const colorBars = m.colorDistribution.map((c) => `
        <div class="color-bar-row">
          <span style="font-family:var(--font-mono);">${c.hex}</span>
          <div class="color-bar-track"><div class="color-bar-fill" style="width:${Math.min(100, c.percent * 1.4)}%;background:${c.hex};"></div></div>
          <strong>${c.percent}%</strong>
        </div>
      `).join('');

      area.innerHTML = `
        <div class="analysis-stack">
          <div class="analysis-card" style="border-left:4px solid var(--color-indigo);">
            <div class="analysis-card-head">
              <h3>Deterministic Computer-Vision Pattern Intelligence</h3>
              <span class="badge badge-sage">${API.escapeHtml(m.symmetry.dominantClass)}</span>
            </div>
            <div class="grid-3" style="gap:14px;margin-bottom:14px;">
              <div class="structure-canvas-card">
                <header>Segmentation &amp; Motif Regions (M1–M3)</header>
                <canvas id="intel-seg-canvas"></canvas>
              </div>
              <div class="structure-canvas-card">
                <header>Detected Repeating Visual Unit (${m.repetition.cols}×${m.repetition.rows})</header>
                <canvas id="intel-unit-canvas"></canvas>
              </div>
              <div class="structure-canvas-card">
                <header>Reconstructed Blueprint Preview</header>
                <canvas id="intel-blueprint-canvas"></canvas>
              </div>
            </div>
            <div class="analysis-kv-grid">
              <div class="analysis-kv">
                <strong>Symmetry Matrix</strong>
                <p>H-Mirror: ${m.symmetry.horizontal}% • V-Mirror: ${m.symmetry.vertical}% • 90° Rotational: ${m.symmetry.rotational90}%</p>
              </div>
              <div class="analysis-kv">
                <strong>Repetition &amp; Density</strong>
                <p>Grid Period: ${m.repetition.cols}×${m.repetition.rows} (${m.repetition.confidencePct}% corr.) • Edge Density: ${m.density.edgeDensityPct}% (${m.density.level})</p>
              </div>
              <div class="analysis-kv">
                <strong>Deterministic Shape Classification</strong>
                <p>Rectilinear: ${m.shapeProfile.rectilinearPct}% • Diagonal/Angular: ${m.shapeProfile.angularDiagonalPct}% • Curvilinear: ${m.shapeProfile.curvilinearPct}%<br><em>${API.escapeHtml(m.detectedShapes.join(', '))}</em></p>
              </div>
              <div class="analysis-kv">
                <strong>Spatial Relationship Analysis</strong>
                <p>${API.escapeHtml(m.spatial.organization)} • Quadrant Balance: ${m.spatial.quadrantBalancePct}% • Center Focus: ${m.spatial.centerFocusPct}%</p>
              </div>
            </div>
          </div>

          <div class="grid-2">
            <div class="analysis-card">
              <h4 style="margin-bottom:10px;">Color Distribution Histogram (${API.escapeHtml(m.warmCoolRatio)})</h4>
              ${colorBars}
            </div>
            <div class="analysis-card">
              <h4 style="margin-bottom:10px;">Extracted Dominant Motif Regions</h4>
              <div class="motif-crop-row">
                ${m.dominantMotifs.map((_, i) => `<div class="motif-crop-card"><canvas id="intel-motif-${i}"></canvas><span>Motif M${i + 1}</span></div>`).join('')}
              </div>
            </div>
          </div>
        </div>
      `;

      Intel.renderSegmentationCanvas(document.getElementById('intel-seg-canvas'), m);
      Intel.renderExtractedUnit(document.getElementById('intel-unit-canvas'), drawable, m);
      PatternEngine.renderToCanvas(document.getElementById('intel-blueprint-canvas'), m.reconstructedConfig, 220, 220);
      m.dominantMotifs.forEach((motif, i) => {
        Intel.renderMotifCrop(document.getElementById(`intel-motif-${i}`), drawable, motif);
      });
    } catch (err) {
      API.toast(err.message, 'error');
    }
  }

  async function runCompareTwoPatterns() {
    const valA = document.getElementById('cmp-pattern-a')?.value;
    const valB = document.getElementById('cmp-pattern-b')?.value;
    const area = document.getElementById('compare-results-area');
    try {
      const [imgA, imgB] = await Promise.all([resolveDrawableFromSelectValue(valA), resolveDrawableFromSelectValue(valB)]);
      const mA = Intel.analyzeImage(imgA);
      const mB = Intel.analyzeImage(imgB);
      const cmp = Intel.compareTwoPatterns(mA, mB);

      area.innerHTML = `
        <div class="analysis-stack">
          <div class="analysis-card" style="border-left:4px solid var(--color-gold);">
            <div class="analysis-card-head">
              <h3>Structural Similarity Score: ${cmp.overallSimilarity}%</h3>
              <span class="badge badge-indigo">Deterministic CV Comparison</span>
            </div>
            <p>${API.escapeHtml(cmp.verdict)}</p>
            <div class="stat-grid" style="margin-bottom:0;">
              <div class="stat-card"><div class="stat-num">${cmp.colorSimilarity}%</div><div class="stat-lbl">Color Overlap</div></div>
              <div class="stat-card"><div class="stat-num">${cmp.symmetrySimilarity}%</div><div class="stat-lbl">Symmetry Match</div></div>
              <div class="stat-card"><div class="stat-num">${cmp.shapeSimilarity}%</div><div class="stat-lbl">Shape Grammar</div></div>
              <div class="stat-card"><div class="stat-num">${cmp.densitySimilarity}%</div><div class="stat-lbl">Density Match</div></div>
            </div>
          </div>
          <div class="grid-2">
            <div class="analysis-card">
              <h4>Pattern A — ${API.escapeHtml(mA.symmetry.dominantClass)}</h4>
              <canvas id="cmp-seg-a" style="width:100%;max-width:260px;border-radius:8px;margin-bottom:8px;"></canvas>
              <p style="font-size:0.84rem;margin:0;">H-Sym: ${mA.symmetry.horizontal}% • V-Sym: ${mA.symmetry.vertical}% • Edge Density: ${mA.density.edgeDensityPct}% • Repeat: ${mA.repetition.cols}×${mA.repetition.rows}</p>
            </div>
            <div class="analysis-card">
              <h4>Pattern B — ${API.escapeHtml(mB.symmetry.dominantClass)}</h4>
              <canvas id="cmp-seg-b" style="width:100%;max-width:260px;border-radius:8px;margin-bottom:8px;"></canvas>
              <p style="font-size:0.84rem;margin:0;">H-Sym: ${mB.symmetry.horizontal}% • V-Sym: ${mB.symmetry.vertical}% • Edge Density: ${mB.density.edgeDensityPct}% • Repeat: ${mB.repetition.cols}×${mB.repetition.rows}</p>
            </div>
          </div>
        </div>
      `;
      Intel.renderSegmentationCanvas(document.getElementById('cmp-seg-a'), mA);
      Intel.renderSegmentationCanvas(document.getElementById('cmp-seg-b'), mB);
    } catch (err) {
      API.toast(err.message, 'error');
    }
  }

  function initPatternIntelligenceLab() {
    document.querySelectorAll('[data-analyze-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-analyze-tab');
        document.querySelectorAll('[data-analyze-tab]').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById('analyze-pane-interpreter').style.display = target === 'interpreter' ? 'grid' : 'none';
        document.getElementById('analyze-pane-intelligence').style.display = target === 'intelligence' ? 'block' : 'none';
        document.getElementById('analyze-pane-compare').style.display = target === 'compare' ? 'block' : 'none';
        if (target !== 'interpreter') populateIntelligenceSelects();
      });
    });

    document.getElementById('intel-file-input')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const img = new Image();
      img.onload = () => {
        customIntelImage = img;
        const sel = document.getElementById('intel-source-select');
        if (sel) {
          let opt = sel.querySelector('option[value="__custom__"]');
          if (!opt) {
            opt = document.createElement('option');
            opt.value = '__custom__';
            sel.prepend(opt);
          }
          opt.textContent = `Uploaded: ${f.name}`;
          sel.value = '__custom__';
        }
        runPatternIntelligence();
      };
      img.src = URL.createObjectURL(f);
    });

    document.getElementById('btn-run-intelligence')?.addEventListener('click', runPatternIntelligence);
    document.getElementById('btn-run-compare')?.addEventListener('click', runCompareTwoPatterns);

    document.getElementById('btn-intel-open-blueprint')?.addEventListener('click', () => {
      if (!lastIntelMetrics?.reconstructedConfig) return;
      APP.applyPatternPreset(lastIntelMetrics.reconstructedConfig);
      APP.navigate('studio');
      API.toast('Reconstructed geometric blueprint loaded as editable Pattern Studio configuration!', 'success');
    });
  }

  /* ========================================================================
     11. AI PATTERN-TO-DESIGN CONCEPT STUDIO (9 APPLICATIONS)
     ======================================================================== */
  function renderDesignConcept() {
    const canvas = document.getElementById('design-concept-canvas');
    if (!canvas) return;
    DesignEngine.renderConcept(canvas, APP.STATE.pattern, designState);
    const lbl = document.getElementById('des-active-label');
    if (lbl) lbl.textContent = `${DesignEngine.APPLICATIONS[designState.application]?.label || 'Concept'} — Seed ${APP.STATE.pattern.seed}`;
  }

  function onOpenDesign() {
    if (!APP) return;
    renderDesignConcept();
  }

  function loadSavedDesignConcept(savedConfig) {
    if (!savedConfig) return;
    if (savedConfig.pattern) APP.applyPatternPreset(savedConfig.pattern);
    if (savedConfig.design) {
      Object.assign(designState, savedConfig.design);
      const setVal = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.value = v; };
      setVal('des-application', designState.application);
      setVal('des-dimension', designState.dimension);
      setVal('des-palette', designState.paletteOverride);
      setVal('des-scale', designState.scale);
      setVal('des-offx', designState.offsetX);
      setVal('des-offy', designState.offsetY);
      setVal('des-rot', designState.rotation);
      setVal('des-title-text', designState.titleText);
      const setTxt = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
      setTxt('des-scale-val', `${designState.scale}%`);
      setTxt('des-offx-val', String(designState.offsetX));
      setTxt('des-offy-val', String(designState.offsetY));
      setTxt('des-rot-val', `${designState.rotation}°`);
    }
    APP.navigate('design');
    renderDesignConcept();
  }

  function initDesignConceptStudio() {
    document.getElementById('btn-pat-to-design')?.addEventListener('click', () => {
      APP.navigate('design');
      renderDesignConcept();
    });

    const bindDes = (id, key, valId = null, suffix = '', isNum = false) => {
      const el = document.getElementById(id);
      if (!el) return;
      const evt = el.type === 'range' || el.type === 'text' ? 'input' : 'change';
      el.addEventListener(evt, () => {
        designState[key] = isNum ? Number(el.value) : el.value;
        if (valId) document.getElementById(valId).textContent = `${el.value}${suffix}`;
        renderDesignConcept();
      });
    };

    bindDes('des-application', 'application');
    bindDes('des-dimension', 'dimension');
    bindDes('des-palette', 'paletteOverride');
    bindDes('des-scale', 'scale', 'des-scale-val', '%', true);
    bindDes('des-offx', 'offsetX', 'des-offx-val', '', true);
    bindDes('des-offy', 'offsetY', 'des-offy-val', '', true);
    bindDes('des-rot', 'rotation', 'des-rot-val', '°', true);
    bindDes('des-title-text', 'titleText');

    document.getElementById('btn-design-variations')?.addEventListener('click', () => {
      const strip = document.getElementById('design-variations-strip');
      if (!strip) return;
      const variants = [
        { label: 'Fashion Print', opts: Object.assign({}, designState, { application: 'fashion', paletteOverride: 'indigo_cream' }) },
        { label: 'Wallpaper Room', opts: Object.assign({}, designState, { application: 'wallpaper', paletteOverride: 'terracotta_gold' }) },
        { label: 'Luxury Packaging', opts: Object.assign({}, designState, { application: 'packaging', paletteOverride: 'earth_tones' }) },
        { label: 'Branding Suite', opts: Object.assign({}, designState, { application: 'branding', paletteOverride: 'keep' }) },
      ];
      strip.style.display = 'grid';
      strip.innerHTML = variants.map((v, i) => `
        <button type="button" class="variation-card" data-des-var="${i}">
          <canvas id="des-var-c-${i}" width="240" height="180"></canvas>
          <span>${v.label}</span>
        </button>
      `).join('');
      variants.forEach((v, i) => {
        const c = document.getElementById(`des-var-c-${i}`);
        if (c) DesignEngine.renderConcept(c, APP.STATE.pattern, v.opts, 240, 180);
      });
      strip.querySelectorAll('[data-des-var]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const v = variants[Number(btn.getAttribute('data-des-var'))];
          Object.assign(designState, v.opts);
          document.getElementById('des-application').value = designState.application;
          document.getElementById('des-palette').value = designState.paletteOverride;
          renderDesignConcept();
        });
      });
    });

    document.getElementById('btn-des-export-png')?.addEventListener('click', () => {
      const dim = DesignEngine.DIMENSIONS[designState.dimension] || DesignEngine.DIMENSIONS.landscape;
      const hi = document.createElement('canvas');
      DesignEngine.renderConcept(hi, APP.STATE.pattern, designState, dim.exportW, dim.exportH);
      APP.downloadCanvasPng(hi, `motifbridge-concept-${designState.application}-${APP.STATE.pattern.seed.toLowerCase()}.png`);
      API.toast(`Exported ${dim.exportW}×${dim.exportH}px design concept PNG!`, 'success');
    });

    document.getElementById('btn-des-save')?.addEventListener('click', () => {
      const c = document.getElementById('design-concept-canvas');
      const thumb = document.createElement('canvas');
      thumb.width = 360; thumb.height = 270;
      thumb.getContext('2d').drawImage(c, 0, 0, 360, 270);
      APP.promptSaveCreation('design_concept', `${DesignEngine.APPLICATIONS[designState.application]?.label || 'Design'} Concept`, () => ({
        creation_type: 'design_concept',
        seed: APP.STATE.pattern.seed,
        config: { pattern: APP.STATE.pattern, design: designState },
        preview_data: thumb.toDataURL('image/jpeg', 0.84),
      }));
    });
  }

  /* ========================================================================
     12. COMMUNITY GALLERY: UPLOAD, LIKES, SHARE, COMMENTS, REPORTS, CREATORS
     ======================================================================== */
  async function loadArtworkComments(artworkId) {
    const slot = document.getElementById('modal-artwork-comments');
    if (!slot) return;
    slot.innerHTML = '<p style="font-size:0.82rem;color:var(--text-muted);">Loading community discussion…</p>';
    try {
      const res = await API.request(`api/comments.php?artwork_id=${artworkId}`);
      const list = res.comments || [];
      slot.innerHTML = `
        <strong class="field-label" style="display:block;margin-bottom:8px;">Community Comments &amp; Moderation (${list.length})</strong>
        <div id="comments-list-inner">
          ${list.length ? list.map((c) => `
            <div class="comment-item">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
                <strong>${API.escapeHtml(c.author_name)}</strong>
                <div style="display:flex;gap:6px;align-items:center;">
                  ${c.moderation_status === 'flagged' ? '<span class="badge badge-warning">Under Review</span>' : ''}
                  <button type="button" class="btn-ghost" data-report-comment="${c.id}" data-report-art="${artworkId}" style="border:none;font-size:0.72rem;padding:2px 4px;">Report</button>
                  ${c.can_delete ? `<button type="button" class="btn-ghost" data-delete-comment="${c.id}" data-comment-art="${artworkId}" style="border:none;font-size:0.72rem;color:var(--color-danger);padding:2px 4px;">Remove</button>` : ''}
                </div>
              </div>
              <div>${API.escapeHtml(c.body)}</div>
            </div>
          `).join('') : '<p style="font-size:0.82rem;color:var(--text-muted);margin-bottom:10px;">No comments yet. Share a respectful artistic observation!</p>'}
        </div>
        <form id="form-post-comment" style="display:flex;gap:8px;margin-top:8px;">
          <label for="comment-body-input" class="sr-only">Write a comment</label>
          <input type="text" id="comment-body-input" class="input" placeholder="${APP.STATE.user ? 'Write a respectful comment…' : 'Sign in to post a comment…'}" ${APP.STATE.user ? 'required' : ''}>
          <button type="submit" class="btn btn-sm btn-primary">Post</button>
        </form>
      `;

      document.getElementById('form-post-comment')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!APP.STATE.user) {
          API.toast('Please sign in to post a comment.', 'info');
          APP.openModal('modal-auth');
          return;
        }
        const text = document.getElementById('comment-body-input')?.value?.trim();
        if (!text) return;
        try {
          const r = await API.request('api/comments.php', { method: 'POST', body: { artwork_id: artworkId, body: text } });
          API.toast(r.message, 'success');
          loadArtworkComments(artworkId);
        } catch (err) {
          API.toast(err.message, 'error');
        }
      });
    } catch {
      slot.innerHTML = '';
    }
  }

  async function openCreatorPortfolioModal(userId) {
    try {
      const res = await API.request(`api/profile.php?user_id=${userId}`);
      const pr = res.profile;
      const initials = (pr.display_name || 'M').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
      document.getElementById('detail-modal-kicker').textContent = `Creator Public Portfolio${pr.country ? ' • ' + pr.country : ''}`;
      document.getElementById('detail-modal-title').textContent = pr.display_name;
      document.getElementById('detail-modal-body').innerHTML = `
        <div style="display:flex;gap:14px;align-items:center;margin-bottom:14px;">
          <div class="avatar-circle">${pr.avatar_path ? `<img src="${API.escapeHtml(pr.avatar_path)}" alt="">` : initials}</div>
          <div>
            <strong>${API.escapeHtml(pr.creative_discipline || pr.organization || 'MotifBridge Creator')}</strong>
            ${pr.bio ? `<p style="font-size:0.86rem;color:var(--text-secondary);margin:4px 0 0;">${API.escapeHtml(pr.bio)}</p>` : ''}
            ${pr.artistic_interests ? `<div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px;"><strong>Interests:</strong> ${API.escapeHtml(pr.artistic_interests)}</div>` : ''}
          </div>
        </div>
        ${(res.creations?.length) ? `
          <strong class="field-label" style="display:block;margin:10px 0 8px;">Public Creations (${res.creations.length})</strong>
          <div class="grid-3" style="gap:10px;margin-bottom:14px;">
            ${res.creations.slice(0, 6).map((c) => `
              <div class="card" style="padding:10px;">
                <div style="aspect-ratio:1/1;overflow:hidden;border-radius:6px;margin-bottom:6px;">
                  ${c.preview_data && c.preview_data.trim().startsWith('<svg') ? c.preview_data : (c.config ? PatternEngine.renderToSvgString(c.config, 200) : '')}
                </div>
                <strong style="font-size:0.78rem;display:block;">${API.escapeHtml(c.title)}</strong>
              </div>
            `).join('')}
          </div>
        ` : ''}
        ${(res.uploads?.length) ? `
          <strong class="field-label" style="display:block;margin:10px 0 8px;">Uploaded Community Artworks (${res.uploads.length})</strong>
          <div class="grid-3" style="gap:10px;">
            ${res.uploads.map((u) => `
              <button type="button" class="sample-thumb-btn" data-art-detail="${u.id}">
                <img src="${API.escapeHtml(u.image_path)}" alt="${API.escapeHtml(u.title)}">
                <span>${API.escapeHtml(u.title)}</span>
              </button>
            `).join('')}
          </div>
        ` : ''}
      `;
      APP.openModal('modal-detail');
    } catch (err) {
      API.toast(err.message, 'error');
    }
  }

  function initCommunityGallery() {
    document.getElementById('btn-open-upload-artwork')?.addEventListener('click', () => {
      if (!APP.STATE.user) {
        API.toast('Sign in to upload artwork to the Community Gallery.', 'info');
        APP.openModal('modal-auth');
        return;
      }
      APP.openModal('modal-upload-artwork');
    });

    document.getElementById('form-upload-artwork')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      fd.append('action', 'upload');
      fd.append('_csrf', API.getCsrfToken());
      try {
        const res = await API.request('api/community.php', { method: 'POST', body: fd });
        APP.closeModal('modal-upload-artwork');
        e.target.reset();
        API.toast(res.message, 'success');
        APP.fetchArtworks(true);
        refreshWorkspace();
      } catch (err) {
        API.toast(err.message, 'error');
      }
    });

    document.getElementById('btn-open-featured-creators')?.addEventListener('click', async () => {
      try {
        const res = await API.request('api/profile.php?featured_creators=1');
        const list = res.creators || [];
        document.getElementById('detail-modal-kicker').textContent = 'Community Gallery';
        document.getElementById('detail-modal-title').textContent = 'Featured Creators & Public Portfolios';
        document.getElementById('detail-modal-body').innerHTML = list.length ? `
          <div style="display:grid;gap:12px;">
            ${list.map((c) => `
              <div class="card" style="padding:16px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
                <div>
                  <strong>${API.escapeHtml(c.display_name)}</strong>
                  ${c.country ? `<span class="badge badge-indigo" style="margin-left:6px;">${API.escapeHtml(c.country)}</span>` : ''}
                  <div style="font-size:0.82rem;color:var(--text-secondary);margin-top:4px;">${API.escapeHtml(c.creative_discipline || c.organization || 'Independent Creator')}</div>
                  <div style="font-size:0.76rem;color:var(--text-muted);">${c.public_creations} public creations • ${c.community_uploads} uploaded artworks</div>
                </div>
                <button type="button" class="btn btn-sm btn-primary" data-creator-portfolio="${c.id}">View Portfolio →</button>
              </div>
            `).join('')}
          </div>
        ` : '<div class="empty-state">No public creator portfolios yet.</div>';
        APP.openModal('modal-detail');
      } catch (err) {
        API.toast(err.message, 'error');
      }
    });

    document.getElementById('btn-open-community-collections')?.addEventListener('click', async () => {
      try {
        const res = await API.request('api/collections.php?community=1');
        const list = res.collections || [];
        document.getElementById('detail-modal-kicker').textContent = 'Curated & Community Sets';
        document.getElementById('detail-modal-title').textContent = 'Community Collections';
        document.getElementById('detail-modal-body').innerHTML = list.length ? `
          <div style="display:grid;gap:12px;">
            ${list.map((c) => `
              <div class="card" style="padding:16px;display:flex;justify-content:space-between;align-items:center;gap:12px;">
                <div>
                  <strong>${API.escapeHtml(c.name)}</strong>
                  <p style="font-size:0.84rem;color:var(--text-secondary);margin:4px 0;">${API.escapeHtml(c.description || '')}</p>
                  <span style="font-size:0.76rem;color:var(--text-muted);">Curated by ${API.escapeHtml(c.curator_name)} • ${c.item_count} public item(s)</span>
                </div>
                <button type="button" class="btn btn-sm btn-outline" data-creator-portfolio="${c.curator_id}">View Curator</button>
              </div>
            `).join('')}
          </div>
        ` : '<div class="empty-state">No public collections yet.</div>';
        APP.openModal('modal-detail');
      } catch (err) {
        API.toast(err.message, 'error');
      }
    });

    // Report Modal submit
    document.getElementById('form-report-content')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(e.target).entries());
      if (!payload.artwork_id) delete payload.artwork_id;
      if (!payload.comment_id) delete payload.comment_id;
      try {
        const res = await API.request('api/reports.php', { method: 'POST', body: payload });
        APP.closeModal('modal-report-content');
        e.target.reset();
        API.toast(res.message, 'success');
      } catch (err) {
        API.toast(err.message, 'error');
      }
    });

    // Delegated Like / Share / Report / Delete Comment / Portfolio clicks
    document.addEventListener('click', async (e) => {
      const likeBtn = e.target.closest('[data-like-artwork]');
      if (likeBtn) {
        e.stopPropagation();
        if (!APP.STATE.user) {
          API.toast('Sign in to like community and gallery artworks.', 'info');
          APP.openModal('modal-auth');
          return;
        }
        const aid = Number(likeBtn.getAttribute('data-like-artwork'));
        try {
          const res = await API.request('api/community.php', { method: 'POST', body: { action: 'like', artwork_id: aid } });
          document.querySelectorAll(`[data-like-artwork="${aid}"]`).forEach((b) => {
            b.classList.toggle('active', res.liked);
            const sp = b.querySelector('span');
            if (sp) sp.textContent = String(res.likes_count);
          });
        } catch (err) {
          API.toast(err.message, 'error');
        }
      }

      const shareBtn = e.target.closest('[data-share-artwork]');
      if (shareBtn) {
        const aid = shareBtn.getAttribute('data-share-artwork');
        const title = shareBtn.getAttribute('data-share-title') || 'MotifBridge AI Artwork';
        const shareUrl = `${window.location.origin}${window.location.pathname}?artwork=${aid}#explore`;
        try {
          if (navigator.share) await navigator.share({ title, url: shareUrl });
          else if (navigator.clipboard) await navigator.clipboard.writeText(shareUrl);
          API.toast('Shareable artwork link copied to clipboard!', 'success');
        } catch {
          API.toast(`Share link: ${shareUrl}`, 'info');
        }
      }

      const repArt = e.target.closest('[data-report-artwork]');
      if (repArt) {
        document.getElementById('rep-artwork-id').value = repArt.getAttribute('data-report-artwork');
        document.getElementById('rep-comment-id').value = '';
        APP.openModal('modal-report-content');
      }

      const repCom = e.target.closest('[data-report-comment]');
      if (repCom) {
        document.getElementById('rep-comment-id').value = repCom.getAttribute('data-report-comment');
        document.getElementById('rep-artwork-id').value = repCom.getAttribute('data-report-art') || '';
        APP.openModal('modal-report-content');
      }

      const delCom = e.target.closest('[data-delete-comment]');
      if (delCom) {
        const cid = Number(delCom.getAttribute('data-delete-comment'));
        const aid = Number(delCom.getAttribute('data-comment-art'));
        try {
          await API.request('api/comments.php', { method: 'DELETE', body: { id: cid } });
          API.toast('Comment removed.', 'info');
          loadArtworkComments(aid);
        } catch (err) {
          API.toast(err.message, 'error');
        }
      }

      const portBtn = e.target.closest('[data-creator-portfolio]');
      if (portBtn) {
        openCreatorPortfolioModal(Number(portBtn.getAttribute('data-creator-portfolio')));
      }
    });
  }

  /* ========================================================================
     13 & 14. MY CREATIVE WORKSPACE, PROJECT MANAGEMENT & USER PROFILES
     ======================================================================== */
  async function refreshWorkspace() {
    if (!APP || !APP.STATE?.user) return;
    try {
      const data = await API.request('api/workspace.php');
      workspaceData = data;
      APP.STATE.user = data.user;
      renderWorkspaceHeaderAndStats(data);
      populateCollectionSelects(data.collections || []);
    } catch { /* ignore if guest */ }
  }

  function renderWorkspaceHeaderAndStats(data) {
    const wSlot = document.getElementById('workspace-welcome-slot');
    const sSlot = document.getElementById('workspace-stats-slot');
    if (!wSlot || !sSlot) return;

    const u = data.user;
    const display = u.display_name || u.full_name;
    const initials = display.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    wSlot.innerHTML = `
      <div class="workspace-welcome">
        <div style="display:flex;align-items:center;gap:14px;">
          <div class="avatar-circle">${u.avatar_path ? `<img src="${API.escapeHtml(u.avatar_path)}" alt="${API.escapeHtml(display)}">` : initials}</div>
          <div>
            <h2>Welcome back, ${API.escapeHtml(display)}</h2>
            <div style="font-size:0.86rem;color:rgba(250,247,240,0.84);">
              ${API.escapeHtml(u.creative_discipline || u.organization || 'MotifBridge Creator')}
              ${u.country ? ` • ${API.escapeHtml(u.country)}` : ''}
              ${u.email_verified ? ' • <span style="color:#B7E49E;font-weight:600;">✓ Verified Email</span>' : ' • <span style="color:#FFD76B;">Email Unverified</span>'}
            </div>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-sm btn-gold" data-nav="studio">+ Create Pattern</button>
          <button type="button" class="btn btn-sm btn-outline" style="background:transparent;color:#FAF7F0;border-color:rgba(250,247,240,0.4);" id="btn-welcome-upload">+ Upload Art</button>
        </div>
      </div>
    `;
    document.getElementById('btn-welcome-upload')?.addEventListener('click', () => APP.openModal('modal-upload-artwork'));

    const st = data.stats || {};
    sSlot.innerHTML = `
      <div class="stat-card"><div class="stat-num">${st.creations_count || 0}</div><div class="stat-lbl">Saved Projects</div></div>
      <div class="stat-card"><div class="stat-num">${st.favorites_count || 0}</div><div class="stat-lbl">Favorites</div></div>
      <div class="stat-card"><div class="stat-num">${st.analyses_count || 0}</div><div class="stat-lbl">AI Analyses</div></div>
      <div class="stat-card"><div class="stat-num">${st.coach_sessions || 0}</div><div class="stat-lbl">Coach Sessions</div></div>
    `;
  }

  function populateCollectionSelects(collections) {
    const opts = `<option value="">All Collections</option>` +
      collections.map((c) => `<option value="${c.id}">${API.escapeHtml(c.name)} (${c.item_count})</option>`).join('');
    const wsSel = document.getElementById('ws-collection-filter');
    if (wsSel) wsSel.innerHTML = opts;
    const saveSel = document.getElementById('save-creation-collection');
    if (saveSel) {
      saveSel.innerHTML = `<option value="">No Collection</option>` +
        collections.map((c) => `<option value="${c.id}">${API.escapeHtml(c.name)}</option>`).join('');
    }
  }

  function renderWorkspaceSubtab(subtab) {
    const grid = document.getElementById('creations-grid');
    const toolbar = document.getElementById('workspace-projects-toolbar');
    const panel = document.getElementById('workspace-subview-panel');
    if (!grid || !panel) return;

    grid.style.display = 'none';
    if (toolbar) toolbar.style.display = 'none';
    panel.style.display = 'block';

    const d = workspaceData || { collections: [], favorites: [], uploads: [], activities: [], learning_progress: { milestones: [] }, user: APP.STATE.user };

    if (subtab === 'collections') {
      panel.innerHTML = `
        <div class="grid-2">
          <div class="studio-panel">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
              <h3 style="margin:0;">My Project Collections</h3>
              <button type="button" class="btn btn-sm btn-primary" id="btn-sub-create-col">+ New Collection</button>
            </div>
            ${(d.collections || []).length ? d.collections.map((c) => `
              <div class="reference-item" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
                <div><strong>${API.escapeHtml(c.name)}</strong> <span class="badge badge-indigo">${c.item_count} item${Number(c.item_count) === 1 ? '' : 's'}</span><div style="color:var(--text-secondary);font-size:0.8rem;">${API.escapeHtml(c.description || '')}</div></div>
                <button type="button" class="btn btn-sm btn-danger" data-del-collection="${c.id}">Delete</button>
              </div>
            `).join('') : '<p style="color:var(--text-muted);">No custom collections yet.</p>'}
          </div>
          <div class="studio-panel">
            <h3 style="margin-bottom:12px;">Favorite Artworks (${(d.favorites || []).length})</h3>
            ${(d.favorites || []).length ? `
              <div class="grid-3" style="gap:10px;">
                ${d.favorites.map((f) => `
                  <button type="button" class="sample-thumb-btn" data-art-detail="${f.id}">
                    <img src="${API.escapeHtml(f.image_path)}" alt="${API.escapeHtml(f.title)}">
                    <span>${API.escapeHtml(f.title)}</span>
                  </button>
                `).join('')}
              </div>
            ` : '<p style="color:var(--text-muted);">Click the heart icon on any artwork in Explore to build your favorites collection.</p>'}
          </div>
        </div>
      `;
      document.getElementById('btn-sub-create-col')?.addEventListener('click', promptCreateCollection);
    } else if (subtab === 'uploads') {
      panel.innerHTML = `
        <div class="studio-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:10px;">
            <div>
              <h3 style="margin:0;">My Community Artwork Uploads</h3>
              <p style="font-size:0.82rem;color:var(--text-secondary);margin:4px 0 0;">You retain full ownership &amp; attribution. Uploads are never used for AI model training.</p>
            </div>
            <button type="button" class="btn btn-sm btn-accent" id="btn-sub-upload-art">+ Upload New Artwork</button>
          </div>
          ${(d.uploads || []).length ? `
            <div class="grid-3">
              ${d.uploads.map((u) => `
                <article class="artwork-card">
                  <div class="artwork-thumb"><img src="${API.escapeHtml(u.image_path)}" alt="${API.escapeHtml(u.title)}"></div>
                  <div class="artwork-body">
                    <div class="artwork-meta-row">
                      <span class="badge ${u.visibility === 'public' ? 'badge-sage' : 'badge-indigo'}">${API.escapeHtml(u.visibility)}</span>
                      <span class="badge badge-gold">👍 ${u.likes_count}</span>
                    </div>
                    <h3>${API.escapeHtml(u.title)}</h3>
                    <div class="artwork-actions">
                      <button type="button" class="btn btn-sm btn-outline" data-toggle-upload-vis="${u.id}">${u.visibility === 'public' ? 'Make Private' : 'Make Public'}</button>
                      <button type="button" class="btn btn-sm btn-danger" data-delete-upload="${u.id}">Delete</button>
                    </div>
                  </div>
                </article>
              `).join('')}
            </div>
          ` : '<div class="empty-state"><p>You have not uploaded any community artworks yet.</p></div>'}
        </div>
      `;
      document.getElementById('btn-sub-upload-art')?.addEventListener('click', () => APP.openModal('modal-upload-artwork'));
    } else if (subtab === 'activity') {
      const lp = d.learning_progress || { milestones: [], total_sessions: 0 };
      panel.innerHTML = `
        <div class="grid-2">
          <div class="studio-panel">
            <h3 style="margin-bottom:12px;">Learning Progress &amp; Studio Milestones</h3>
            <div style="display:grid;gap:8px;margin-bottom:14px;">
              ${(lp.milestones || []).map((m) => `
                <div class="reference-item" style="display:flex;justify-content:space-between;align-items:center;">
                  <span>${API.escapeHtml(m.label)}</span>
                  <span class="badge ${m.done ? 'badge-sage' : 'badge-indigo'}">${m.done ? '✓ Completed' : 'In Progress'}</span>
                </div>
              `).join('')}
            </div>
            <button type="button" class="btn btn-sm btn-primary" data-nav="coach">Continue in AI Creative Coach →</button>
          </div>
          <div class="studio-panel">
            <h3 style="margin-bottom:12px;">Recent Workspace Activity</h3>
            ${(d.activities || []).length ? d.activities.map((a) => `
              <div class="reference-item">
                <strong>${API.escapeHtml(APP.formatLabel(a.activity_type))}</strong> — ${API.escapeHtml(a.summary)}
                <div style="font-size:0.74rem;color:var(--text-muted);">${API.escapeHtml(a.created_at)}</div>
              </div>
            `).join('') : '<p style="color:var(--text-muted);">Your recent creative actions will appear here.</p>'}
          </div>
        </div>
      `;
    } else if (subtab === 'profile') {
      const u = d.user || APP.STATE.user;
      const priv = u.privacy_json || { show_country: true, show_bio: true, allow_comments: true, opt_out_ai_training: true };
      panel.innerHTML = `
        <div class="grid-2">
          <div class="studio-panel">
            <h3 style="margin-bottom:12px;">Creator Profile &amp; Public Portfolio</h3>
            <form id="form-user-profile">
              <div class="control-group"><label for="prof-avatar" class="field-label">Profile Photo (JPG/PNG/WebP, max 3 MB)</label><input type="file" id="prof-avatar" name="avatar" accept=".jpg,.jpeg,.png,.webp,image/*" class="input"></div>
              <div class="grid-2" style="gap:10px;">
                <div class="control-group"><label for="prof-dname" class="field-label">Display Name</label><input type="text" id="prof-dname" name="display_name" class="input" value="${API.escapeHtml(u.display_name || u.full_name || '')}"></div>
                <div class="control-group"><label for="prof-country" class="field-label">Country</label><input type="text" id="prof-country" name="country" class="input" value="${API.escapeHtml(u.country || '')}" placeholder="Nigeria, Ghana, Kenya…"></div>
              </div>
              <div class="grid-2" style="gap:10px;">
                <div class="control-group"><label for="prof-disc" class="field-label">Creative Discipline</label><input type="text" id="prof-disc" name="creative_discipline" class="input" value="${API.escapeHtml(u.creative_discipline || '')}" placeholder="Textile Designer, Art Educator…"></div>
                <div class="control-group"><label for="prof-org" class="field-label">Studio / Organization</label><input type="text" id="prof-org" name="organization" class="input" value="${API.escapeHtml(u.organization || '')}"></div>
              </div>
              <div class="control-group"><label for="prof-interests" class="field-label">Artistic Interests</label><input type="text" id="prof-interests" name="artistic_interests" class="input" value="${API.escapeHtml(u.artistic_interests || '')}" placeholder="Adire resist, radial geometry, accessible art…"></div>
              <div class="control-group"><label for="prof-bio" class="field-label">Short Biography</label><textarea id="prof-bio" name="bio" class="textarea">${API.escapeHtml(u.bio || '')}</textarea></div>
              <div class="control-divider"></div>
              <strong class="field-label" style="display:block;margin-bottom:8px;">Privacy &amp; Data Protection</strong>
              <div style="display:grid;gap:6px;margin-bottom:14px;font-size:0.84rem;">
                <label style="display:flex;align-items:center;gap:8px;"><input type="checkbox" name="is_portfolio_public" ${u.is_portfolio_public ? 'checked' : ''}> Enable Public Creator Portfolio</label>
                <label style="display:flex;align-items:center;gap:8px;"><input type="checkbox" name="show_country" ${priv.show_country !== false ? 'checked' : ''}> Display my country on public portfolio</label>
                <label style="display:flex;align-items:center;gap:8px;"><input type="checkbox" name="show_bio" ${priv.show_bio !== false ? 'checked' : ''}> Display my biography on public portfolio</label>
                <label style="display:flex;align-items:center;gap:8px;"><input type="checkbox" name="allow_comments" ${priv.allow_comments !== false ? 'checked' : ''}> Allow moderated community comments on my uploads</label>
                <label style="display:flex;align-items:center;gap:8px;color:var(--color-sage-dark);"><input type="checkbox" checked disabled> <strong>Guaranteed:</strong> Never train AI models on my uploads</label>
              </div>
              <button type="submit" class="btn btn-primary" style="width:100%;">Save Profile &amp; Privacy Settings</button>
            </form>
          </div>

          <div class="studio-panel">
            <h3 style="margin-bottom:12px;">Account Security &amp; Email Verification</h3>
            <div class="reference-item" style="margin-bottom:14px;">
              <strong>Email Status:</strong> ${API.escapeHtml(u.email)} —
              <span class="badge ${u.email_verified ? 'badge-sage' : 'badge-warning'}">${u.email_verified ? 'Verified' : 'Unverified'}</span>
              ${!u.email_verified ? `
                <div style="margin-top:10px;display:grid;gap:8px;">
                  <button type="button" id="btn-resend-verify" class="btn btn-sm btn-outline">Send / Generate Verification Token</button>
                  <div id="verify-dev-box" style="display:none;font-size:0.78rem;padding:8px;background:var(--color-gold-tint);border-radius:6px;"></div>
                  <div style="display:flex;gap:6px;">
                    <label for="verify-token-input" class="sr-only">Email verification token</label>
                    <input type="text" id="verify-token-input" class="input" placeholder="Paste verification token">
                    <button type="button" id="btn-confirm-verify" class="btn btn-sm btn-primary">Verify</button>
                  </div>
                </div>
              ` : ''}
            </div>
            <button type="button" class="btn btn-sm btn-outline" id="btn-prof-open-portfolio">Preview My Public Portfolio →</button>
          </div>
        </div>
      `;

      document.getElementById('form-user-profile')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        ['is_portfolio_public', 'show_country', 'show_bio', 'allow_comments'].forEach((k) => {
          fd.set(k, e.target.querySelector(`[name="${k}"]`)?.checked ? '1' : '0');
        });
        fd.append('_csrf', API.getCsrfToken());
        try {
          const res = await API.request('api/profile.php', { method: 'POST', body: fd });
          API.toast(res.message, 'success');
          await refreshWorkspace();
          renderWorkspaceSubtab('profile');
        } catch (err) {
          API.toast(err.message, 'error');
        }
      });

      document.getElementById('btn-prof-open-portfolio')?.addEventListener('click', () => openCreatorPortfolioModal(u.id));

      document.getElementById('btn-resend-verify')?.addEventListener('click', async () => {
        try {
          const res = await API.request('auth/verify_email.php', { method: 'POST', body: { action: 'resend' } });
          API.toast(res.message, 'success');
          const box = document.getElementById('verify-dev-box');
          if (box && res.dev_verify_token) {
            box.style.display = 'block';
            box.innerHTML = `<strong>Dev Mode Token:</strong> <code>${API.escapeHtml(res.dev_verify_token)}</code>`;
            document.getElementById('verify-token-input').value = res.dev_verify_token;
          }
        } catch (err) {
          API.toast(err.message, 'error');
        }
      });

      document.getElementById('btn-confirm-verify')?.addEventListener('click', async () => {
        const tok = document.getElementById('verify-token-input')?.value?.trim();
        if (!tok) return;
        try {
          const res = await API.request('auth/verify_email.php', { method: 'POST', body: { action: 'verify', token: tok } });
          API.toast(res.message, 'success');
          await refreshWorkspace();
          renderWorkspaceSubtab('profile');
        } catch (err) {
          API.toast(err.message, 'error');
        }
      });
    }
  }

  async function promptCreateCollection() {
    const name = window.prompt('New Collection Name (e.g., "Autumn Indigo Collection"):');
    if (!name || name.trim().length < 2) return;
    const desc = window.prompt('Short collection description (optional):') || '';
    const isPublic = window.confirm('Make this collection visible in Community Collections?');
    try {
      await API.request('api/collections.php', { method: 'POST', body: { name: name.trim(), description: desc.trim(), is_public: isPublic } });
      API.toast(`Collection "${name.trim()}" created!`, 'success');
      await refreshWorkspace();
    } catch (err) {
      API.toast(err.message, 'error');
    }
  }

  function initWorkspaceAndProfiles() {
    document.querySelectorAll('[data-creation-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-workspace-subtab]').forEach((t) => t.classList.remove('active'));
        document.getElementById('creations-grid').style.display = 'grid';
        document.getElementById('workspace-projects-toolbar').style.display = 'flex';
        document.getElementById('workspace-subview-panel').style.display = 'none';
      });
    });

    document.querySelectorAll('[data-workspace-subtab]').forEach((tab) => {
      tab.addEventListener('click', async () => {
        document.querySelectorAll('[data-creation-tab], [data-workspace-subtab]').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        if (!workspaceData) await refreshWorkspace();
        renderWorkspaceSubtab(tab.getAttribute('data-workspace-subtab'));
      });
    });

    document.getElementById('ws-collection-filter')?.addEventListener('change', async (e) => {
      const colId = e.target.value;
      try {
        const res = await API.request(`api/creations.php${colId ? '?collection_id=' + encodeURIComponent(colId) : ''}`);
        APP.STATE.savedCreations = res.creations || [];
        APP.renderMyCreationsGrid();
      } catch (err) {
        API.toast(err.message, 'error');
      }
    });

    document.getElementById('btn-ws-new-pattern')?.addEventListener('click', () => APP.navigate('studio'));
    document.getElementById('btn-ws-new-collection')?.addEventListener('click', promptCreateCollection);
    document.getElementById('btn-ws-view-portfolio')?.addEventListener('click', () => {
      if (APP.STATE.user) openCreatorPortfolioModal(APP.STATE.user.id);
    });

    // Delegated Workspace Project Actions (Rename, Duplicate, Visibility, Delete Upload/Collection)
    document.addEventListener('click', async (e) => {
      const renBtn = e.target.closest('[data-rename-creation]');
      if (renBtn) {
        const id = Number(renBtn.getAttribute('data-rename-creation'));
        const cur = APP.STATE.savedCreations.find((x) => x.id === id);
        const nextTitle = window.prompt('Rename project:', cur?.title || '');
        if (!nextTitle || nextTitle.trim().length < 2) return;
        try {
          await API.request('api/creations.php', { method: 'POST', body: { action: 'rename', id, title: nextTitle.trim() } });
          API.toast('Project renamed!', 'success');
          APP.loadMyCreations();
          refreshWorkspace();
        } catch (err) {
          API.toast(err.message, 'error');
        }
      }

      const dupBtn = e.target.closest('[data-dup-creation]');
      if (dupBtn) {
        const id = Number(dupBtn.getAttribute('data-dup-creation'));
        try {
          const res = await API.request('api/creations.php', { method: 'POST', body: { action: 'duplicate', id } });
          API.toast(res.message, 'success');
          APP.loadMyCreations();
          refreshWorkspace();
        } catch (err) {
          API.toast(err.message, 'error');
        }
      }

      const visBtn = e.target.closest('[data-vis-creation]');
      if (visBtn) {
        const id = Number(visBtn.getAttribute('data-vis-creation'));
        try {
          const res = await API.request('api/creations.php', { method: 'POST', body: { action: 'toggle_visibility', id } });
          API.toast(`Project set to ${res.visibility}.`, 'success');
          APP.loadMyCreations();
          if (window.MotifExtensions) window.MotifExtensions.loadShowcase();
        } catch (err) {
          API.toast(err.message, 'error');
        }
      }

      const delCol = e.target.closest('[data-del-collection]');
      if (delCol) {
        const id = Number(delCol.getAttribute('data-del-collection'));
        if (!window.confirm('Delete this collection folder? Projects inside will remain safely saved.')) return;
        try {
          await API.request('api/collections.php', { method: 'DELETE', body: { id } });
          API.toast('Collection deleted.', 'info');
          await refreshWorkspace();
          renderWorkspaceSubtab('collections');
        } catch (err) {
          API.toast(err.message, 'error');
        }
      }

      const togUpVis = e.target.closest('[data-toggle-upload-vis]');
      if (togUpVis) {
        const aid = Number(togUpVis.getAttribute('data-toggle-upload-vis'));
        try {
          const res = await API.request('api/community.php', { method: 'POST', body: { action: 'toggle_visibility', artwork_id: aid } });
          API.toast(res.message, 'success');
          await refreshWorkspace();
          renderWorkspaceSubtab('uploads');
          APP.fetchArtworks(true);
        } catch (err) {
          API.toast(err.message, 'error');
        }
      }

      const delUp = e.target.closest('[data-delete-upload]');
      if (delUp) {
        const aid = Number(delUp.getAttribute('data-delete-upload'));
        if (!window.confirm('Permanently delete your uploaded artwork?')) return;
        try {
          await API.request('api/community.php', { method: 'POST', body: { action: 'delete_upload', artwork_id: aid } });
          API.toast('Uploaded artwork deleted.', 'info');
          await refreshWorkspace();
          renderWorkspaceSubtab('uploads');
          APP.fetchArtworks(true);
        } catch (err) {
          API.toast(err.message, 'error');
        }
      }
    });
  }

  function initAuthResetAndVerify() {
    const tabLogin = document.getElementById('tab-auth-login');
    const tabReg = document.getElementById('tab-auth-register');
    const tabReset = document.getElementById('tab-auth-reset');
    const fLogin = document.getElementById('form-login');
    const fReg = document.getElementById('form-register');
    const fReset = document.getElementById('form-forgot-reset');

    const showAuthTab = (which) => {
      [tabLogin, tabReg, tabReset].forEach((t) => t?.classList.remove('active'));
      if (fLogin) fLogin.style.display = which === 'login' ? 'block' : 'none';
      if (fReg) fReg.style.display = which === 'register' ? 'block' : 'none';
      if (fReset) fReset.style.display = which === 'reset' ? 'block' : 'none';
      if (which === 'login') tabLogin?.classList.add('active');
      if (which === 'register') tabReg?.classList.add('active');
      if (which === 'reset') tabReset?.classList.add('active');
    };

    tabLogin?.addEventListener('click', () => showAuthTab('login'));
    tabReg?.addEventListener('click', () => showAuthTab('register'));
    tabReset?.addEventListener('click', () => showAuthTab('reset'));

    document.getElementById('btn-request-reset-token')?.addEventListener('click', async () => {
      const email = document.getElementById('reset-email')?.value?.trim();
      if (!email) { API.toast('Enter your account email first.', 'error'); return; }
      try {
        const res = await API.request('auth/forgot_password.php', { method: 'POST', body: { email } });
        API.toast(res.message, 'success');
        const box = document.getElementById('reset-dev-token-box');
        if (box && res.dev_reset_token) {
          box.style.display = 'block';
          box.innerHTML = `<strong>Local Dev Reset Token:</strong> <code>${API.escapeHtml(res.dev_reset_token)}</code>`;
          document.getElementById('reset-token').value = res.dev_reset_token;
        }
      } catch (err) {
        API.toast(err.message, 'error');
      }
    });

    fReset?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const res = await API.request('auth/reset_password.php', {
          method: 'POST',
          body: {
            token: document.getElementById('reset-token').value,
            new_password: document.getElementById('reset-new-pw').value,
          },
        });
        API.toast(res.message, 'success');
        fReset.reset();
        showAuthTab('login');
      } catch (err) {
        API.toast(err.message, 'error');
      }
    });
  }

  let deepLinkHandled = false;
  function checkArtworkDeepLink() {
    if (deepLinkHandled) return;
    const params = new URLSearchParams(window.location.search);
    const aid = Number(params.get('artwork') || 0);
    if (aid > 0 && APP?.STATE?.artworks?.some((a) => a.id === aid)) {
      deepLinkHandled = true;
      APP.navigate('explore', false);
      APP.openArtworkDetailModal(aid);
    }
  }

  return {
    init,
    updateBraillePreview,
    populateIntelligenceSelects: () => { populateIntelligenceSelects(); checkArtworkDeepLink(); },
    onOpenDesign,
    loadSavedDesignConcept,
    loadArtworkComments,
    refreshWorkspace,
  };
})();
