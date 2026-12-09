/**
 * MotifBridge AI — Creative Remix Studio Deterministic Canvas/SVG Engine
 *
 * Performs genuine pixel & geometric transformations locally on Canvas:
 * Color remapping, Geometric warps/strips, Symmetry mirroring, Tiling/Repetition,
 * Rotation & Scale, Shape Substitution overlays, Background transforms, and Pattern Blending.
 */

window.MotifRemixEngine = (() => {
  const DEFAULT_STATE = {
    colorMode: 'original',      // original | indigo_cream | terracotta_gold | earth_sepia | monochrome | high_contrast
    hue: 0,                     // -180..180
    saturation: 100,            // 0..200
    contrast: 100,              // 50..180
    geometricMode: 'none',      // none | diamond_tile | strip_shift | radial_prism
    symmetryMode: 'none',       // none | horizontal | vertical | four_way | kaleidoscope
    repeatCount: 1,             // 1..4
    brickOffset: false,
    rotation: 0,                // 0..360 (global rotation)
    elementRotation: 0,         // 0..360 (per-tile element rotation)
    alternateElementRot: false, // alternates clockwise/counter-clockwise per checkerboard tile
    scale: 100,                 // 50..200
    overlayMode: 'none',        // none | woven_grid | halftone_dots | diamond_stencil | relief_rings
    artisticFilter: 'none',     // none | woodblock | batik_glow | watercolor_grain | textile_emboss | posterize
    backgroundMode: 'cream',    // cream | indigo | terracotta | charcoal | linen
    blendPatternType: 'none',   // none | grid_based | radial | geometric | repeating | mandala
    blendMode: 'multiply',      // multiply | overlay | screen | soft-light
    blendOpacity: 25,           // 0..85
  };

  const BACKGROUNDS = {
    cream: '#FAF7F0',
    indigo: '#172554',
    terracotta: '#B65D3A',
    charcoal: '#242424',
    linen: '#EDE6D6',
  };

  const DUOTONES = {
    indigo_cream: [[23, 37, 84], [250, 247, 240]],
    terracotta_gold: [[182, 93, 58], [244, 224, 178]],
    earth_sepia: [[36, 30, 26], [238, 226, 204]],
    monochrome: [[24, 24, 24], [250, 247, 240]],
    high_contrast: [[12, 20, 48], [255, 215, 107]],
  };

  function applyColorRemap(ctx, size, state) {
    if (state.colorMode === 'original' && state.contrast === 100 && state.saturation === 100 && state.hue === 0) {
      return;
    }

    const imgData = ctx.getImageData(0, 0, size, size);
    const d = imgData.data;
    const duotone = DUOTONES[state.colorMode] || null;
    const contrastFactor = (259 * ((state.contrast - 100) * 2.2 + 255)) / (255 * (259 - (state.contrast - 100) * 2.2));
    const satFactor = state.saturation / 100;
    const hueRad = (state.hue * Math.PI) / 180;
    const cosA = Math.cos(hueRad);
    const sinA = Math.sin(hueRad);

    for (let i = 0; i < d.length; i += 4) {
      let r = d[i];
      let g = d[i + 1];
      let b = d[i + 2];

      // Hue rotation if requested
      if (state.hue !== 0) {
        const nr = r * (0.299 + 0.701 * cosA + 0.168 * sinA) + g * (0.587 - 0.587 * cosA + 0.330 * sinA) + b * (0.114 - 0.114 * cosA - 0.497 * sinA);
        const ng = r * (0.299 - 0.299 * cosA - 0.328 * sinA) + g * (0.587 + 0.413 * cosA + 0.035 * sinA) + b * (0.114 - 0.114 * cosA + 0.292 * sinA);
        const nb = r * (0.299 - 0.300 * cosA + 1.250 * sinA) + g * (0.587 - 0.588 * cosA - 1.050 * sinA) + b * (0.114 + 0.886 * cosA - 0.203 * sinA);
        r = nr; g = ng; b = nb;
      }

      // Saturation adjustment
      if (state.saturation !== 100) {
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        r = gray + (r - gray) * satFactor;
        g = gray + (g - gray) * satFactor;
        b = gray + (b - gray) * satFactor;
      }

      // Contrast
      if (state.contrast !== 100) {
        r = contrastFactor * (r - 128) + 128;
        g = contrastFactor * (g - 128) + 128;
        b = contrastFactor * (b - 128) + 128;
      }

      // Palette Duotone Remapping
      if (duotone) {
        const lum = Math.max(0, Math.min(1, (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255));
        const [dark, light] = duotone;
        r = dark[0] + (light[0] - dark[0]) * lum;
        g = dark[1] + (light[1] - dark[1]) * lum;
        b = dark[2] + (light[2] - dark[2]) * lum;
      }

      d[i] = Math.max(0, Math.min(255, r));
      d[i + 1] = Math.max(0, Math.min(255, g));
      d[i + 2] = Math.max(0, Math.min(255, b));
    }

    ctx.putImageData(imgData, 0, 0);
  }

  function applyShapeOverlay(ctx, size, mode) {
    if (mode === 'none') return;
    ctx.save();

    if (mode === 'woven_grid') {
      const step = Math.max(10, Math.round(size / 36));
      for (let y = 0; y < size; y += step) {
        ctx.fillStyle = y % (step * 2) === 0 ? 'rgba(250,247,240,0.16)' : 'rgba(23,37,84,0.14)';
        ctx.fillRect(0, y, size, 2);
      }
      for (let x = 0; x < size; x += step) {
        ctx.fillStyle = x % (step * 2) === 0 ? 'rgba(201,164,92,0.18)' : 'rgba(23,37,84,0.14)';
        ctx.fillRect(x, 0, 2, size);
      }
    } else if (mode === 'halftone_dots') {
      // Sample pixels and re-render as geometric circular dots (shape substitution!)
      const temp = document.createElement('canvas');
      temp.width = size;
      temp.height = size;
      const tctx = temp.getContext('2d', { willReadFrequently: true });
      tctx.drawImage(ctx.canvas, 0, 0);
      const data = tctx.getImageData(0, 0, size, size).data;

      ctx.fillStyle = '#FAF7F0';
      ctx.fillRect(0, 0, size, size);
      const cell = Math.max(10, Math.round(size / 42));
      for (let y = cell / 2; y < size; y += cell) {
        for (let x = cell / 2; x < size; x += cell) {
          const idx = (Math.floor(y) * size + Math.floor(x)) * 4;
          const r = data[idx], g = data[idx + 1], b = data[idx + 2];
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          const rad = Math.max(1.5, (1 - lum * 0.55) * (cell * 0.48));
          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.beginPath();
          ctx.arc(x, y, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (mode === 'diamond_stencil') {
      const cells = 6;
      const cs = size / cells;
      ctx.strokeStyle = 'rgba(250, 247, 240, 0.85)';
      ctx.lineWidth = Math.max(2, size * 0.006);
      for (let r = 0; r < cells; r++) {
        for (let c = 0; c < cells; c++) {
          const cx = (c + 0.5) * cs;
          const cy = (r + 0.5) * cs;
          ctx.beginPath();
          ctx.moveTo(cx, cy - cs * 0.48);
          ctx.lineTo(cx + cs * 0.48, cy);
          ctx.lineTo(cx, cy + cs * 0.48);
          ctx.lineTo(cx - cs * 0.48, cy);
          ctx.closePath();
          ctx.stroke();
        }
      }
    } else if (mode === 'relief_rings') {
      ctx.strokeStyle = 'rgba(201, 164, 92, 0.65)';
      ctx.lineWidth = Math.max(2, size * 0.005);
      for (let r = size * 0.08; r < size * 0.68; r += size * 0.075) {
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  /**
   * Apply deterministic Canvas artistic filters (Woodblock Ink, Batik Resist Glow,
   * Watercolor Paper Grain, Textile Emboss Convolution, and Polychrome Posterize).
   */
  function applyArtisticFilter(ctx, size, filter) {
    if (!filter || filter === 'none') return;

    const imgData = ctx.getImageData(0, 0, size, size);
    const src = new Uint8ClampedArray(imgData.data);
    const out = imgData.data;

    if (filter === 'woodblock') {
      for (let i = 0; i < out.length; i += 4) {
        const lum = 0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2];
        const dark = lum < 122;
        out[i] = dark ? 23 : 250;
        out[i + 1] = dark ? 37 : 247;
        out[i + 2] = dark ? 84 : 240;
      }
    } else if (filter === 'posterize') {
      for (let i = 0; i < out.length; i += 4) {
        out[i] = Math.round(src[i] / 64) * 64;
        out[i + 1] = Math.round(src[i + 1] / 64) * 64;
        out[i + 2] = Math.round(src[i + 2] / 64) * 64;
      }
    } else if (filter === 'watercolor_grain') {
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = (y * size + x) * 4;
          const wave = Math.sin(x * 0.28) * Math.cos(y * 0.24) * 14 + (((x * 37 + y * 17) % 19) - 9);
          out[i] = Math.max(0, Math.min(255, src[i] + wave + 8));
          out[i + 1] = Math.max(0, Math.min(255, src[i + 1] + wave + 4));
          out[i + 2] = Math.max(0, Math.min(255, src[i + 2] + wave - 4));
        }
      }
    } else if (filter === 'batik_glow' || filter === 'textile_emboss') {
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const idx = (y * size + x) * 4;
          const tl = ((y - 1) * size + (x - 1)) * 4;
          const br = ((y + 1) * size + (x + 1)) * 4;
          if (filter === 'textile_emboss') {
            for (let c = 0; c < 3; c++) {
              const delta = src[br + c] - src[tl + c];
              out[idx + c] = Math.max(0, Math.min(255, src[idx + c] + delta * 0.85));
            }
          } else {
            // Batik wax-resist luminous edge crackle
            const edge = Math.abs(src[br] - src[tl]) + Math.abs(src[br + 1] - src[tl + 1]) + Math.abs(src[br + 2] - src[tl + 2]);
            if (edge > 78) {
              out[idx] = 250; out[idx + 1] = 247; out[idx + 2] = 240;
            } else {
              out[idx] = Math.max(0, src[idx] * 0.72 + 12);
              out[idx + 1] = Math.max(0, src[idx + 1] * 0.76 + 18);
              out[idx + 2] = Math.min(255, src[idx + 2] * 0.85 + 38);
            }
          }
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
  }

  function buildVariationPresets(baseState) {
    return [
      {
        label: 'Indigo Woodblock',
        state: Object.assign({}, baseState, { colorMode: 'indigo_cream', artisticFilter: 'woodblock', symmetryMode: 'four_way', repeatCount: 2 }),
      },
      {
        label: 'Terracotta Kaleidoscope',
        state: Object.assign({}, baseState, { colorMode: 'terracotta_gold', artisticFilter: 'posterize', symmetryMode: 'kaleidoscope', geometricMode: 'diamond_tile', repeatCount: 1 }),
      },
      {
        label: 'Batik Tile Spin',
        state: Object.assign({}, baseState, { colorMode: 'original', artisticFilter: 'batik_glow', repeatCount: 3, elementRotation: 90, alternateElementRot: true }),
      },
      {
        label: 'Embossed Earth Weave',
        state: Object.assign({}, baseState, { colorMode: 'earth_sepia', artisticFilter: 'textile_emboss', geometricMode: 'strip_shift', overlayMode: 'woven_grid', repeatCount: 2 }),
      },
    ];
  }

  /**
   * Render original source cleanly onto the "Before" canvas.
   */
  function renderOriginal(canvas, sourceDrawable, size = 560) {
    if (!canvas || !sourceDrawable) return;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FAF7F0';
    ctx.fillRect(0, 0, size, size);

    const sw = sourceDrawable.naturalWidth || sourceDrawable.width || size;
    const sh = sourceDrawable.naturalHeight || sourceDrawable.height || size;
    const scale = Math.min(size / sw, size / sh);
    const dw = sw * scale;
    const dh = sh * scale;
    ctx.drawImage(sourceDrawable, (size - dw) / 2, (size - dh) / 2, dw, dh);
  }

  /**
   * Render transformed artwork onto the "After" canvas.
   */
  function renderRemix(canvas, sourceDrawable, rawState, size = 560) {
    if (!canvas || !sourceDrawable) return;
    const state = Object.assign({}, DEFAULT_STATE, rawState || {});
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    // Step 1: Prepare normalized square source tile on offscreen canvas
    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = size;
    srcCanvas.height = size;
    const sctx = srcCanvas.getContext('2d');
    sctx.fillStyle = BACKGROUNDS[state.backgroundMode] || BACKGROUNDS.cream;
    sctx.fillRect(0, 0, size, size);

    const sw = sourceDrawable.naturalWidth || sourceDrawable.width || size;
    const sh = sourceDrawable.naturalHeight || sourceDrawable.height || size;
    const baseScale = Math.min(size / sw, size / sh) * (state.scale / 100);
    const dw = sw * baseScale;
    const dh = sh * baseScale;

    sctx.save();
    sctx.translate(size / 2, size / 2);
    sctx.rotate((state.rotation * Math.PI) / 180);
    sctx.drawImage(sourceDrawable, -dw / 2, -dh / 2, dw, dh);
    sctx.restore();

    // Step 2: Geometric transformation (strip shift, diamond tile, radial prism)
    const geoCanvas = document.createElement('canvas');
    geoCanvas.width = size;
    geoCanvas.height = size;
    const gctx = geoCanvas.getContext('2d');
    gctx.fillStyle = BACKGROUNDS[state.backgroundMode] || BACKGROUNDS.cream;
    gctx.fillRect(0, 0, size, size);

    if (state.geometricMode === 'strip_shift') {
      const strips = 8;
      const stripW = size / strips;
      for (let i = 0; i < strips; i++) {
        const shiftY = (i % 2 === 0 ? 0 : size * 0.16);
        gctx.drawImage(srcCanvas, i * stripW, 0, stripW, size, i * stripW, shiftY, stripW, size);
        if (shiftY > 0) {
          gctx.drawImage(srcCanvas, i * stripW, size - shiftY, stripW, shiftY, i * stripW, 0, stripW, shiftY);
        }
      }
    } else if (state.geometricMode === 'diamond_tile') {
      gctx.save();
      gctx.translate(size / 2, size / 2);
      gctx.rotate(Math.PI / 4);
      gctx.scale(0.86, 0.86);
      gctx.drawImage(srcCanvas, -size / 2, -size / 2);
      gctx.restore();
    } else if (state.geometricMode === 'radial_prism') {
      const slices = 8;
      const cx = size / 2;
      const cy = size / 2;
      const rad = size * 0.72;
      for (let i = 0; i < slices; i++) {
        gctx.save();
        gctx.translate(cx, cy);
        gctx.rotate((i * Math.PI * 2) / slices);
        gctx.beginPath();
        gctx.moveTo(0, 0);
        gctx.arc(0, 0, rad, -Math.PI / slices, Math.PI / slices);
        gctx.closePath();
        gctx.clip();
        if (i % 2 === 1) gctx.scale(1, -1);
        gctx.drawImage(srcCanvas, -cx, -cy);
        gctx.restore();
      }
    } else {
      gctx.drawImage(srcCanvas, 0, 0);
    }

    // Step 3: Symmetry transformation
    const symCanvas = document.createElement('canvas');
    symCanvas.width = size;
    symCanvas.height = size;
    const yctx = symCanvas.getContext('2d');
    const half = size / 2;

    if (state.symmetryMode === 'horizontal') {
      yctx.drawImage(geoCanvas, 0, 0, half, size, 0, 0, half, size);
      yctx.save(); yctx.translate(size, 0); yctx.scale(-1, 1);
      yctx.drawImage(geoCanvas, 0, 0, half, size, 0, 0, half, size);
      yctx.restore();
    } else if (state.symmetryMode === 'vertical') {
      yctx.drawImage(geoCanvas, 0, 0, size, half, 0, 0, size, half);
      yctx.save(); yctx.translate(0, size); yctx.scale(1, -1);
      yctx.drawImage(geoCanvas, 0, 0, size, half, 0, 0, size, half);
      yctx.restore();
    } else if (state.symmetryMode === 'four_way') {
      yctx.drawImage(geoCanvas, 0, 0, half, half, 0, 0, half, half);
      yctx.save(); yctx.translate(size, 0); yctx.scale(-1, 1); yctx.drawImage(geoCanvas, 0, 0, half, half, 0, 0, half, half); yctx.restore();
      yctx.save(); yctx.translate(0, size); yctx.scale(1, -1); yctx.drawImage(geoCanvas, 0, 0, half, half, 0, 0, half, half); yctx.restore();
      yctx.save(); yctx.translate(size, size); yctx.scale(-1, -1); yctx.drawImage(geoCanvas, 0, 0, half, half, 0, 0, half, half); yctx.restore();
    } else if (state.symmetryMode === 'kaleidoscope') {
      const slices = 12;
      const cx = half, cy = half;
      for (let i = 0; i < slices; i++) {
        yctx.save();
        yctx.translate(cx, cy);
        yctx.rotate((i * Math.PI * 2) / slices);
        yctx.beginPath();
        yctx.moveTo(0, 0);
        yctx.arc(0, 0, size, 0, (Math.PI * 2) / slices + 0.02);
        yctx.closePath();
        yctx.clip();
        if (i % 2 === 1) yctx.scale(1, -1);
        yctx.drawImage(geoCanvas, -cx, -cy);
        yctx.restore();
      }
    } else {
      yctx.drawImage(geoCanvas, 0, 0);
    }

    // Step 4: Repetition / Tiling + optional Brick Half-Drop Offset
    ctx.fillStyle = BACKGROUNDS[state.backgroundMode] || BACKGROUNDS.cream;
    ctx.fillRect(0, 0, size, size);

    const rep = Math.max(1, Math.min(4, Math.round(Number(state.repeatCount) || 1)));
    const tile = size / rep;
    const elemDeg = Number(state.elementRotation) || 0;
    for (let r = 0; r < rep; r++) {
      const rowOffset = (state.brickOffset && r % 2 === 1) ? tile / 2 : 0;
      for (let c = -1; c <= rep; c++) {
        const dx = c * tile + rowOffset;
        if (dx + tile < 0 || dx > size) continue;
        ctx.save();
        ctx.beginPath();
        ctx.rect(dx, r * tile, tile, tile);
        ctx.clip();
        if (elemDeg !== 0 || state.alternateElementRot) {
          const tileAngle = state.alternateElementRot && ((r + c) % 2 !== 0)
            ? (elemDeg + 90)
            : elemDeg;
          ctx.translate(dx + tile / 2, r * tile + tile / 2);
          ctx.rotate((tileAngle * Math.PI) / 180);
          ctx.drawImage(symCanvas, 0, 0, size, size, -tile / 2, -tile / 2, tile, tile);
        } else {
          ctx.drawImage(symCanvas, 0, 0, size, size, dx, r * tile, tile, tile);
        }
        ctx.restore();
      }
    }

    // Step 5: Pattern Blending with procedural MotifBridge pattern
    if (state.blendPatternType && state.blendPatternType !== 'none' && window.MotifPatternEngine && state.blendOpacity > 0) {
      const blendCanvas = document.createElement('canvas');
      window.MotifPatternEngine.renderToCanvas(blendCanvas, {
        patternType: state.blendPatternType,
        palette: state.colorMode === 'indigo_cream' ? 'indigo_cream' : 'terracotta_gold',
        symmetry: 'four_way',
        complexity: 'medium',
        density: 5,
        repetition: Math.max(1, rep),
        seed: 'REMIX-BLEND-2027',
      }, size);

      ctx.save();
      ctx.globalCompositeOperation = state.blendMode || 'multiply';
      ctx.globalAlpha = Math.max(0.05, Math.min(0.9, state.blendOpacity / 100));
      ctx.drawImage(blendCanvas, 0, 0);
      ctx.restore();
    }

    // Step 6: Color transformation (Hue/Sat/Contrast + Duotone palette remap)
    applyColorRemap(ctx, size, state);

    // Step 6b: Deterministic Artistic Filter
    applyArtisticFilter(ctx, size, state.artisticFilter);

    // Step 7: Shape Substitution / Motif Overlay
    applyShapeOverlay(ctx, size, state.overlayMode);

    // Subtle linen texture if backgroundMode === 'linen'
    if (state.backgroundMode === 'linen') {
      ctx.save();
      ctx.strokeStyle = 'rgba(36, 36, 36, 0.05)';
      ctx.lineWidth = 1;
      for (let i = 0; i < size; i += 6) {
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(size, i); ctx.stroke();
      }
      ctx.restore();
    }
  }

  function exportRemixAsSvg(canvas, title = 'MotifBridge Remix') {
    const pngDataUrl = canvas.toDataURL('image/png');
    const safeTitle = String(title).replace(/[<>&"]/g, '');
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${canvas.width} ${canvas.height}" width="${canvas.width}" height="${canvas.height}">
  <title>${safeTitle}</title>
  <desc>Exported from MotifBridge AI Creative Remix Studio (DevFuel Technologies Ltd.)</desc>
  <image href="${pngDataUrl}" x="0" y="0" width="${canvas.width}" height="${canvas.height}"/>
</svg>`;
  }

  return {
    DEFAULT_STATE,
    renderOriginal,
    renderRemix,
    exportRemixAsSvg,
    buildVariationPresets,
  };
})();
