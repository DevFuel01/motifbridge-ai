/**
 * MotifBridge AI — Tactile-Ready Raised-Relief SVG & Heightmap Generator
 *
 * Converts deterministic MotifBridge geometric pattern scene graphs into
 * simplified, high-contrast, raised-relief SVG blueprints and grayscale
 * elevation heightmaps suitable for swell-paper embossing or CAD extrusion.
 *
 * Note: Generates tactile-ready digital design representations; does not
 * physically manufacture or 3D-print objects.
 */

window.MotifTactileEngine = (() => {
  const DEFAULT_OPTIONS = {
    reliefDepthMm: 2.0,     // 0.5 .. 4.0 mm metadata + bevel depth + heightmap brightness
    lineThickness: 5.5,     // 2 .. 14 px
    shapeSeparation: 14,    // 0 .. 35 (%) scale-down separation around unit center
    simplification: 2,      // 1 (detailed) | 2 (balanced) | 3 (bold tactile contours only)
    highContrastOutline: true,
    previewMode: 'emboss',  // 'emboss' | 'heightmap'
  };

  let tacIdSeq = 0;

  function generateTactileSvg(patternConfig, rawOptions = {}, size = 600) {
    const uid = ++tacIdSeq;
    const unitId = `tac-unit-${uid}`;
    const clipId = `tac-clip-${uid}`;
    const embossId = `tac-emboss-${uid}`;
    const opts = Object.assign({}, DEFAULT_OPTIONS, rawOptions || {});
    const scene = window.MotifPatternEngine.buildScene(patternConfig, size);
    const minWeight = opts.simplification >= 3 ? 3 : opts.simplification === 2 ? 2 : 1;

    // Filter fine visual noise that becomes unreadable under fingertips
    const filtered = scene.unitPrimitives.filter((p) => (p.weight || 2) >= minWeight);
    const sepScale = Math.max(0.65, 1 - (Number(opts.shapeSeparation) || 0) / 100);
    const depthNorm = Math.max(0.25, Math.min(1, Number(opts.reliefDepthMm) / 4.0));
    const heightGray = Math.round(135 + depthNorm * 120); // 135..255 brightness for heightmap
    const raisedColor = opts.previewMode === 'heightmap'
      ? `rgb(${heightGray},${heightGray},${heightGray})`
      : (opts.highContrastOutline ? '#FAF7F0' : '#E7DEC8');
    const fillTone = opts.previewMode === 'heightmap'
      ? `rgb(${Math.round(heightGray * 0.78)},${Math.round(heightGray * 0.78)},${Math.round(heightGray * 0.78)})`
      : (opts.highContrastOutline ? '#2D2D2D' : '#353535');
    const baseBg = opts.previewMode === 'heightmap' ? '#000000' : '#111111';
    const strokeW = Math.max(2, Number(opts.lineThickness) || 5.5);

    const cxUnit = scene.unitSize / 2;
    const cyUnit = scene.unitSize / 2;

    const tactilePrimitivesSvg = filtered.map((p) => {
      const hasSolidFill = p.fill && p.fill !== 'none' && p.kind !== 'line' && p.kind !== 'polyline';
      const fillAttr = hasSolidFill ? fillTone : 'none';
      const aStr = `fill="${fillAttr}" stroke="${raisedColor}" stroke-width="${strokeW.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"`;

      if (p.kind === 'rect') {
        return `<rect x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}" width="${p.w.toFixed(1)}" height="${p.h.toFixed(1)}" ${aStr}/>`;
      }
      if (p.kind === 'circle') {
        return `<circle cx="${p.cx.toFixed(1)}" cy="${p.cy.toFixed(1)}" r="${Math.max(3, p.r).toFixed(1)}" ${aStr}/>`;
      }
      if (p.kind === 'line') {
        return `<line x1="${p.x1.toFixed(1)}" y1="${p.y1.toFixed(1)}" x2="${p.x2.toFixed(1)}" y2="${p.y2.toFixed(1)}" ${aStr}/>`;
      }
      if (p.kind === 'polygon' || p.kind === 'polyline') {
        const pts = p.points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
        return `<${p.kind} points="${pts}" ${aStr}/>`;
      }
      if (p.kind === 'path') {
        return `<path d="${p.d}" ${aStr}/>`;
      }
      return '';
    }).join('\n      ');

    const ts = scene.tileSize;
    const us = scene.unitSize;
    const sym = scene.symmetry;
    const sepTransform = sepScale < 0.999
      ? `translate(${cxUnit.toFixed(2)},${cyUnit.toFixed(2)}) scale(${sepScale.toFixed(3)}) translate(${(-cxUnit).toFixed(2)},${(-cyUnit).toFixed(2)})`
      : '';

    let tileContent = '';
    if (sym === 'four_way') {
      tileContent = `
      <use href="#${unitId}"/>
      <use href="#${unitId}" transform="translate(${ts.toFixed(2)},0) scale(-1,1)"/>
      <use href="#${unitId}" transform="translate(0,${ts.toFixed(2)}) scale(1,-1)"/>
      <use href="#${unitId}" transform="translate(${ts.toFixed(2)},${ts.toFixed(2)}) scale(-1,-1)"/>`;
    } else if (sym === 'horizontal') {
      const sy = (ts / us).toFixed(4);
      tileContent = `
      <use href="#${unitId}" transform="scale(1,${sy})"/>
      <use href="#${unitId}" transform="translate(${ts.toFixed(2)},0) scale(-1,${sy})"/>`;
    } else if (sym === 'vertical') {
      const sx = (ts / us).toFixed(4);
      tileContent = `
      <use href="#${unitId}" transform="scale(${sx},1)"/>
      <use href="#${unitId}" transform="translate(0,${ts.toFixed(2)}) scale(${sx},-1)"/>`;
    } else if (sym === 'radial') {
      const half = (ts / 2).toFixed(2);
      tileContent = [0, 90, 180, 270]
        .map((deg) => `<use href="#${unitId}" transform="translate(${half},${half}) rotate(${deg}) scale(0.5,0.5)"/>`)
        .join('\n      ');
    } else {
      tileContent = `<use href="#${unitId}"/>`;
    }

    const tiles = [];
    for (let r = 0; r < scene.repetition; r++) {
      for (let c = 0; c < scene.repetition; c++) {
        tiles.push(`<g transform="translate(${(c * ts).toFixed(2)},${(r * ts).toFixed(2)})" clip-path="url(#${clipId})">${tileContent}</g>`);
      }
    }

    const embossDepthPx = (Number(opts.reliefDepthMm) * 1.4).toFixed(1);
    const filterDef = opts.previewMode === 'emboss'
      ? `<filter id="${embossId}" x="-10%" y="-10%" width="125%" height="125%">
      <feDropShadow dx="${embossDepthPx}" dy="${embossDepthPx}" stdDeviation="1.4" flood-color="#000000" flood-opacity="0.92"/>
      <feDropShadow dx="-1" dy="-1" stdDeviation="0.6" flood-color="#C9A45C" flood-opacity="0.45"/>
    </filter>`
      : '';
    const reliefFilterAttr = opts.previewMode === 'emboss' ? ` filter="url(#${embossId})"` : '';
    const rotTransform = scene.rotation % 360 !== 0
      ? ` transform="rotate(${scene.rotation} ${size / 2} ${size / 2})"`
      : '';
    const safeSeed = String(scene.config.seed || 'TACTILE').replace(/[<>&"]/g, '');

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Tactile-ready raised-relief pattern (${safeSeed})">
  <title>MotifBridge Tactile Relief Blueprint — ${safeSeed}</title>
  <desc>Tactile-ready raised-relief SVG representation. Relief Depth: ${opts.reliefDepthMm}mm, Line Width: ${strokeW}px, Simplification Level: ${opts.simplification}. Digital blueprint for tactile embossing or 3D relief extrusion.</desc>
  <metadata>
    <motifbridge:tactile xmlns:motifbridge="https://motifbridge.devfuel.tech/ns/tactile"
      seed="${safeSeed}"
      relief-depth-mm="${opts.reliefDepthMm}"
      base-plate-mm="2.0"
      line-thickness-px="${strokeW}"
      shape-separation-pct="${opts.shapeSeparation}"
      simplification-level="${opts.simplification}"
      preview-mode="${opts.previewMode}" />
  </metadata>
  <defs>
    ${filterDef}
    <clipPath id="${clipId}"><rect x="0" y="0" width="${ts.toFixed(2)}" height="${ts.toFixed(2)}"/></clipPath>
    <g id="${unitId}" ${sepTransform ? `transform="${sepTransform}"` : ''}>
      ${tactilePrimitivesSvg}
    </g>
  </defs>
  <g id="tactile-base-plate" data-elevation-mm="0">
    <rect width="${size}" height="${size}" fill="${baseBg}"/>
  </g>
  <g id="tactile-raised-relief" data-relief-depth-mm="${opts.reliefDepthMm}"${reliefFilterAttr}${rotTransform}>
    ${tiles.join('\n    ')}
  </g>
  <g id="tactile-orientation-frame" data-relief-depth-mm="${opts.reliefDepthMm}">
    <rect x="14" y="14" width="${size - 28}" height="${size - 28}" fill="none" stroke="${raisedColor}" stroke-width="${Math.max(4, strokeW).toFixed(1)}"/>
    <!-- Tactile top-left orientation notch for non-visual right-side-up registration -->
    <polygon points="14,14 48,14 14,48" fill="${raisedColor}"/>
  </g>
</svg>`;
  }

  /**
   * Convert the grayscale heightmap SVG into a downloadable PNG heightmap for 3D slicers / Blender.
   */
  function exportHeightmapPng(patternConfig, options, filename = 'motifbridge-tactile-heightmap.png') {
    const svg = generateTactileSvg(patternConfig, Object.assign({}, options, { previewMode: 'heightmap' }), 1024);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 1024;
      c.height = 1024;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, 1024, 1024);
      ctx.drawImage(img, 0, 0, 1024, 1024);
      URL.revokeObjectURL(url);
      const a = document.createElement('a');
      a.href = c.toDataURL('image/png');
      a.download = filename;
      a.click();
    };
    img.src = url;
  }

  return {
    DEFAULT_OPTIONS,
    generateTactileSvg,
    exportHeightmapPng,
  };
})();
