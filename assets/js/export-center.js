/**
 * MotifBridge AI — Unified Export & Download Center
 * Supports: PNG, JPEG, WebP (Quality Control), Vector SVG, JSON Pattern Config (+ Import),
 * High-Resolution Print Export, Background Picker, Custom File Naming,
 * Creator Attribution & AI-Assisted Disclosure metadata, and Formatted PDF Analysis Reports.
 */
window.MotifExportCenter = (() => {
  'use strict';

  let APP = null;

  function sanitizeFilename(raw, fallback = 'motifbridge-artwork') {
    const cleaned = String(raw || '').trim().toLowerCase().replace(/[^a-z0-9-_]+/g, '-').replace(/^-+|-+$/g, '');
    return cleaned || fallback;
  }

  function getAttributionLine() {
    const u = APP?.STATE?.user;
    const creator = u ? (u.display_name || u.full_name) : 'MotifBridge Creator';
    return `Created by ${creator} via MotifBridge AI (DevFuel Technologies Ltd.)`;
  }

  function getDisclosureLine(source) {
    if (source === 'analysis') return 'AI-Assisted Visual Interpretation — MotifBridge AI (Observations separated from cultural hypotheses)';
    if (source === 'remix') return 'Creative Remix Composition — Derived via deterministic transformations; credit original creator.';
    if (source === 'design') return 'Creative Concept Visualization Only — Not a Certified Manufacturing Specification.';
    return 'Newly Generated Algorithmic Composition — Deterministic Seeded Vector Engine (MotifBridge AI).';
  }

  function stampCanvasFooter(canvas, lines) {
    if (!lines.length) return canvas;
    const W = canvas.width;
    const H = canvas.height;
    const barH = Math.max(28, Math.round(H * 0.045) * lines.length + 10);
    const out = document.createElement('canvas');
    out.width = W;
    out.height = H + barH;
    const ctx = out.getContext('2d');
    ctx.drawImage(canvas, 0, 0);
    ctx.fillStyle = '#172554';
    ctx.fillRect(0, H, W, barH);
    ctx.fillStyle = '#FAF7F0';
    ctx.textAlign = 'center';
    const fontSize = Math.max(10, Math.round(W * 0.014));
    ctx.font = `500 ${fontSize}px Inter, system-ui, sans-serif`;
    lines.forEach((line, idx) => {
      ctx.fillText(line, W / 2, H + Math.round((barH / (lines.length + 1)) * (idx + 1)) + fontSize * 0.35, W - 24);
    });
    return out;
  }

  function buildSourceCanvas(source, width, height, bgMode, bgColor) {
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    const ctx = c.getContext('2d');

    if (bgMode === 'solid') {
      ctx.fillStyle = bgColor || '#FAF7F0';
      ctx.fillRect(0, 0, width, height);
    }

    if (source === 'pattern') {
      const cfg = Object.assign({}, APP.STATE.pattern, {
        transparentBg: bgMode === 'transparent',
      });
      if (bgMode === 'solid') {
        // Render transparent artwork over chosen solid background color
        const temp = document.createElement('canvas');
        window.MotifPatternEngine.renderToCanvas(temp, Object.assign({}, cfg, { transparentBg: true }), width, height);
        ctx.drawImage(temp, 0, 0);
      } else {
        window.MotifPatternEngine.renderToCanvas(c, cfg, width, height);
      }
      return c;
    }

    if (source === 'remix' && APP.STATE.remixSourceDrawable) {
      const temp = document.createElement('canvas');
      window.MotifRemixEngine.renderRemix(temp, APP.STATE.remixSourceDrawable, APP.STATE.remix, Math.max(width, height));
      ctx.drawImage(temp, 0, 0, width, height);
      return c;
    }

    if (source === 'design' && window.MotifDesignEngine) {
      const appSel = document.getElementById('des-application')?.value || 'fashion';
      const dimSel = document.getElementById('des-dimension')?.value || 'landscape';
      const palSel = document.getElementById('des-palette')?.value || 'keep';
      window.MotifDesignEngine.renderConcept(c, APP.STATE.pattern, {
        application: appSel,
        dimension: dimSel,
        paletteOverride: palSel,
        scale: Number(document.getElementById('des-scale')?.value || 100),
        offsetX: Number(document.getElementById('des-offx')?.value || 0),
        offsetY: Number(document.getElementById('des-offy')?.value || 0),
        rotation: Number(document.getElementById('des-rot')?.value || 0),
        titleText: document.getElementById('des-title-text')?.value || 'INNOVART 2027',
      }, width, height);
      return c;
    }

    // Fallback to pattern
    window.MotifPatternEngine.renderToCanvas(c, APP.STATE.pattern, width, height);
    return c;
  }

  function exportPrintablePdfReport(includeAttr, includeDisc) {
    const res = APP.STATE.lastAnalysis;
    if (!res || !res.analysis) {
      window.MotifAPI.toast('Run an artwork analysis in AI Interpreter first to export a PDF Analysis Report.', 'info');
      return;
    }
    const a = res.analysis;
    const esc = window.MotifAPI.escapeHtml;
    const swatches = (a.visual_description?.colors || []).map((c) => `
      <span style="display:inline-flex;align-items:center;gap:6px;padding:4px 8px;border:1px solid #DDD;border-radius:6px;margin:0 6px 6px 0;font-size:12px;">
        <span style="width:14px;height:14px;border-radius:3px;background:${esc(c.hex || '#172554')};display:inline-block;"></span>
        <strong>${esc(c.name || '')}</strong> (${esc(c.hex || '')})
      </span>
    `).join('');

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>MotifBridge AI Analysis Report — ${esc(res.artwork_title || 'Study')}</title>
<style>
  body { font-family: Georgia, serif; color: #1E2433; max-width: 820px; margin: 28px auto; padding: 0 24px; line-height: 1.55; }
  h1, h2, h3 { color: #172554; margin-bottom: 6px; }
  .meta { font-family: system-ui, sans-serif; font-size: 12px; color: #555; border-bottom: 2px solid #C9A45C; padding-bottom: 12px; margin-bottom: 20px; }
  .card { border: 1px solid #DDD6C7; border-radius: 8px; padding: 14px 16px; margin-bottom: 14px; page-break-inside: avoid; }
  .badge { display: inline-block; background: #EEF2FF; color: #172554; font-family: system-ui, sans-serif; font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 99px; }
  .footer { margin-top: 24px; border-top: 1px solid #DDD; padding-top: 10px; font-family: system-ui, sans-serif; font-size: 11px; color: #555; }
  @media print { .no-print { display: none; } body { margin: 0; } }
</style>
</head>
<body>
  <div class="no-print" style="background:#172554;color:#FAF7F0;padding:10px 14px;border-radius:6px;margin-bottom:18px;font-family:system-ui,sans-serif;display:flex;justify-content:space-between;align-items:center;">
    <span>MotifBridge AI Printable PDF Report — Use your browser's Print dialog and choose <strong>Save as PDF</strong>.</span>
    <button onclick="window.print()" style="background:#C9A45C;color:#172554;border:none;padding:6px 12px;border-radius:4px;font-weight:700;cursor:pointer;">Print / Save PDF</button>
  </div>
  <h1>${esc(res.artwork_title || 'Artwork Visual Analysis')}</h1>
  <div class="meta">
    <span class="badge">${esc(res.provider || 'MotifBridge AI')}</span>
    <span class="badge">Confidence: ${esc(a.ai_confidence?.overall_level || 'Moderate')}</span>
    <span class="badge">Mode: ${esc(res.mode || 'comprehensive')}</span>
    <span style="margin-left:8px;">Generated: ${new Date().toISOString().slice(0, 10)}</span>
  </div>
  <div class="card"><h3>Executive Summary</h3><p>${esc(a.summary || '')}</p></div>
  <div class="card"><h3>1. Visual Description &amp; Palette</h3><p>${esc(a.visual_description?.overview || '')}</p><div>${swatches}</div></div>
  <div class="card"><h3>2. Geometric &amp; Structural Analysis</h3>
    <p><strong>Symmetry:</strong> ${esc(a.geometric_analysis?.symmetry || '')}</p>
    <p><strong>Repetition:</strong> ${esc(a.geometric_analysis?.repetition || '')}</p>
    <p><strong>Density &amp; Structure:</strong> ${esc(a.geometric_analysis?.density_and_balance || '')}</p>
  </div>
  <div class="card"><h3>3. Artistic Techniques &amp; Interpretation</h3>
    <p>${esc(a.artistic_techniques?.likely_techniques || '')}</p>
    <p>${esc(a.artistic_interpretation?.mood_and_expression || '')}</p>
  </div>
  <div class="card"><h3>4. Cultural Context &amp; Provenance Integrity</h3>
    <p><strong>Possible Visual Affinities (Hypotheses Only):</strong> ${esc((a.cultural_context?.possible_affinities || []).join(', ') || 'None inferred from image alone')}</p>
    <p>${esc(a.cultural_context?.uncertainty_notice || 'Visual appearance alone cannot establish verified cultural identity or community attribution.')}</p>
  </div>
  <div class="card"><h3>5. Creative Suggestions</h3>
    <ul>${(a.creative_suggestions?.variations || []).map((v) => `<li>${esc(v)}</li>`).join('')}</ul>
  </div>
  <div class="footer">
    ${includeAttr ? `<div><strong>Attribution:</strong> ${esc(getAttributionLine())}</div>` : ''}
    ${includeDisc ? `<div><strong>Disclosure:</strong> ${esc(getDisclosureLine('analysis'))}</div>` : ''}
    <div>MotifBridge AI by DevFuel Technologies Ltd. — Cultural heritage ownership remains strictly with original artists and communities.</div>
  </div>
</body>
</html>`;

    const win = window.open('', '_blank', 'width=900,height=780');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      setTimeout(() => { try { win.print(); } catch { /* ignore */ } }, 350);
    } else {
      APP.downloadFile(html, `${sanitizeFilename(res.artwork_title || 'analysis')}-report.html`, 'text/html;charset=utf-8');
    }
    window.MotifAPI.toast('Opened formatted printable PDF Analysis Report!', 'success');
  }

  function open(defaultSource = 'pattern') {
    const srcEl = document.getElementById('exp-source');
    const fmtEl = document.getElementById('exp-format');
    const nameEl = document.getElementById('exp-filename');
    if (srcEl) srcEl.value = defaultSource;
    if (fmtEl && defaultSource === 'analysis') fmtEl.value = 'pdf_report';
    else if (fmtEl && fmtEl.value === 'pdf_report' && defaultSource !== 'analysis') fmtEl.value = 'png';
    if (nameEl) {
      const seed = (APP?.STATE?.pattern?.seed || 'motifbridge').toLowerCase();
      nameEl.value = defaultSource === 'analysis' ? 'motifbridge-analysis-report' : `motifbridge-${defaultSource}-${seed}`;
    }
    updateControlsVisibility();
    APP.openModal('modal-export-center');
  }

  function updateControlsVisibility() {
    const fmt = document.getElementById('exp-format')?.value || 'png';
    const qRow = document.getElementById('exp-quality-row');
    const dimRow = document.getElementById('exp-dims-row');
    const bgRow = document.getElementById('exp-bg-row');
    const isRaster = ['png', 'jpeg', 'webp'].includes(fmt);
    if (qRow) qRow.style.display = ['jpeg', 'webp'].includes(fmt) ? 'block' : 'none';
    if (dimRow) dimRow.style.display = (isRaster || fmt === 'svg') ? 'grid' : 'none';
    if (bgRow) bgRow.style.display = (isRaster || fmt === 'svg') ? 'grid' : 'none';
  }

  function runExport() {
    const source = document.getElementById('exp-source')?.value || 'pattern';
    const fmt = document.getElementById('exp-format')?.value || 'png';
    const dimPreset = document.getElementById('exp-dimension')?.value || '1600x1600';
    const [wStr, hStr] = dimPreset.split('x');
    const W = Math.max(300, Math.min(3600, Number(wStr) || 1600));
    const H = Math.max(300, Math.min(3600, Number(hStr) || 1600));
    const bgMode = document.getElementById('exp-bg-mode')?.value || 'original';
    const bgColor = document.getElementById('exp-bg-color')?.value || '#FAF7F0';
    const quality = Math.max(0.5, Math.min(1, Number(document.getElementById('exp-quality')?.value || 92) / 100));
    const fname = sanitizeFilename(document.getElementById('exp-filename')?.value, `motifbridge-${source}`);
    const includeAttr = Boolean(document.getElementById('exp-include-attr')?.checked);
    const includeDisc = Boolean(document.getElementById('exp-include-disc')?.checked);

    if (fmt === 'pdf_report') {
      exportPrintablePdfReport(includeAttr, includeDisc);
      return;
    }

    if (fmt === 'json') {
      const payload = {
        schema: 'motifbridge-pattern-config/v1',
        exported_at: new Date().toISOString(),
        source,
        attribution: includeAttr ? getAttributionLine() : undefined,
        disclosure: includeDisc ? getDisclosureLine(source) : undefined,
        pattern: APP.STATE.pattern,
        remix: source === 'remix' ? APP.STATE.remix : undefined,
      };
      APP.downloadFile(JSON.stringify(payload, null, 2), `${fname}.json`, 'application/json;charset=utf-8');
      window.MotifAPI.toast(`Downloaded reproducible JSON config (${fname}.json)!`, 'success');
      return;
    }

    if (fmt === 'svg') {
      const cfg = Object.assign({}, APP.STATE.pattern, { transparentBg: bgMode === 'transparent' });
      let svg = window.MotifPatternEngine.renderToSvgString(cfg, W, H);
      if (includeAttr || includeDisc) {
        const meta = `<metadata><motifbridge:attribution xmlns:motifbridge="https://motifbridge.ai/ns">${includeAttr ? window.MotifAPI.escapeHtml(getAttributionLine()) : ''}</motifbridge:attribution><motifbridge:disclosure xmlns:motifbridge="https://motifbridge.ai/ns">${includeDisc ? window.MotifAPI.escapeHtml(getDisclosureLine(source)) : ''}</motifbridge:disclosure></metadata>`;
        svg = svg.replace(/(<svg[^>]*>)/, `$1${meta}`);
      }
      APP.downloadFile(svg, `${fname}.svg`, 'image/svg+xml;charset=utf-8');
      window.MotifAPI.toast(`Exported crisp Vector SVG (${W}×${H})!`, 'success');
      return;
    }

    // Raster PNG / JPEG / WebP
    const effectiveBg = fmt === 'jpeg' && bgMode === 'transparent' ? 'solid' : bgMode;
    let canvas = buildSourceCanvas(source, W, H, effectiveBg, bgColor);
    const footerLines = [];
    if (includeAttr) footerLines.push(getAttributionLine());
    if (includeDisc) footerLines.push(getDisclosureLine(source));
    if (footerLines.length) canvas = stampCanvasFooter(canvas, footerLines);

    const mime = fmt === 'jpeg' ? 'image/jpeg' : (fmt === 'webp' ? 'image/webp' : 'image/png');
    const ext = fmt === 'jpeg' ? 'jpg' : fmt;
    const dataUrl = canvas.toDataURL(mime, quality);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${fname}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.MotifAPI.toast(`Exported ${W}×${H} ${ext.toUpperCase()} (${Math.round(quality * 100)}% quality)!`, 'success');
  }

  function init(appRef) {
    APP = appRef;
    document.getElementById('exp-format')?.addEventListener('change', updateControlsVisibility);
    document.getElementById('exp-quality')?.addEventListener('input', (e) => {
      const lbl = document.getElementById('exp-quality-val');
      if (lbl) lbl.textContent = `${e.target.value}%`;
    });
    document.getElementById('exp-bg-mode')?.addEventListener('change', (e) => {
      const colWrap = document.getElementById('exp-bg-color-wrap');
      if (colWrap) colWrap.style.display = e.target.value === 'solid' ? 'block' : 'none';
    });
    document.getElementById('btn-run-export-center')?.addEventListener('click', runExport);

    // Import JSON Pattern Config right into Pattern Studio
    document.getElementById('exp-import-json')?.addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        const parsed = JSON.parse(await f.text());
        const cfg = parsed.pattern || parsed;
        if (!cfg || !cfg.patternType) throw new Error('Invalid MotifBridge JSON pattern configuration.');
        APP.applyPatternPreset(cfg);
        APP.closeModal('modal-export-center');
        APP.navigate('studio');
        window.MotifAPI.toast('Imported JSON pattern configuration into Pattern Studio!', 'success');
      } catch (err) {
        window.MotifAPI.toast(err.message || 'Failed to parse JSON file.', 'error');
      }
      e.target.value = '';
    });

    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-open-export]');
      if (trigger) {
        open(trigger.getAttribute('data-open-export') || 'pattern');
      }
    });
  }

  return { init, open, exportPrintablePdfReport };
})();
