/**
 * MotifBridge AI — Pattern-to-Design Concept Transformation Engine
 *
 * Converts generated or library patterns into live visual creative concepts across
 * 9 practical applications: Textile, Fashion Print, Wallpaper, Interior Decoration,
 * Poster Background, Digital Illustration, Packaging, Decorative Composition & Branding.
 *
 * Honest disclosure: Generates creative visualization concepts, not certified manufacturing specs.
 */

window.MotifDesignTransform = (() => {
  const APPLICATIONS = {
    textile:      { label: 'Textile Design Yardage', desc: 'Draped fabric yardage preview with fold shading & repeat selvedge markers.' },
    fashion:      { label: 'Fashion Print Concept', desc: 'Structured modern tunic/kaftan & matching silk scarf silhouette.' },
    wallpaper:    { label: 'Wallpaper Pattern', desc: 'Architectural interior room wall preview with warm timber floor & lighting.' },
    interior:     { label: 'Interior Decoration', desc: 'Throw cushion & draped accent drapery composition in a sunlit studio.' },
    poster:       { label: 'Poster Background', desc: 'Exhibition poster layout pairing heritage pattern frame with clean typography space.' },
    illustration: { label: 'Digital Illustration', desc: 'Gallery-matted walnut framed art print presentation.' },
    packaging:    { label: 'Packaging Concept', desc: 'Luxury isometric gift box & woven cotton tote bag concept.' },
    decorative:   { label: 'Decorative Composition', desc: 'Architectural circular medallion & decorative tile frieze arrangement.' },
    branding:     { label: 'Branding Pattern Concept', desc: 'Editorial stationery suite: studio cards, linen notebook cover & accent band.' },
  };

  const DIMENSIONS = {
    square:    { label: 'Square Concept (1:1)', w: 680, h: 680, exportW: 1600, exportH: 1600 },
    landscape: { label: 'Presentation Sheet (4:3)', w: 720, h: 540, exportW: 1600, exportH: 1200 },
    portrait:  { label: 'Editorial Poster (3:4)', w: 540, h: 720, exportW: 1200, exportH: 1600 },
  };

  function makePatternTile(patternConfig, paletteOverride, scalePct, rotDeg) {
    const cfg = Object.assign({}, patternConfig);
    if (paletteOverride && paletteOverride !== 'keep') {
      cfg.palette = paletteOverride;
    }
    const tileCanvas = document.createElement('canvas');
    const tileDim = Math.max(90, Math.round(240 * (scalePct / 100)));
    window.MotifPatternEngine.renderToCanvas(tileCanvas, Object.assign({}, cfg, {
      rotation: (Number(cfg.rotation) || 0) + (Number(rotDeg) || 0),
    }), tileDim, tileDim);
    return tileCanvas;
  }

  function fillTiled(ctx, tileCanvas, x, y, w, h, offX = 0, offY = 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    const tw = tileCanvas.width;
    const th = tileCanvas.height;
    const startX = x - ((Math.abs(offX) % tw) + tw) % tw;
    const startY = y - ((Math.abs(offY) % th) + th) % th;
    for (let py = startY - th; py < y + h + th; py += th) {
      for (let px = startX - tw; px < x + w + tw; px += tw) {
        ctx.drawImage(tileCanvas, px, py);
      }
    }
    ctx.restore();
  }

  function renderConcept(canvas, patternConfig, rawOpts = {}, customW = null, customH = null) {
    if (!canvas || !patternConfig) return;
    const opts = Object.assign({
      application: 'fashion',
      dimension: 'landscape',
      paletteOverride: 'keep',
      scale: 80,
      offsetX: 0,
      offsetY: 0,
      rotation: 0,
      titleText: 'MOTIFBRIDGE STUDIO',
    }, rawOpts);

    const dimInfo = DIMENSIONS[opts.dimension] || DIMENSIONS.landscape;
    const W = customW || dimInfo.w;
    const H = customH || dimInfo.h;
    canvas.width = W;
    canvas.height = H;

    const ctx = canvas.getContext('2d');
    const tile = makePatternTile(patternConfig, opts.paletteOverride, opts.scale, opts.rotation);
    const app = opts.application;

    // Warm studio backdrop
    ctx.fillStyle = '#F2ECE0';
    ctx.fillRect(0, 0, W, H);

    if (app === 'textile') {
      // Draped fabric yardage with soft vertical pleats & selvedge strip
      const m = W * 0.06;
      const fw = W - m * 2, fh = H - m * 2;
      fillTiled(ctx, tile, m, m, fw, fh, opts.offsetX, opts.offsetY);
      // Soft sinusoidal fabric fold lighting
      const folds = 7;
      for (let i = 0; i < folds; i++) {
        const fx = m + (i / folds) * fw;
        const grad = ctx.createLinearGradient(fx, 0, fx + fw / folds, 0);
        grad.addColorStop(0, 'rgba(15,26,61,0.22)');
        grad.addColorStop(0.35, 'rgba(255,255,255,0.14)');
        grad.addColorStop(0.7, 'rgba(15,26,61,0.16)');
        grad.addColorStop(1, 'rgba(0,0,0,0.02)');
        ctx.fillStyle = grad;
        ctx.fillRect(fx, m, fw / folds + 1, fh);
      }
      // Selvedge info margin
      ctx.fillStyle = '#FAF7F0';
      ctx.fillRect(m, m, 24, fh);
      ctx.save();
      ctx.translate(m + 15, H / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = '#172554';
      ctx.font = '600 10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`MOTIFBRIDGE TEXTILE CONCEPT • SEED ${patternConfig.seed}`, 0, 0);
      ctx.restore();
    } else if (app === 'fashion') {
      // Structured Kaftan/Tunic silhouette + Matching Draped Scarf
      const cx = W * 0.44, topY = H * 0.12, gH = H * 0.76, gW = W * 0.56;
      ctx.save();
      ctx.shadowColor = 'rgba(23,37,84,0.22)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 10;
      ctx.beginPath();
      ctx.moveTo(cx - gW * 0.14, topY);
      ctx.quadraticCurveTo(cx, topY + gH * 0.09, cx + gW * 0.14, topY);
      ctx.lineTo(cx + gW * 0.48, topY + gH * 0.18);
      ctx.lineTo(cx + gW * 0.42, topY + gH * 0.42);
      ctx.lineTo(cx + gW * 0.28, topY + gH * 0.36);
      ctx.lineTo(cx + gW * 0.34, topY + gH);
      ctx.lineTo(cx - gW * 0.34, topY + gH);
      ctx.lineTo(cx - gW * 0.28, topY + gH * 0.36);
      ctx.lineTo(cx - gW * 0.42, topY + gH * 0.42);
      ctx.lineTo(cx - gW * 0.48, topY + gH * 0.18);
      ctx.closePath();
      ctx.fillStyle = '#172554';
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - gW * 0.14, topY);
      ctx.quadraticCurveTo(cx, topY + gH * 0.09, cx + gW * 0.14, topY);
      ctx.lineTo(cx + gW * 0.48, topY + gH * 0.18);
      ctx.lineTo(cx + gW * 0.42, topY + gH * 0.42);
      ctx.lineTo(cx + gW * 0.28, topY + gH * 0.36);
      ctx.lineTo(cx + gW * 0.34, topY + gH);
      ctx.lineTo(cx - gW * 0.34, topY + gH);
      ctx.lineTo(cx - gW * 0.28, topY + gH * 0.36);
      ctx.lineTo(cx - gW * 0.42, topY + gH * 0.42);
      ctx.lineTo(cx - gW * 0.48, topY + gH * 0.18);
      ctx.closePath();
      ctx.clip();
      fillTiled(ctx, tile, cx - gW * 0.5, topY, gW, gH, opts.offsetX, opts.offsetY);
      // Center drape fold & collar piping
      const fg = ctx.createLinearGradient(cx - gW * 0.35, 0, cx + gW * 0.35, 0);
      fg.addColorStop(0, 'rgba(0,0,0,0.2)');
      fg.addColorStop(0.5, 'rgba(255,255,255,0.12)');
      fg.addColorStop(1, 'rgba(0,0,0,0.22)');
      ctx.fillStyle = fg;
      ctx.fillRect(cx - gW * 0.5, topY, gW, gH);
      ctx.strokeStyle = '#C9A45C';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();

      // Companion Silk Scarf swatch on right
      const sx = W * 0.74, sy = H * 0.24, sw = W * 0.18, sh = H * 0.56;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.18)'; ctx.shadowBlur = 14;
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(sx, sy, sw, sh);
      ctx.restore();
      fillTiled(ctx, tile, sx + 5, sy + 5, sw - 10, sh - 10, opts.offsetX + 30, opts.offsetY);
      ctx.strokeStyle = '#C9A45C'; ctx.lineWidth = 2; ctx.strokeRect(sx + 5, sy + 5, sw - 10, sh - 10);
    } else if (app === 'wallpaper') {
      // Sunlit Architectural Room Wall + Baseboard + Warm Wood Floor + Minimal Console
      const wallH = H * 0.72;
      fillTiled(ctx, tile, 0, 0, W, wallH, opts.offsetX, opts.offsetY);
      // Warm diagonal window sunlight wash
      const sun = ctx.createLinearGradient(0, 0, W * 0.85, wallH);
      sun.addColorStop(0, 'rgba(255,250,235,0.22)');
      sun.addColorStop(0.5, 'rgba(255,255,255,0.03)');
      sun.addColorStop(1, 'rgba(15,26,61,0.28)');
      ctx.fillStyle = sun; ctx.fillRect(0, 0, W, wallH);
      // Baseboard & timber floor
      ctx.fillStyle = '#FAF7F0'; ctx.fillRect(0, wallH, W, H * 0.045);
      ctx.fillStyle = '#C8B092'; ctx.fillRect(0, wallH + H * 0.045, W, H - wallH);
      // Minimal sofa/console silhouette for architectural scale
      ctx.fillStyle = '#242424';
      ctx.fillRect(W * 0.18, wallH - H * 0.14, W * 0.64, H * 0.16);
      ctx.fillStyle = '#B65D3A';
      ctx.fillRect(W * 0.22, wallH - H * 0.12, W * 0.12, H * 0.1);
      ctx.fillStyle = '#C9A45C';
      ctx.fillRect(W * 0.66, wallH - H * 0.12, W * 0.12, H * 0.1);
    } else if (app === 'interior') {
      // Accent Curtain Panel + Styled Throw Pillow Cushion
      fillTiled(ctx, tile, W * 0.05, H * 0.06, W * 0.34, H * 0.84, opts.offsetX, opts.offsetY);
      for (let i = 0; i < 4; i++) {
        const cx = W * 0.05 + i * (W * 0.085);
        const cg = ctx.createLinearGradient(cx, 0, cx + W * 0.085, 0);
        cg.addColorStop(0, 'rgba(0,0,0,0.24)'); cg.addColorStop(0.5, 'rgba(255,255,255,0.12)'); cg.addColorStop(1, 'rgba(0,0,0,0.18)');
        ctx.fillStyle = cg; ctx.fillRect(cx, H * 0.06, W * 0.085, H * 0.84);
      }
      // Throw pillow cushion on right
      const px = W * 0.46, py = H * 0.2, ps = Math.min(W * 0.46, H * 0.62);
      ctx.save();
      ctx.shadowColor = 'rgba(23,37,84,0.25)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12;
      ctx.beginPath();
      ctx.roundRect(px, py, ps, ps, 28);
      ctx.fillStyle = '#172554'; ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.beginPath(); ctx.roundRect(px, py, ps, ps, 28); ctx.clip();
      fillTiled(ctx, tile, px, py, ps, ps, opts.offsetX, opts.offsetY);
      const rg = ctx.createRadialGradient(px + ps * 0.4, py + ps * 0.35, ps * 0.1, px + ps / 2, py + ps / 2, ps * 0.7);
      rg.addColorStop(0, 'rgba(255,255,255,0.18)'); rg.addColorStop(1, 'rgba(15,26,61,0.32)');
      ctx.fillStyle = rg; ctx.fillRect(px, py, ps, ps);
      ctx.restore();
    } else if (app === 'poster') {
      // Museum Exhibition Poster Background with Editorial Typography Band
      const m = Math.min(W, H) * 0.06;
      ctx.save();
      ctx.shadowColor = 'rgba(23,37,84,0.2)'; ctx.shadowBlur = 22;
      ctx.fillStyle = '#FAF7F0'; ctx.fillRect(m, m, W - m * 2, H - m * 2);
      ctx.restore();
      fillTiled(ctx, tile, m + 16, m + 16, W - m * 2 - 32, H - m * 2 - 32, opts.offsetX, opts.offsetY);
      // Editorial band in lower third
      const bandH = H * 0.24;
      ctx.fillStyle = 'rgba(250, 247, 240, 0.95)';
      ctx.fillRect(m + 32, H - m - bandH - 22, W - m * 2 - 64, bandH);
      ctx.strokeStyle = '#C9A45C'; ctx.lineWidth = 2;
      ctx.strokeRect(m + 32, H - m - bandH - 22, W - m * 2 - 64, bandH);
      ctx.fillStyle = '#172554';
      ctx.font = `700 ${Math.round(W * 0.044)}px "Playfair Display", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillText(opts.titleText || 'INNOVART 2027 EXHIBITION', W / 2, H - m - bandH * 0.56 - 10);
      ctx.fillStyle = '#B65D3A';
      ctx.font = `600 ${Math.round(W * 0.02)}px Inter, sans-serif`;
      ctx.fillText('HERITAGE GEOMETRY • CONTEMPORARY POSTER CONCEPT', W / 2, H - m - bandH * 0.26 - 10);
    } else if (app === 'illustration') {
      // Framed Fine-Art Gallery Print
      const frameM = Math.min(W, H) * 0.1;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.28)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 12;
      ctx.fillStyle = '#3B281E'; ctx.fillRect(frameM, frameM, W - frameM * 2, H - frameM * 2);
      ctx.restore();
      const mat = frameM + 16;
      ctx.fillStyle = '#FAF7F0'; ctx.fillRect(mat, mat, W - mat * 2, H - mat * 2);
      const artM = mat + 32;
      fillTiled(ctx, tile, artM, artM, W - artM * 2, H - artM * 2, opts.offsetX, opts.offsetY);
      ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 1.5; ctx.strokeRect(artM, artM, W - artM * 2, H - artM * 2);
    } else if (app === 'packaging') {
      // Luxury Gift Box + Canvas Tote Bag Concept
      // Left: Gift Box
      const bx = W * 0.08, by = H * 0.24, bw = W * 0.38, bh = H * 0.54;
      ctx.save();
      ctx.shadowColor = 'rgba(23,37,84,0.22)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 10;
      ctx.fillStyle = '#172554'; ctx.fillRect(bx, by, bw, bh);
      ctx.restore();
      fillTiled(ctx, tile, bx, by, bw, bh, opts.offsetX, opts.offsetY);
      ctx.fillStyle = 'rgba(23,37,84,0.92)'; ctx.fillRect(bx, by, bw, bh * 0.16);
      ctx.fillStyle = '#C9A45C'; ctx.fillRect(bx, by + bh * 0.16, bw, 4);
      ctx.fillStyle = '#FAF7F0'; ctx.fillRect(bx + bw * 0.16, by + bh * 0.42, bw * 0.68, bh * 0.22);
      ctx.fillStyle = '#172554'; ctx.font = `700 ${Math.max(8, Math.round(W * 0.017))}px "Playfair Display", serif`; ctx.textAlign = 'center';
      ctx.fillText('MOTIFBRIDGE', bx + bw / 2, by + bh * 0.55, bw * 0.62);

      // Right: Cotton Tote Bag
      const tx = W * 0.54, ty = H * 0.28, tw = W * 0.36, th = H * 0.52;
      ctx.strokeStyle = '#3B281E'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(tx + tw / 2, ty, tw * 0.24, Math.PI, 0); ctx.stroke();
      ctx.save();
      ctx.shadowColor = 'rgba(23,37,84,0.18)'; ctx.shadowBlur = 18;
      ctx.fillStyle = '#FAF7F0'; ctx.fillRect(tx, ty, tw, th);
      ctx.restore();
      fillTiled(ctx, tile, tx + 10, ty + 14, tw - 20, th - 24, opts.offsetX, opts.offsetY);
    } else if (app === 'decorative') {
      // Circular Architectural Wall Medallion + Tiled Border Frieze
      fillTiled(ctx, tile, 0, 0, W, H * 0.14, opts.offsetX, opts.offsetY);
      fillTiled(ctx, tile, 0, H * 0.86, W, H * 0.14, opts.offsetX, opts.offsetY);
      const rad = Math.min(W, H) * 0.31;
      ctx.save();
      ctx.shadowColor = 'rgba(23,37,84,0.22)'; ctx.shadowBlur = 22;
      ctx.beginPath(); ctx.arc(W / 2, H / 2, rad + 12, 0, Math.PI * 2);
      ctx.fillStyle = '#C9A45C'; ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.beginPath(); ctx.arc(W / 2, H / 2, rad, 0, Math.PI * 2); ctx.clip();
      fillTiled(ctx, tile, W / 2 - rad, H / 2 - rad, rad * 2, rad * 2, opts.offsetX, opts.offsetY);
      ctx.restore();
    } else {
      // 'branding': Editorial Stationery Suite (Notebook + Business Cards)
      const nx = W * 0.08, ny = H * 0.14, nw = W * 0.42, nh = H * 0.72;
      ctx.save();
      ctx.shadowColor = 'rgba(23,37,84,0.22)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
      ctx.beginPath(); ctx.roundRect(nx, ny, nw, nh, 10); ctx.fillStyle = '#172554'; ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.beginPath(); ctx.roundRect(nx, ny, nw, nh, 10); ctx.clip();
      fillTiled(ctx, tile, nx, ny, nw, nh, opts.offsetX, opts.offsetY);
      const spineW = Math.max(8, Math.round(nw * 0.08));
      const padX = Math.max(10, Math.round(nw * 0.12));
      const bandH = Math.max(20, Math.round(nh * 0.13));
      ctx.fillStyle = '#172554'; ctx.fillRect(nx, ny, spineW, nh);
      ctx.fillStyle = '#FAF7F0'; ctx.fillRect(nx + spineW + padX * 0.5, ny + nh * 0.4, nw - spineW - padX, bandH);
      ctx.fillStyle = '#172554'; ctx.font = `700 ${Math.max(7, Math.round(W * 0.019))}px "Playfair Display", serif`; ctx.textAlign = 'center';
      ctx.fillText('BRAND EDITION', nx + spineW + (nw - spineW) / 2, ny + nh * 0.4 + bandH * 0.65, nw - spineW - padX * 1.4);
      ctx.restore();

      // Business Card Front & Back on Right
      const cx = W * 0.56, cw = W * 0.36, ch = H * 0.28;
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.16)'; ctx.shadowBlur = 14;
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(cx, H * 0.18, cw, ch);
      ctx.restore();
      fillTiled(ctx, tile, cx, H * 0.18, cw, ch, opts.offsetX, opts.offsetY);

      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.16)'; ctx.shadowBlur = 14;
      ctx.fillStyle = '#FAF7F0'; ctx.fillRect(cx, H * 0.54, cw, ch);
      ctx.restore();
      fillTiled(ctx, tile, cx, H * 0.54, cw * 0.24, ch, opts.offsetX, opts.offsetY);
      ctx.fillStyle = '#172554'; ctx.font = `700 ${Math.max(7, Math.round(W * 0.02))}px "Playfair Display", serif`; ctx.textAlign = 'left';
      ctx.fillText('MotifBridge Studio', cx + cw * 0.3, H * 0.54 + ch * 0.45, cw * 0.64);
      ctx.fillStyle = '#B65D3A'; ctx.font = `600 ${Math.max(6, Math.round(W * 0.013))}px Inter, sans-serif`;
      ctx.fillText('BRANDING CONCEPT', cx + cw * 0.3, H * 0.54 + ch * 0.68, cw * 0.64);
    }

    // Subtle Concept Watermark Footer (shown on main previews & full-res exports, omitted on tiny variation cards)
    if (W >= 360) {
      ctx.fillStyle = 'rgba(23, 37, 84, 0.78)';
      ctx.fillRect(0, H - 24, W, 24);
      ctx.fillStyle = '#FAF7F0';
      ctx.font = '500 10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`MotifBridge AI Creative Concept (${APPLICATIONS[app]?.label || app}) — Visualization Concept Only, Not a Certified Manufacturing Specification`, W / 2, H - 8, W - 20);
    }
  }

  return {
    APPLICATIONS,
    DIMENSIONS,
    renderConcept,
  };
})();
