/**
 * MotifBridge AI — Accessibility Plus Engine
 * - Plain-Language Simplified Artwork Descriptions
 * - Grade-1 Unicode Braille Preview & 40-Column .BRF Embosser Export
 * - Direct Watertight Binary .STL 3D-Printable Tactile Relief Mesh Exporter
 */

window.MotifA11yPlus = (() => {
  const BRAILLE_MAP = {
    a: '⠁', b: '⠃', c: '⠉', d: '⠙', e: '⠑', f: '⠋', g: '⠛', h: '⠓', i: '⠊', j: '⠚',
    k: '⠅', l: '⠇', m: '⠍', n: '⠝', o: '⠕', p: '⠏', q: '⠟', r: '⠗', s: '⠎', t: '⠞',
    u: '⠥', v: '⠧', w: '⠺', x: '⠭', y: '⠽', z: '⠵',
    '1': '⠁', '2': '⠃', '3': '⠉', '4': '⠙', '5': '⠑', '6': '⠋', '7': '⠛', '8': '⠓', '9': '⠊', '0': '⠚',
    ' ': ' ', '.': '⠲', ',': '⠂', ';': '⠆', ':': '⠒', '!': '⠖', '?': '⠦', '-': '⠤', '(': '⠐⠣', ')': '⠐⠜',
  };

  function toUnicodeBraille(text) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    let out = '';
    let inNumber = false;
    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      if (ch >= '0' && ch <= '9') {
        if (!inNumber) { out += '⠼'; inNumber = true; }
        out += BRAILLE_MAP[ch] || '';
      } else {
        inNumber = false;
        if (ch >= 'A' && ch <= 'Z') {
          out += '⠠' + (BRAILLE_MAP[ch.toLowerCase()] || '');
        } else {
          out += BRAILLE_MAP[ch.toLowerCase()] || ' ';
        }
      }
    }
    return out;
  }

  /**
   * Standard 40-character-per-line ASCII Braille Ready Format (.brf) for embossers & Braille displays.
   */
  function toBrfText(title, description) {
    const raw = `MOTIFBRIDGE AI TACTILE DESCRIPTION\n${String(title || '').toUpperCase()}\n\n${String(description || '')}`
      .replace(/[^\x20-\x7E\n]/g, ' ');
    const lines = [];
    for (const para of raw.split('\n')) {
      const words = para.trim().split(/\s+/).filter(Boolean);
      if (!words.length) { lines.push(''); continue; }
      let cur = '';
      for (const w of words) {
        if ((cur + (cur ? ' ' : '') + w).length > 40) {
          if (cur) lines.push(cur.toUpperCase());
          cur = w;
        } else {
          cur += (cur ? ' ' : '') + w;
        }
      }
      if (cur) lines.push(cur.toUpperCase());
    }
    return lines.join('\r\n');
  }

  /**
   * Plain-Language Simplified Artwork Description mode (shorter sentences, calm vocabulary).
   */
  function simplifyDescription(desc) {
    if (!desc) return null;
    const shortAlt = desc.short_alt || 'Geometric pattern study.';
    const parts = [
      shortAlt,
      desc.shapes_and_patterns ? `Main shapes: ${desc.shapes_and_patterns.split('.')[0]}.` : '',
      desc.color_relationships ? `Colors: ${desc.color_relationships.split('.')[0]}.` : '',
      desc.visual_atmosphere ? `Overall feel: ${desc.visual_atmosphere.split('.')[0]}.` : '',
    ].filter(Boolean);

    return Object.assign({}, desc, {
      full_narration: parts.join(' '),
      simplified_active: true,
    });
  }

  /**
   * Generate a genuine, watertight Binary .STL 3D relief mesh directly from the tactile heightmap SVG.
   * Dimensions: 100mm x 100mm plaque, 2.0mm solid base + reliefDepthMm raised pattern geometry.
   */
  function exportTactileStl(patternConfig, tactileOptions, filename = 'motifbridge-tactile-relief.stl') {
    return new Promise((resolve, reject) => {
      try {
        const svg = window.MotifTactileEngine.generateTactileSvg(
          patternConfig,
          Object.assign({}, tactileOptions, { previewMode: 'heightmap' }),
          256
        );
        const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const img = new Image();
        img.onload = () => {
          const grid = 64; // 64x64 vertex grid = ~8,700 triangles (crisp, fast, compact ~435KB binary STL!)
          const c = document.createElement('canvas');
          c.width = grid;
          c.height = grid;
          const ctx = c.getContext('2d', { willReadFrequently: true });
          ctx.fillStyle = '#000000';
          ctx.fillRect(0, 0, grid, grid);
          ctx.drawImage(img, 0, 0, grid, grid);
          URL.revokeObjectURL(url);

          const px = ctx.getImageData(0, 0, grid, grid).data;
          const baseMm = 2.0;
          const depthMm = Math.max(0.5, Math.min(5.0, Number(tactileOptions?.reliefDepthMm) || 2.0));
          const sizeMm = 100.0;
          const stepMm = sizeMm / (grid - 1);

          const zAt = (gx, gy) => {
            const idx = (gy * grid + gx) * 4;
            return baseMm + (px[idx] / 255) * depthMm;
          };

          const tris = [];
          const pushTri = (a, b, cPt) => tris.push([a, b, cPt]);

          // Top relief surface
          for (let y = 0; y < grid - 1; y++) {
            for (let x = 0; x < grid - 1; x++) {
              const x0 = x * stepMm, x1 = (x + 1) * stepMm;
              const y0 = (grid - 1 - y) * stepMm, y1 = (grid - 2 - y) * stepMm;
              const p00 = [x0, y0, zAt(x, y)];
              const p10 = [x1, y0, zAt(x + 1, y)];
              const p01 = [x0, y1, zAt(x, y + 1)];
              const p11 = [x1, y1, zAt(x + 1, y + 1)];
              pushTri(p00, p10, p11);
              pushTri(p00, p11, p01);
            }
          }

          // Bottom flat base plate (z = 0)
          pushTri([0, 0, 0], [sizeMm, sizeMm, 0], [sizeMm, 0, 0]);
          pushTri([0, 0, 0], [0, sizeMm, 0], [sizeMm, sizeMm, 0]);

          // Perimeter side walls so the STL mesh is watertight for 3D slicers
          for (let i = 0; i < grid - 1; i++) {
            const a = i * stepMm, b = (i + 1) * stepMm;
            // Top edge (y = 0 -> world Y = sizeMm)
            pushTri([a, sizeMm, 0], [a, sizeMm, zAt(i, 0)], [b, sizeMm, zAt(i + 1, 0)]);
            pushTri([a, sizeMm, 0], [b, sizeMm, zAt(i + 1, 0)], [b, sizeMm, 0]);
            // Bottom edge (y = grid-1 -> world Y = 0)
            pushTri([a, 0, 0], [b, 0, zAt(i + 1, grid - 1)], [a, 0, zAt(i, grid - 1)]);
            pushTri([a, 0, 0], [b, 0, 0], [b, 0, zAt(i + 1, grid - 1)]);
            // Left edge (x = 0)
            const y0 = (grid - 1 - i) * stepMm, y1 = (grid - 2 - i) * stepMm;
            pushTri([0, y0, 0], [0, y1, zAt(0, i + 1)], [0, y0, zAt(0, i)]);
            pushTri([0, y0, 0], [0, y1, 0], [0, y1, zAt(0, i + 1)]);
            // Right edge (x = grid-1)
            pushTri([sizeMm, y0, 0], [sizeMm, y0, zAt(grid - 1, i)], [sizeMm, y1, zAt(grid - 1, i + 1)]);
            pushTri([sizeMm, y0, 0], [sizeMm, y1, zAt(grid - 1, i + 1)], [sizeMm, y1, 0]);
          }

          // Write Binary STL buffer (80-byte header + 4-byte count + 50 bytes/triangle)
          const buf = new ArrayBuffer(84 + tris.length * 50);
          const view = new DataView(buf);
          const header = 'MotifBridge AI Tactile Relief STL (mm) - DevFuel Technologies Ltd.';
          for (let i = 0; i < Math.min(80, header.length); i++) {
            view.setUint8(i, header.charCodeAt(i));
          }
          view.setUint32(80, tris.length, true);

          let offset = 84;
          for (const [v1, v2, v3] of tris) {
            // Compute surface normal
            const ux = v2[0] - v1[0], uy = v2[1] - v1[1], uz = v2[2] - v1[2];
            const vx = v3[0] - v1[0], vy = v3[1] - v1[1], vz = v3[2] - v1[2];
            let nx = uy * vz - uz * vy;
            let ny = uz * vx - ux * vz;
            let nz = ux * vy - uy * vx;
            const len = Math.hypot(nx, ny, nz) || 1;
            nx /= len; ny /= len; nz /= len;

            view.setFloat32(offset, nx, true); offset += 4;
            view.setFloat32(offset, ny, true); offset += 4;
            view.setFloat32(offset, nz, true); offset += 4;
            for (const v of [v1, v2, v3]) {
              view.setFloat32(offset, v[0], true); offset += 4;
              view.setFloat32(offset, v[1], true); offset += 4;
              view.setFloat32(offset, v[2], true); offset += 4;
            }
            view.setUint16(offset, 0, true); offset += 2;
          }

          const stlBlob = new Blob([buf], { type: 'application/sla' });
          const dlUrl = URL.createObjectURL(stlBlob);
          const a = document.createElement('a');
          a.href = dlUrl;
          a.download = filename;
          a.click();
          setTimeout(() => URL.revokeObjectURL(dlUrl), 1500);
          resolve({ triangles: tris.length, bytes: buf.byteLength });
        };
        img.onerror = () => reject(new Error('Could not rasterize heightmap for STL export.'));
        img.src = url;
      } catch (err) {
        reject(err);
      }
    });
  }

  return {
    toUnicodeBraille,
    toBrfText,
    simplifyDescription,
    exportTactileStl,
  };
})();
