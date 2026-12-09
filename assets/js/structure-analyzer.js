/**
 * MotifBridge AI — Geometric Structure Visual Analyzer & Canvas Image Cropper
 *
 * Powers two Area-2 features:
 * 1. Interactive Image Cropping before sending an uploaded artwork to Gemini.
 * 2. Side-by-Side Visual Comparison between Original Artwork and its Analyzed
 *    Geometric Structure (Sobel contour extraction, symmetry axis overlays,
 *    modular repetition lattice, and quantized color-region mapping).
 */

window.MotifStructureAnalyzer = (() => {
  /**
   * Render Side-by-Side Original + Analyzed Geometric Structure onto two canvases.
   */
  function renderGeometricComparison(originalCanvas, structureCanvas, imgElement, options = {}) {
    if (!originalCanvas || !structureCanvas || !imgElement) return null;

    const opts = Object.assign({
      showEdges: true,
      showSymmetry: true,
      showGrid: true,
      showColorZones: false,
      gridDivisions: 4,
    }, options);

    const size = 360;
    originalCanvas.width = size;
    originalCanvas.height = size;
    structureCanvas.width = size;
    structureCanvas.height = size;

    const octx = originalCanvas.getContext('2d', { willReadFrequently: true });
    octx.fillStyle = '#FAF7F0';
    octx.fillRect(0, 0, size, size);

    const sw = imgElement.naturalWidth || imgElement.width || size;
    const sh = imgElement.naturalHeight || imgElement.height || size;
    const scale = Math.min(size / sw, size / sh);
    const dw = sw * scale;
    const dh = sh * scale;
    const ox = (size - dw) / 2;
    const oy = (size - dh) / 2;
    octx.drawImage(imgElement, ox, oy, dw, dh);

    // Extract pixels for real Sobel gradient & symmetry calculation
    const srcImg = octx.getImageData(0, 0, size, size);
    const src = srcImg.data;
    const gray = new Float32Array(size * size);
    for (let i = 0; i < size * size; i++) {
      const p = i * 4;
      gray[i] = 0.299 * src[p] + 0.587 * src[p + 1] + 0.114 * src[p + 2];
    }

    // Symmetry correlation metrics
    let hDiff = 0;
    let vDiff = 0;
    const halfPairs = (size * size) / 2;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size / 2; x++) {
        hDiff += Math.abs(gray[y * size + x] - gray[y * size + (size - 1 - x)]);
      }
    }
    for (let y = 0; y < size / 2; y++) {
      for (let x = 0; x < size; x++) {
        vDiff += Math.abs(gray[y * size + x] - gray[(size - 1 - y) * size + x]);
      }
    }
    const hSymPct = Math.max(0, Math.round((1 - hDiff / (halfPairs * 255)) * 100));
    const vSymPct = Math.max(0, Math.round((1 - vDiff / (halfPairs * 255)) * 100));

    // Render Analyzed Geometric Structure canvas
    const sctx = structureCanvas.getContext('2d');
    const outImg = sctx.createImageData(size, size);
    const out = outImg.data;

    let edgePixels = 0;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = y * size + x;
        const p = idx * 4;

        let mag = 0;
        if (x > 0 && x < size - 1 && y > 0 && y < size - 1) {
          const tl = gray[(y - 1) * size + (x - 1)];
          const tc = gray[(y - 1) * size + x];
          const tr = gray[(y - 1) * size + (x + 1)];
          const ml = gray[y * size + (x - 1)];
          const mr = gray[y * size + (x + 1)];
          const bl = gray[(y + 1) * size + (x - 1)];
          const bc = gray[(y + 1) * size + x];
          const br = gray[(y + 1) * size + (x + 1)];
          const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
          const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
          mag = Math.min(255, Math.sqrt(gx * gx + gy * gy) * 0.55);
        }

        if (opts.showColorZones) {
          // 4-step quantized color map + crisp edge overlay
          const qr = Math.round(src[p] / 64) * 64;
          const qg = Math.round(src[p + 1] / 64) * 64;
          const qb = Math.round(src[p + 2] / 64) * 64;
          if (opts.showEdges && mag > 42) {
            out[p] = 201; out[p + 1] = 164; out[p + 2] = 92; out[p + 3] = 255; // Gold edges
            edgePixels++;
          } else {
            out[p] = qr; out[p + 1] = qg; out[p + 2] = qb; out[p + 3] = 255;
          }
        } else {
          // Architectural blueprint ground (Deep Indigo #0F1A3D) with luminous Cream/Gold structural edges
          if (opts.showEdges && mag > 38) {
            const strong = mag > 95;
            out[p] = strong ? 250 : 201;
            out[p + 1] = strong ? 247 : 164;
            out[p + 2] = strong ? 240 : 92;
            out[p + 3] = 255;
            edgePixels++;
          } else {
            out[p] = 15; out[p + 1] = 26; out[p + 2] = 61; out[p + 3] = 255;
          }
        }
      }
    }
    sctx.putImageData(outImg, 0, 0);

    // Modular Grid Lattice Overlay
    if (opts.showGrid) {
      const div = Math.max(2, Math.min(8, Number(opts.gridDivisions) || 4));
      sctx.save();
      sctx.strokeStyle = 'rgba(138, 154, 120, 0.45)';
      sctx.lineWidth = 1;
      sctx.setLineDash([4, 4]);
      for (let i = 1; i < div; i++) {
        const pos = (i / div) * size;
        sctx.beginPath(); sctx.moveTo(pos, 0); sctx.lineTo(pos, size); sctx.stroke();
        sctx.beginPath(); sctx.moveTo(0, pos); sctx.lineTo(size, pos); sctx.stroke();
      }
      // Subtle diagonal compass chords
      sctx.strokeStyle = 'rgba(201, 164, 92, 0.25)';
      sctx.beginPath(); sctx.moveTo(0, 0); sctx.lineTo(size, size); sctx.stroke();
      sctx.beginPath(); sctx.moveTo(size, 0); sctx.lineTo(0, size); sctx.stroke();
      sctx.restore();
    }

    // Symmetry Axes Overlay
    if (opts.showSymmetry) {
      sctx.save();
      sctx.strokeStyle = '#B65D3A';
      sctx.lineWidth = 2;
      sctx.setLineDash([8, 5]);
      // Vertical mirror axis
      sctx.beginPath(); sctx.moveTo(size / 2, 8); sctx.lineTo(size / 2, size - 8); sctx.stroke();
      // Horizontal mirror axis
      sctx.beginPath(); sctx.moveTo(8, size / 2); sctx.lineTo(size - 8, size / 2); sctx.stroke();
      // Center registration ring
      sctx.setLineDash([]);
      sctx.strokeStyle = '#C9A45C';
      sctx.beginPath(); sctx.arc(size / 2, size / 2, 18, 0, Math.PI * 2); sctx.stroke();
      sctx.beginPath(); sctx.arc(size / 2, size / 2, 4, 0, Math.PI * 2); sctx.fillStyle = '#FAF7F0'; sctx.fill();

      // Axis badges
      sctx.font = '600 11px Inter, sans-serif';
      sctx.fillStyle = 'rgba(15, 26, 61, 0.88)';
      sctx.fillRect(size / 2 + 6, 10, 86, 20);
      sctx.fillStyle = '#FAF7F0';
      sctx.fillText(`H-Sym: ${hSymPct}%`, size / 2 + 12, 24);

      sctx.fillStyle = 'rgba(15, 26, 61, 0.88)';
      sctx.fillRect(10, size / 2 - 26, 86, 20);
      sctx.fillStyle = '#FAF7F0';
      sctx.fillText(`V-Sym: ${vSymPct}%`, 16, size / 2 - 12);
      sctx.restore();
    }

    const edgeDensityPct = Math.round((edgePixels / (size * size)) * 100);
    return { hSymPct, vSymPct, edgeDensityPct };
  }

  /**
   * Crop a loaded image according to normalized crop rectangle { xPct, yPct, sizePct } (0..100)
   * and return { dataUrl, file } ready for preview & multipart upload.
   */
  function cropImage(imgElement, crop = { xPct: 0, yPct: 0, wPct: 100, hPct: 100 }, filename = 'cropped-artwork.png') {
    return new Promise((resolve, reject) => {
      try {
        const iw = imgElement.naturalWidth || imgElement.width;
        const ih = imgElement.naturalHeight || imgElement.height;
        const sx = Math.round((Math.max(0, Math.min(90, crop.xPct)) / 100) * iw);
        const sy = Math.round((Math.max(0, Math.min(90, crop.yPct)) / 100) * ih);
        const sw = Math.max(32, Math.round((Math.max(10, Math.min(100 - crop.xPct, crop.wPct)) / 100) * iw));
        const sh = Math.max(32, Math.round((Math.max(10, Math.min(100 - crop.yPct, crop.hPct)) / 100) * ih));

        const outW = Math.min(1200, sw);
        const outH = Math.min(1200, sh);
        const c = document.createElement('canvas');
        c.width = outW;
        c.height = outH;
        const ctx = c.getContext('2d');
        ctx.drawImage(imgElement, sx, sy, sw, sh, 0, 0, outW, outH);

        const dataUrl = c.toDataURL('image/png');
        c.toBlob((blob) => {
          if (!blob) {
            reject(new Error('Crop export failed.'));
            return;
          }
          const file = new File([blob], filename, { type: 'image/png' });
          resolve({ dataUrl, file, width: outW, height: outH });
        }, 'image/png');
      } catch (err) {
        reject(err);
      }
    });
  }

  return {
    renderGeometricComparison,
    cropImage,
  };
})();
