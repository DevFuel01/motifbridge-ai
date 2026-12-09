/**
 * MotifBridge AI — Deterministic Procedural Pattern Engine (Canvas + Vector SVG)
 *
 * Uses seeded Mulberry32 PRNG and a unified vector primitive scene graph so
 * live Canvas rendering, high-resolution PNG export, crisp SVG export, and
 * Accessibility Tactile Relief conversion share exact deterministic geometry.
 */

window.MotifPatternEngine = (() => {
  const PALETTES = {
    indigo_cream: {
      label: 'Indigo & Cream',
      bg: '#172554',
      colors: ['#FAF7F0', '#C9A45C', '#3B5299', '#E6DEC8'],
    },
    terracotta_gold: {
      label: 'Terracotta & Gold',
      bg: '#FAF7F0',
      colors: ['#B65D3A', '#172554', '#C9A45C', '#242424'],
    },
    earth_tones: {
      label: 'Earth Tones',
      bg: '#242424',
      colors: ['#FAF7F0', '#B65D3A', '#C9A45C', '#8A9A78'],
    },
    vibrant_african: {
      label: 'Vibrant Heritage',
      bg: '#172554',
      colors: ['#C9A45C', '#B65D3A', '#FAF7F0', '#8A9A78'],
    },
    monochrome: {
      label: 'Monochrome Ink',
      bg: '#FAF7F0',
      colors: ['#242424', '#525252', '#172554', '#A3A3A3'],
    },
    custom: {
      label: 'Custom Colors',
      bg: '#172554',
      colors: ['#FAF7F0', '#B65D3A', '#C9A45C', '#8A9A78'],
    },
  };

  const DEFAULT_CONFIG = {
    patternType: 'grid_based',
    shapeFamily: 'auto',  // auto | diamonds | circles | triangles | arches | hexagons
    palette: 'indigo_cream',
    customColors: ['#172554', '#FAF7F0', '#B65D3A', '#C9A45C'],
    complexity: 'medium', // simple | medium | complex
    symmetry: 'four_way', // none | horizontal | vertical | radial | four_way
    density: 5,           // 2..10
    shapeSize: 72,        // 30..100 (%)
    rotation: 0,          // 0..360
    repetition: 2,        // 1..5
    spacing: 8,           // 0..24
    canvasPreset: 'square', // square | portrait_a4 | landscape_16_9 | textile_4_3 | custom
    canvasWidth: 600,
    canvasHeight: 600,
    transparentBg: false,
    seed: 'ADIRE-2027-INDIGO',
  };

  const CANVAS_PRESETS = {
    square:         { label: 'Square (1:1)', w: 600, h: 600, printW: 2400, printH: 2400 },
    portrait_a4:    { label: 'Poster Portrait (A4)', w: 500, h: 707, printW: 2480, printH: 3508 },
    landscape_16_9: { label: 'Banner Landscape (16:9)', w: 720, h: 405, printW: 2560, printH: 1440 },
    textile_4_3:    { label: 'Textile Swatch (4:3)', w: 640, h: 480, printW: 2400, printH: 1800 },
    custom:         { label: 'Custom Dimensions', w: 600, h: 600, printW: 2000, printH: 2000 },
  };

  function hashSeed(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    return () => {
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      return (h ^= h >>> 16) >>> 0;
    };
  }

  function createRng(seedStr) {
    const seedGen = hashSeed(String(seedStr || 'MOTIFBRIDGE-2027'));
    let a = seedGen();
    return function rand() {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function resolvePalette(config) {
    if (config.palette === 'custom' && Array.isArray(config.customColors) && config.customColors.length >= 4) {
      return {
        label: 'Custom Colors',
        bg: config.customColors[0],
        colors: [config.customColors[1], config.customColors[2], config.customColors[3], config.customColors[1]],
      };
    }
    return PALETTES[config.palette] || PALETTES.indigo_cream;
  }

  function randomSeedString(prefix = 'MB') {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return `${prefix}-2027-${code}`;
  }

  /**
   * Build base-unit primitives in a normalized [0..unitSize] coordinate space.
   * Each primitive has: { kind, ...geometry, fill, stroke, strokeWidth, dash, opacity, weight }
   * `weight`: 1 (fine micro-detail), 2 (medium motif), 3 (primary structural contour) — used by Tactile Simplification!
   */
  function generateUnitPrimitives(config, unitSize, rand, pal) {
    const primitives = [];
    const compFactor = config.complexity === 'simple' ? 1 : config.complexity === 'complex' ? 3 : 2;
    const density = Math.max(2, Math.min(10, Number(config.density) || 5));
    const sizeScale = Math.max(0.3, Math.min(1.05, (Number(config.shapeSize) || 72) / 100));
    const pad = Math.max(0, Math.min(28, Number(config.spacing) || 8)) * (unitSize / 400);
    const colors = pal.colors;
    const pick = () => colors[Math.floor(rand() * colors.length)];

    const type = config.patternType || 'geometric';

    if (type === 'grid_based') {
      // Adire-Eleko inspired compartmentalized cells with comb strokes, spirals & diamonds
      const cells = Math.max(2, Math.min(6, Math.round(density * 0.6)));
      const usable = unitSize - pad * 2;
      const gap = Math.max(3, pad * 0.7);
      const cell = (usable - gap * (cells - 1)) / cells;

      for (let r = 0; r < cells; r++) {
        for (let c = 0; c < cells; c++) {
          const x = pad + c * (cell + gap);
          const y = pad + r * (cell + gap);
          const cx = x + cell / 2;
          const cy = y + cell / 2;
          const mainCol = colors[(r + c) % 2 === 0 ? 0 : 1];
          const accCol = colors[(r + c + 1) % colors.length];

          primitives.push({
            kind: 'rect', x, y, w: cell, h: cell,
            fill: 'none', stroke: mainCol, strokeWidth: Math.max(1.5, cell * 0.028), weight: 3,
          });

          const motif = Math.floor(rand() * 4);
          const rad = (cell * 0.42) * sizeScale;

          if (motif === 0) {
            // Concentric dotted medallion
            const rings = compFactor + 1;
            for (let k = 1; k <= rings; k++) {
              const rr = (rad / rings) * k;
              primitives.push({
                kind: 'circle', cx, cy, r: rr,
                fill: 'none', stroke: k === rings ? mainCol : accCol,
                strokeWidth: k === rings ? 2.2 : 1.4,
                dash: k % 2 === 0 ? '4 4' : '', weight: k === rings ? 3 : 2,
              });
            }
            primitives.push({ kind: 'circle', cx, cy, r: Math.max(3, rad * 0.16), fill: accCol, stroke: 'none', weight: 2 });
            if (compFactor >= 2) {
              const dots = 8 * compFactor;
              for (let d = 0; d < dots; d++) {
                const a = (d / dots) * Math.PI * 2;
                primitives.push({
                  kind: 'circle',
                  cx: cx + Math.cos(a) * (rad * 0.72),
                  cy: cy + Math.sin(a) * (rad * 0.72),
                  r: Math.max(1.5, cell * 0.018),
                  fill: mainCol, stroke: 'none', weight: 1,
                });
              }
            }
          } else if (motif === 1) {
            // Nested hatched diamond
            const pts = [
              [cx, cy - rad], [cx + rad, cy], [cx, cy + rad], [cx - rad, cy],
            ];
            primitives.push({ kind: 'polygon', points: pts, fill: 'none', stroke: mainCol, strokeWidth: 2.4, weight: 3 });
            const inner = rad * 0.56;
            primitives.push({
              kind: 'polygon',
              points: [[cx, cy - inner], [cx + inner, cy], [cx, cy + inner], [cx - inner, cy]],
              fill: compFactor >= 2 ? accCol : 'none', stroke: mainCol, strokeWidth: 1.8, weight: 2,
            });
            if (compFactor >= 2) {
              const lines = compFactor * 2 + 1;
              for (let l = 1; l < lines; l++) {
                const t = l / lines;
                const ly = y + cell * 0.14 + t * (cell * 0.72);
                primitives.push({
                  kind: 'line', x1: x + cell * 0.1, y1: ly, x2: x + cell * 0.24, y2: ly,
                  stroke: mainCol, strokeWidth: 1.4, weight: 1,
                });
                primitives.push({
                  kind: 'line', x1: x + cell * 0.76, y1: ly, x2: x + cell * 0.9, y2: ly,
                  stroke: mainCol, strokeWidth: 1.4, weight: 1,
                });
              }
            }
          } else if (motif === 2) {
            // Quadrant comb lattice
            primitives.push({ kind: 'line', x1: x + 6, y1: cy, x2: x + cell - 6, y2: cy, stroke: mainCol, strokeWidth: 2, weight: 3 });
            primitives.push({ kind: 'line', x1: cx, y1: y + 6, x2: cx, y2: y + cell - 6, stroke: mainCol, strokeWidth: 2, weight: 3 });
            const bars = compFactor + 2;
            for (let b = 1; b <= bars; b++) {
              const frac = (b / (bars + 1)) * (cell * 0.42);
              primitives.push({ kind: 'line', x1: x + 8, y1: y + 8 + frac, x2: cx - 5, y2: y + 8 + frac, stroke: mainCol, strokeWidth: 1.5, weight: 1 });
              primitives.push({ kind: 'line', x1: cx + 5 + frac, y1: y + 8, x2: cx + 5 + frac, y2: cy - 5, stroke: accCol, strokeWidth: 1.5, weight: 1 });
              primitives.push({ kind: 'line', x1: x + 8 + frac, y1: cy + 5, x2: x + 8 + frac, y2: y + cell - 8, stroke: accCol, strokeWidth: 1.5, weight: 1 });
              primitives.push({ kind: 'line', x1: cx + 5, y1: cy + 5 + frac, x2: x + cell - 8, y2: cy + 5 + frac, stroke: mainCol, strokeWidth: 1.5, weight: 1 });
            }
            primitives.push({ kind: 'circle', cx, cy, r: Math.max(4, rad * 0.24), fill: accCol, stroke: mainCol, strokeWidth: 1.8, weight: 3 });
          } else {
            // Four-petal crescent diamond star
            const s = rad * 0.9;
            primitives.push({
              kind: 'polygon',
              points: [
                [cx, cy - s], [cx + s * 0.3, cy - s * 0.3], [cx + s, cy], [cx + s * 0.3, cy + s * 0.3],
                [cx, cy + s], [cx - s * 0.3, cy + s * 0.3], [cx - s, cy], [cx - s * 0.3, cy - s * 0.3],
              ],
              fill: accCol, stroke: mainCol, strokeWidth: 2, weight: 3,
            });
            primitives.push({ kind: 'circle', cx, cy, r: s * 0.2, fill: pal.bg, stroke: mainCol, strokeWidth: 1.5, weight: 2 });
          }
        }
      }
    } else if (type === 'repeating') {
      // Narrow-strip woven rhythm with staggered stepped weft blocks & warp pinstripes
      const strips = Math.max(3, Math.min(8, density));
      const sw = (unitSize - pad * 2) / strips;
      const rows = Math.max(3, Math.min(7, compFactor + 2));
      const bh = (unitSize - pad * 2) / rows;

      for (let s = 0; s < strips; s++) {
        const sx = pad + s * sw;
        const stagger = (s % 2 === 1) ? bh * 0.35 : 0;
        const primary = colors[s % colors.length];
        const secondary = colors[(s + 1) % colors.length];
        const accent = colors[(s + 2) % colors.length];

        for (let r = 0; r < rows; r++) {
          const by = pad + ((r * bh + stagger) % (unitSize - pad * 2));
          const blockH = Math.min(bh - 3, unitSize - pad - by);
          if (blockH < 12) continue;

          const kind = (r + s) % 3;
          if (kind === 0) {
            // Warp pinstripe block
            const lines = 3 + compFactor * 2;
            for (let k = 0; k < lines; k++) {
              const lx = sx + 4 + (k / Math.max(1, lines - 1)) * (sw - 8);
              primitives.push({
                kind: 'line', x1: lx, y1: by + 2, x2: lx, y2: by + blockH - 2,
                stroke: k % 2 === 0 ? primary : secondary, strokeWidth: k % 2 === 0 ? 3 : 1.6, weight: 2,
              });
            }
            primitives.push({ kind: 'rect', x: sx + 2, y: by + 2, w: sw - 4, h: 4, fill: accent, stroke: 'none', weight: 2 });
          } else if (kind === 1) {
            // Stepped weft diamond block
            primitives.push({ kind: 'rect', x: sx + 2, y: by + 1, w: sw - 4, h: blockH - 2, fill: primary, stroke: 'none', weight: 2 });
            const steps = 2 + compFactor;
            const cx = sx + sw / 2;
            const cy = by + blockH / 2;
            const maxW = (sw - 10) * sizeScale;
            const maxH = (blockH - 10) * sizeScale;
            for (let st = 0; st < steps; st++) {
              const frac = 1 - st / steps;
              const rw = maxW * frac;
              const rh = maxH * (1 - frac * 0.72);
              primitives.push({
                kind: 'rect', x: cx - rw / 2, y: cy - rh / 2, w: rw, h: rh,
                fill: st % 2 === 0 ? secondary : accent, stroke: 'none', weight: 3,
              });
            }
          } else {
            // Checkerboard / alternating notches
            const cols2 = 2 + compFactor;
            const cw = (sw - 6) / cols2;
            const ch = (blockH - 6) / 3;
            for (let rr = 0; rr < 3; rr++) {
              for (let cc = 0; cc < cols2; cc++) {
                if ((rr + cc) % 2 === 0) {
                  primitives.push({
                    kind: 'rect', x: sx + 3 + cc * cw, y: by + 3 + rr * ch, w: cw - 1, h: ch - 1,
                    fill: rr === 1 ? accent : secondary, stroke: 'none', weight: 2,
                  });
                }
              }
            }
          }
        }
        // Seam border between strips
        primitives.push({ kind: 'line', x1: sx, y1: pad, x2: sx, y2: unitSize - pad, stroke: colors[0], strokeWidth: 1.5, opacity: 0.75, weight: 3 });
      }
    } else if (type === 'radial') {
      // Polar sunburst & concentric beadwork medallion
      const cx = unitSize / 2;
      const cy = unitSize / 2;
      const maxR = (unitSize / 2 - pad - 6) * sizeScale;
      const rings = Math.max(3, Math.min(10, Math.round(density * 0.85) + compFactor));
      const spokes = (compFactor === 1 ? 6 : compFactor === 3 ? 12 : 8);

      primitives.push({ kind: 'circle', cx, cy, r: maxR, fill: 'none', stroke: colors[0], strokeWidth: 3, weight: 3 });

      for (let ring = 1; ring <= rings; ring++) {
        const r = (ring / rings) * maxR;
        const col = colors[ring % colors.length];
        const nextCol = colors[(ring + 1) % colors.length];

        if (ring % 2 === 0) {
          primitives.push({ kind: 'circle', cx, cy, r, fill: 'none', stroke: col, strokeWidth: 2, weight: 3 });
        }

        const count = spokes * (ring > 3 ? 2 : 1);
        const beadR = Math.max(2.6, (maxR / rings) * 0.34);
        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2;
          const bx = cx + Math.cos(ang) * r;
          const by = cy + Math.sin(ang) * r;

          if (ring % 3 === 0 && i % 2 === 0) {
            // Triangular sunburst ray pointing outward
            const rIn = r - (maxR / rings) * 0.65;
            const spread = (Math.PI / count) * 0.8;
            primitives.push({
              kind: 'polygon',
              points: [
                [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r],
                [cx + Math.cos(ang - spread) * rIn, cy + Math.sin(ang - spread) * rIn],
                [cx + Math.cos(ang + spread) * rIn, cy + Math.sin(ang + spread) * rIn],
              ],
              fill: nextCol, stroke: colors[0], strokeWidth: 1.2, weight: 3,
            });
          } else {
            primitives.push({
              kind: 'circle', cx: bx, cy: by, r: beadR,
              fill: i % 2 === 0 ? col : nextCol, stroke: pal.bg, strokeWidth: 0.9, weight: ring > 2 ? 2 : 3,
            });
          }
        }
      }
      primitives.push({ kind: 'circle', cx, cy, r: Math.max(8, maxR * 0.1), fill: colors[1], stroke: colors[0], strokeWidth: 2.5, weight: 3 });
    } else if (type === 'symmetrical') {
      // Architectural stepped chevrons & mirrored heritage medallions
      const cx = unitSize / 2;
      const cy = unitSize / 2;
      const span = (unitSize - pad * 2) * 0.46 * sizeScale;
      const layers = Math.max(3, Math.min(7, compFactor + Math.round(density * 0.4)));

      for (let i = layers; i >= 1; i--) {
        const f = i / layers;
        const w = span * f;
        const col = colors[i % colors.length];
        const pts = [
          [cx, cy - w],
          [cx + w * 0.55, cy - w * 0.55],
          [cx + w, cy - w * 0.55],
          [cx + w, cy + w * 0.55],
          [cx + w * 0.55, cy + w * 0.55],
          [cx, cy + w],
          [cx - w * 0.55, cy + w * 0.55],
          [cx - w, cy + w * 0.55],
          [cx - w, cy - w * 0.55],
          [cx - w * 0.55, cy - w * 0.55],
        ];
        primitives.push({ kind: 'polygon', points: pts, fill: i % 2 === 0 ? col : 'none', stroke: colors[0], strokeWidth: 3, weight: 3 });
      }

      // Corner mirrored chevron wings
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      for (const [sx, sy] of corners) {
        const bx = cx + sx * (unitSize * 0.36);
        const by = cy + sy * (unitSize * 0.36);
        const sz = unitSize * 0.1 * sizeScale;
        primitives.push({
          kind: 'polygon',
          points: [[bx, by], [bx - sx * sz, by], [bx, by - sy * sz]],
          fill: colors[2 % colors.length], stroke: colors[0], strokeWidth: 2, weight: 3,
        });
        if (compFactor >= 2) {
          primitives.push({ kind: 'circle', cx: bx - sx * sz * 0.45, cy: by - sy * sz * 0.45, r: sz * 0.18, fill: colors[1], stroke: 'none', weight: 2 });
        }
      }
      primitives.push({ kind: 'circle', cx, cy, r: span * 0.16, fill: colors[1], stroke: colors[0], strokeWidth: 2.5, weight: 3 });
    } else if (type === 'abstract') {
      // Contemporary African modernist arcs, counter-balanced quarter discs & linear bars
      const n = Math.max(2, Math.min(5, Math.round(density * 0.55)));
      const usable = unitSize - pad * 2;
      const cell = usable / n;

      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const x = pad + c * cell;
          const y = pad + r * cell;
          const colA = pick();
          const colB = colors[(r + c + 1) % colors.length];
          const shape = Math.floor(rand() * 4);

          if (shape === 0) {
            // Quarter-circle sweeping arc
            const rr = cell * sizeScale;
            const d = `M ${x} ${y + cell} L ${x} ${y + cell - rr} A ${rr} ${rr} 0 0 1 ${x + rr} ${y + cell} Z`;
            primitives.push({ kind: 'path', d, fill: colA, stroke: colors[0], strokeWidth: 1.8, weight: 3 });
            if (compFactor >= 2) {
              const r2 = rr * 0.52;
              const d2 = `M ${x} ${y + cell} L ${x} ${y + cell - r2} A ${r2} ${r2} 0 0 1 ${x + r2} ${y + cell} Z`;
              primitives.push({ kind: 'path', d: d2, fill: colB, stroke: 'none', weight: 2 });
            }
          } else if (shape === 1) {
            // Half-disc + rhythmic parallel lines
            const rad = (cell * 0.46) * sizeScale;
            const d = `M ${x + cell / 2 - rad} ${y + cell - 4} A ${rad} ${rad} 0 0 1 ${x + cell / 2 + rad} ${y + cell - 4} Z`;
            primitives.push({ kind: 'path', d, fill: colA, stroke: colors[0], strokeWidth: 1.8, weight: 3 });
            const lines = 2 + compFactor;
            for (let k = 0; k < lines; k++) {
              const ly = y + 8 + k * (cell * 0.09);
              primitives.push({ kind: 'line', x1: x + 8, y1: ly, x2: x + cell - 8, y2: ly, stroke: colB, strokeWidth: 2, weight: 2 });
            }
          } else if (shape === 2) {
            // Split diagonal triangle + floating circle
            primitives.push({
              kind: 'polygon',
              points: [[x + 4, y + 4], [x + cell - 4, y + 4], [x + 4, y + cell - 4]],
              fill: colA, stroke: 'none', weight: 3,
            });
            primitives.push({
              kind: 'circle', cx: x + cell * 0.68, cy: y + cell * 0.68, r: cell * 0.2 * sizeScale,
              fill: colB, stroke: colors[0], strokeWidth: 1.8, weight: 3,
            });
          } else {
            // Architectural vertical bars + dots
            const bw = (cell - 16) * 0.36;
            primitives.push({ kind: 'rect', x: x + 8, y: y + 8, w: bw, h: cell - 16, fill: colA, stroke: 'none', weight: 3 });
            primitives.push({ kind: 'rect', x: x + cell - 8 - bw, y: y + 8, w: bw, h: cell - 16, fill: colB, stroke: 'none', weight: 3 });
            for (let d = 0; d < compFactor + 2; d++) {
              primitives.push({
                kind: 'circle', cx: x + cell / 2, cy: y + 14 + d * ((cell - 28) / (compFactor + 1)),
                r: Math.max(2.5, cell * 0.045), fill: colors[0], stroke: 'none', weight: 1,
              });
            }
          }
        }
      }
    } else if (type === 'organic_inspired') {
      // Pottery / calabash curved flowing waves, stippled clay ridges & herringbone incisions
      const bands = Math.max(3, Math.min(8, Math.round(density * 0.75) + 1));
      const usableH = unitSize - pad * 2;
      const bandH = usableH / bands;

      for (let b = 0; b < bands; b++) {
        const yMid = pad + (b + 0.5) * bandH;
        const amp = (bandH * 0.34) * sizeScale;
        const cycles = 1 + compFactor;
        const col = colors[b % colors.length];
        const acc = colors[(b + 1) % colors.length];

        let d = `M ${pad} ${yMid} `;
        const segW = (unitSize - pad * 2) / (cycles * 2);
        for (let i = 0; i < cycles * 2; i++) {
          const xCtrl = pad + i * segW + segW / 2;
          const xEnd = pad + (i + 1) * segW;
          const yCtrl = yMid + (i % 2 === 0 ? -amp : amp);
          d += `Q ${xCtrl.toFixed(1)} ${yCtrl.toFixed(1)} ${xEnd.toFixed(1)} ${yMid.toFixed(1)} `;
        }
        primitives.push({ kind: 'path', d, fill: 'none', stroke: col, strokeWidth: Math.max(2.5, bandH * 0.075), weight: 3 });

        if (b % 2 === 0) {
          // Stippled ceramic dots along crests
          const dots = cycles * 6;
          for (let i = 0; i <= dots; i++) {
            const dx = pad + (i / dots) * (unitSize - pad * 2);
            const dy = yMid + Math.sin((i / dots) * Math.PI * 2 * cycles) * (amp * 0.45);
            primitives.push({ kind: 'circle', cx: dx, cy: dy, r: Math.max(2, bandH * 0.045), fill: acc, stroke: 'none', weight: 1 });
          }
        } else if (compFactor >= 2) {
          // Incised herringbone ticks
          const ticks = Math.max(8, density * 3);
          for (let t = 0; t < ticks; t++) {
            const tx = pad + (t / ticks) * (unitSize - pad * 2);
            primitives.push({ kind: 'line', x1: tx, y1: yMid - bandH * 0.22, x2: tx + 7, y2: yMid, stroke: acc, strokeWidth: 1.8, weight: 2 });
            primitives.push({ kind: 'line', x1: tx + 7, y1: yMid, x2: tx, y2: yMid + bandH * 0.22, stroke: acc, strokeWidth: 1.8, weight: 2 });
          }
        }
      }
    } else if (type === 'contemporary_textile') {
      // Layered resist-print contemporary textile: subtle micro-lattice + bold hero medallions + accents
      const bgStep = Math.max(14, Math.round(44 - density * 3));
      if (compFactor >= 2) {
        for (let x = pad; x <= unitSize - pad; x += bgStep) {
          primitives.push({ kind: 'line', x1: x, y1: pad, x2: x, y2: unitSize - pad, stroke: colors[3 % colors.length], strokeWidth: 1, opacity: 0.35, weight: 1 });
        }
        for (let y = pad; y <= unitSize - pad; y += bgStep) {
          primitives.push({ kind: 'line', x1: pad, y1: y, x2: unitSize - pad, y2: y, stroke: colors[3 % colors.length], strokeWidth: 1, opacity: 0.35, weight: 1 });
        }
      }

      const nodes = Math.max(2, Math.min(4, Math.round(density * 0.45)));
      const cell = (unitSize - pad * 2) / nodes;
      for (let r = 0; r < nodes; r++) {
        for (let c = 0; c < nodes; c++) {
          const cx = pad + (c + 0.5) * cell;
          const cy = pad + (r + 0.5) * cell;
          const rad = (cell * 0.42) * sizeScale;
          const colA = colors[(r + c) % colors.length];
          const colB = colors[(r + c + 1) % colors.length];
          const colC = colors[(r + c + 2) % colors.length];

          // Bold outer halo ring
          primitives.push({ kind: 'circle', cx, cy, r: rad, fill: colA, stroke: colors[0], strokeWidth: 2.5, weight: 3 });
          // Inscribed stepped diamond
          primitives.push({
            kind: 'polygon',
            points: [[cx, cy - rad * 0.78], [cx + rad * 0.78, cy], [cx, cy + rad * 0.78], [cx - rad * 0.78, cy]],
            fill: colB, stroke: pal.bg, strokeWidth: 2, weight: 3,
          });
          // Center eye
          primitives.push({ kind: 'circle', cx, cy, r: rad * 0.28, fill: colC, stroke: colors[0], strokeWidth: 1.8, weight: 2 });

          if (compFactor === 3) {
            for (let k = 0; k < 8; k++) {
              const a = (k / 8) * Math.PI * 2;
              primitives.push({
                kind: 'circle', cx: cx + Math.cos(a) * (rad * 1.12), cy: cy + Math.sin(a) * (rad * 1.12),
                r: 2.8, fill: colors[0], stroke: 'none', weight: 1,
              });
            }
          }
        }
      }
    } else if (type === 'mandala') {
      // Mandala-inspired multi-tiered concentric petals, star polygons & beadwork rings
      const cx = unitSize / 2;
      const cy = unitSize / 2;
      const maxR = (unitSize / 2 - pad - 6) * sizeScale;
      const tiers = Math.max(3, Math.min(7, compFactor + Math.round(density * 0.45)));
      const petals = compFactor === 1 ? 8 : compFactor === 3 ? 16 : 12;

      for (let t = tiers; t >= 1; t--) {
        const rOut = (t / tiers) * maxR;
        const rIn = ((t - 0.65) / tiers) * maxR;
        const col = colors[t % colors.length];
        const acc = colors[(t + 1) % colors.length];

        primitives.push({ kind: 'circle', cx, cy, r: rOut, fill: 'none', stroke: col, strokeWidth: 2, weight: 3 });

        for (let i = 0; i < petals; i++) {
          const a = (i / petals) * Math.PI * 2 + (t % 2 === 0 ? Math.PI / petals : 0);
          const halfSpread = (Math.PI / petals) * 0.72;
          const px = cx + Math.cos(a) * rOut;
          const py = cy + Math.sin(a) * rOut;
          const lx = cx + Math.cos(a - halfSpread) * rIn;
          const ly = cy + Math.sin(a - halfSpread) * rIn;
          const rx = cx + Math.cos(a + halfSpread) * rIn;
          const ry = cy + Math.sin(a + halfSpread) * rIn;
          const bx = cx + Math.cos(a) * (rIn * 0.78);
          const by = cy + Math.sin(a) * (rIn * 0.78);

          primitives.push({
            kind: 'polygon',
            points: [[px, py], [lx, ly], [bx, by], [rx, ry]],
            fill: (i + t) % 2 === 0 ? col : 'none',
            stroke: acc,
            strokeWidth: 1.8,
            weight: t >= tiers - 1 ? 3 : 2,
          });

          if (compFactor >= 2 && t % 2 === 1) {
            primitives.push({
              kind: 'circle', cx: cx + Math.cos(a) * (rOut * 0.88), cy: cy + Math.sin(a) * (rOut * 0.88),
              r: Math.max(2, maxR * 0.022), fill: colors[0], stroke: 'none', weight: 1,
            });
          }
        }
      }
      // Central 8-point star jewel
      primitives.push({ kind: 'circle', cx, cy, r: maxR * 0.16, fill: colors[1], stroke: colors[0], strokeWidth: 2.5, weight: 3 });
      primitives.push({ kind: 'circle', cx, cy, r: maxR * 0.06, fill: pal.bg, stroke: 'none', weight: 2 });
    } else if (type === 'contemporary_decorative') {
      // Contemporary decorative architectural arches, scallops, star rosettes & stepped frames
      const n = Math.max(2, Math.min(5, Math.round(density * 0.5)));
      const usable = unitSize - pad * 2;
      const cell = usable / n;

      primitives.push({ kind: 'rect', x: pad, y: pad, w: usable, h: usable, fill: 'none', stroke: colors[0], strokeWidth: 2.5, weight: 3 });

      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const x = pad + c * cell;
          const y = pad + r * cell;
          const cx = x + cell / 2;
          const cy = y + cell / 2;
          const colA = colors[(r + c) % colors.length];
          const colB = colors[(r + c + 1) % colors.length];
          const rad = (cell * 0.42) * sizeScale;

          // Architectural arch portal
          const archD = `M ${x + cell * 0.12} ${y + cell - 6} L ${x + cell * 0.12} ${cy} A ${rad} ${rad} 0 0 1 ${x + cell * 0.88} ${cy} L ${x + cell * 0.88} ${y + cell - 6} Z`;
          primitives.push({ kind: 'path', d: archD, fill: (r + c) % 2 === 0 ? colA : 'none', stroke: colors[0], strokeWidth: 2.2, weight: 3 });

          // Inner stepped arch or star finial
          const innerR = rad * 0.54;
          primitives.push({
            kind: 'polygon',
            points: [[cx, cy - innerR], [cx + innerR, cy], [cx, cy + innerR], [cx - innerR, cy]],
            fill: colB, stroke: colors[0], strokeWidth: 1.6, weight: 2,
          });
          if (compFactor >= 2) {
            primitives.push({ kind: 'circle', cx, cy: y + cell * 0.18, r: Math.max(2.5, cell * 0.05), fill: colors[1], stroke: 'none', weight: 1 });
          }
        }
      }
    } else {
      // Default: 'geometric' — Interlocking chevrons, diamonds & Bogolan-inspired linear registers
      const bands = Math.max(3, Math.min(8, Math.round(density * 0.8)));
      const usable = unitSize - pad * 2;
      const bh = usable / bands;

      for (let b = 0; b < bands; b++) {
        const y = pad + b * bh;
        const col = colors[b % colors.length];
        const acc = colors[(b + 1) % colors.length];
        const kind = b % 3;

        primitives.push({ kind: 'line', x1: pad, y1: y, x2: unitSize - pad, y2: y, stroke: col, strokeWidth: 2, weight: 3 });

        if (kind === 0) {
          // Crisp chevron zigzag band
          const peaks = Math.max(4, density + compFactor * 2);
          const pts = [];
          for (let i = 0; i <= peaks; i++) {
            const px = pad + (i / peaks) * usable;
            const py = (i % 2 === 0) ? y + bh * 0.2 : y + bh * 0.8;
            pts.push([px, py]);
            if (compFactor >= 2) {
              primitives.push({
                kind: 'circle', cx: px, cy: (i % 2 === 0) ? y + bh * 0.78 : y + bh * 0.22,
                r: Math.max(2, bh * 0.075 * sizeScale), fill: acc, stroke: 'none', weight: 1,
              });
            }
          }
          primitives.push({ kind: 'polyline', points: pts, fill: 'none', stroke: col, strokeWidth: Math.max(2.5, bh * 0.085), weight: 3 });
        } else if (kind === 1) {
          // Row of interlocking diamonds
          const count = Math.max(3, Math.round(density * 0.75));
          const cw = usable / count;
          for (let i = 0; i < count; i++) {
            const cx = pad + (i + 0.5) * cw;
            const cy = y + bh / 2;
            const rx = (cw * 0.44) * sizeScale;
            const ry = (bh * 0.42) * sizeScale;
            primitives.push({
              kind: 'polygon',
              points: [[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]],
              fill: i % 2 === 0 ? acc : 'none', stroke: col, strokeWidth: 2.4, weight: 3,
            });
            primitives.push({ kind: 'circle', cx, cy, r: Math.max(2.5, Math.min(rx, ry) * 0.25), fill: col, stroke: 'none', weight: 2 });
          }
        } else {
          // Rhythmic triangle & bar register
          const count = Math.max(4, density);
          const cw = usable / count;
          for (let i = 0; i < count; i++) {
            const x0 = pad + i * cw;
            const pts = (i % 2 === 0)
              ? [[x0 + 3, y + bh - 5], [x0 + cw / 2, y + 5], [x0 + cw - 3, y + bh - 5]]
              : [[x0 + 3, y + 5], [x0 + cw - 3, y + 5], [x0 + cw / 2, y + bh - 5]];
            primitives.push({ kind: 'polygon', points: pts, fill: i % 2 === 0 ? col : acc, stroke: colors[0], strokeWidth: 1.4, weight: 3 });
          }
        }
      }
      primitives.push({ kind: 'line', x1: pad, y1: unitSize - pad, x2: unitSize - pad, y2: unitSize - pad, stroke: colors[0], strokeWidth: 2.2, weight: 3 });
    }

    // Shape Family Replacement override (diamonds | circles | triangles | arches | hexagons)
    const family = config.shapeFamily || 'auto';
    if (family !== 'auto') {
      return primitives.map((p) => {
        if (p.kind === 'line' || p.kind === 'polyline') return p;
        let cx = unitSize / 2;
        let cy = unitSize / 2;
        let rad = 18;
        if (p.kind === 'circle') {
          cx = p.cx; cy = p.cy; rad = p.r;
        } else if (p.kind === 'rect') {
          if (p.w > unitSize * 0.85 && p.h > unitSize * 0.85) return p; // preserve outer border frames
          cx = p.x + p.w / 2; cy = p.y + p.h / 2; rad = Math.min(p.w, p.h) * 0.48;
        } else if (p.kind === 'polygon' && p.points && p.points.length) {
          let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
          for (const [px, py] of p.points) {
            minX = Math.min(minX, px); maxX = Math.max(maxX, px);
            minY = Math.min(minY, py); maxY = Math.max(maxY, py);
          }
          cx = (minX + maxX) / 2; cy = (minY + maxY) / 2;
          rad = Math.max(3, Math.min(maxX - minX, maxY - minY) * 0.48);
        } else {
          return p;
        }

        const base = { fill: p.fill, stroke: p.stroke, strokeWidth: p.strokeWidth, dash: p.dash, opacity: p.opacity, weight: p.weight };
        if (family === 'circles') {
          return Object.assign({ kind: 'circle', cx, cy, r: rad }, base);
        }
        if (family === 'diamonds') {
          return Object.assign({ kind: 'polygon', points: [[cx, cy - rad], [cx + rad, cy], [cx, cy + rad], [cx - rad, cy]] }, base);
        }
        if (family === 'triangles') {
          return Object.assign({ kind: 'polygon', points: [[cx, cy - rad], [cx + rad * 0.92, cy + rad * 0.8], [cx - rad * 0.92, cy + rad * 0.8]] }, base);
        }
        if (family === 'hexagons') {
          const pts = [];
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
            pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
          }
          return Object.assign({ kind: 'polygon', points: pts }, base);
        }
        if (family === 'arches') {
          const d = `M ${(cx - rad).toFixed(1)} ${(cy + rad * 0.7).toFixed(1)} L ${(cx - rad).toFixed(1)} ${cy.toFixed(1)} A ${rad.toFixed(1)} ${rad.toFixed(1)} 0 0 1 ${(cx + rad).toFixed(1)} ${cy.toFixed(1)} L ${(cx + rad).toFixed(1)} ${(cy + rad * 0.7).toFixed(1)} Z`;
          return Object.assign({ kind: 'path', d }, base);
        }
        return p;
      });
    }

    return primitives;
  }

  /**
   * Build complete scene graph (tiles + symmetry transforms) at target width x height.
   */
  function buildScene(rawConfig, canvasWidth = 600, canvasHeight = null) {
    const config = Object.assign({}, DEFAULT_CONFIG, rawConfig || {});
    const pal = resolvePalette(config);
    const w = Math.max(200, Math.round(Number(canvasWidth) || 600));
    const h = Math.max(200, Math.round(Number(canvasHeight || canvasWidth) || w));
    const baseMin = Math.min(w, h);
    const rand = createRng(`${config.seed}|${config.patternType}|${config.complexity}|${config.density}|${config.shapeFamily || 'auto'}`);
    const rep = Math.max(1, Math.min(5, Math.round(Number(config.repetition) || 1)));
    const tileSize = baseMin / rep;
    const cols = Math.ceil(w / tileSize);
    const rows = Math.ceil(h / tileSize);
    const sym = config.symmetry || 'none';

    const unitSize = (sym === 'four_way' || sym === 'horizontal' || sym === 'vertical')
      ? tileSize / 2
      : tileSize;

    const unitPrimitives = generateUnitPrimitives(config, unitSize, rand, pal);

    return {
      config,
      palette: pal,
      canvasSize: baseMin,
      canvasWidth: w,
      canvasHeight: h,
      repetition: rep,
      cols,
      rows,
      tileSize,
      unitSize,
      symmetry: sym,
      rotation: Number(config.rotation) || 0,
      transparentBg: Boolean(config.transparentBg),
      unitPrimitives,
    };
  }

  function drawPrimitiveCanvas(ctx, p) {
    ctx.save();
    if (p.opacity !== undefined && p.opacity < 1) ctx.globalAlpha = p.opacity;
    if (p.dash) {
      ctx.setLineDash(p.dash.split(' ').map(Number));
    }

    ctx.beginPath();
    if (p.kind === 'rect') {
      ctx.rect(p.x, p.y, p.w, p.h);
    } else if (p.kind === 'circle') {
      ctx.arc(p.cx, p.cy, Math.max(0.5, p.r), 0, Math.PI * 2);
    } else if (p.kind === 'line') {
      ctx.moveTo(p.x1, p.y1);
      ctx.lineTo(p.x2, p.y2);
    } else if (p.kind === 'polygon' || p.kind === 'polyline') {
      if (p.points && p.points.length > 0) {
        ctx.moveTo(p.points[0][0], p.points[0][1]);
        for (let i = 1; i < p.points.length; i++) {
          ctx.lineTo(p.points[i][0], p.points[i][1]);
        }
        if (p.kind === 'polygon') ctx.closePath();
      }
    } else if (p.kind === 'path') {
      const path2d = new Path2D(p.d);
      if (p.fill && p.fill !== 'none') {
        ctx.fillStyle = p.fill;
        ctx.fill(path2d);
      }
      if (p.stroke && p.stroke !== 'none') {
        ctx.strokeStyle = p.stroke;
        ctx.lineWidth = p.strokeWidth || 1.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke(path2d);
      }
      ctx.restore();
      return;
    }

    if (p.fill && p.fill !== 'none') {
      ctx.fillStyle = p.fill;
      ctx.fill();
    }
    if (p.stroke && p.stroke !== 'none') {
      ctx.strokeStyle = p.stroke;
      ctx.lineWidth = p.strokeWidth || 1.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderTileCanvas(ctx, scene) {
    const { tileSize, unitSize, symmetry, unitPrimitives } = scene;
    const drawUnit = () => {
      for (const p of unitPrimitives) drawPrimitiveCanvas(ctx, p);
    };

    if (symmetry === 'four_way') {
      // Top-left
      drawUnit();
      // Top-right (flip X)
      ctx.save(); ctx.translate(tileSize, 0); ctx.scale(-1, 1); drawUnit(); ctx.restore();
      // Bottom-left (flip Y)
      ctx.save(); ctx.translate(0, tileSize); ctx.scale(1, -1); drawUnit(); ctx.restore();
      // Bottom-right (flip X & Y)
      ctx.save(); ctx.translate(tileSize, tileSize); ctx.scale(-1, -1); drawUnit(); ctx.restore();
    } else if (symmetry === 'horizontal') {
      // Left-to-right mirror stretched vertically to full tile
      ctx.save(); ctx.scale(1, tileSize / unitSize); drawUnit(); ctx.restore();
      ctx.save(); ctx.translate(tileSize, 0); ctx.scale(-1, tileSize / unitSize); drawUnit(); ctx.restore();
    } else if (symmetry === 'vertical') {
      // Top-to-bottom mirror stretched horizontally to full tile
      ctx.save(); ctx.scale(tileSize / unitSize, 1); drawUnit(); ctx.restore();
      ctx.save(); ctx.translate(0, tileSize); ctx.scale(tileSize / unitSize, -1); drawUnit(); ctx.restore();
    } else if (symmetry === 'radial') {
      const cx = tileSize / 2;
      const cy = tileSize / 2;
      const slices = 4;
      for (let i = 0; i < slices; i++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((i * Math.PI * 2) / slices);
        ctx.scale(0.5, 0.5);
        drawUnit();
        ctx.restore();
      }
    } else {
      drawUnit();
    }
  }

  /**
   * Render deterministic pattern onto an HTMLCanvasElement (supports rectangular & transparent canvases).
   */
  function renderToCanvas(canvas, rawConfig, width = 600, height = null) {
    if (!canvas) return null;
    const w = Math.max(200, Math.round(Number(width) || 600));
    const h = Math.max(200, Math.round(Number(height || width) || w));
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const scene = buildScene(rawConfig, w, h);

    ctx.save();
    ctx.clearRect(0, 0, w, h);
    if (!scene.transparentBg) {
      ctx.fillStyle = scene.palette.bg;
      ctx.fillRect(0, 0, w, h);
    }

    if (scene.rotation % 360 !== 0) {
      ctx.translate(w / 2, h / 2);
      ctx.rotate((scene.rotation * Math.PI) / 180);
      ctx.translate(-w / 2, -h / 2);
    }

    for (let r = 0; r < scene.rows; r++) {
      for (let c = 0; c < scene.cols; c++) {
        ctx.save();
        ctx.translate(c * scene.tileSize, r * scene.tileSize);
        ctx.beginPath();
        ctx.rect(0, 0, scene.tileSize, scene.tileSize);
        ctx.clip();
        renderTileCanvas(ctx, scene);
        ctx.restore();
      }
    }

    ctx.restore();
    if (!scene.transparentBg) {
      ctx.save();
      ctx.strokeStyle = scene.palette.colors[0];
      const pad = Math.min(w, h) * 0.015;
      ctx.lineWidth = Math.max(2, Math.min(w, h) * 0.005);
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.restore();
    }

    return scene;
  }

  function primitiveToSvg(p) {
    const attrs = [];
    attrs.push(`fill="${p.fill || 'none'}"`);
    if (p.stroke && p.stroke !== 'none') {
      attrs.push(`stroke="${p.stroke}"`);
      attrs.push(`stroke-width="${(p.strokeWidth || 1.5).toFixed(2)}"`);
      attrs.push('stroke-linecap="round" stroke-linejoin="round"');
    }
    if (p.dash) attrs.push(`stroke-dasharray="${p.dash}"`);
    if (p.opacity !== undefined && p.opacity < 1) attrs.push(`opacity="${p.opacity.toFixed(2)}"`);
    const aStr = attrs.join(' ');

    if (p.kind === 'rect') {
      return `<rect x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}" width="${p.w.toFixed(1)}" height="${p.h.toFixed(1)}" ${aStr}/>`;
    }
    if (p.kind === 'circle') {
      return `<circle cx="${p.cx.toFixed(1)}" cy="${p.cy.toFixed(1)}" r="${Math.max(0.5, p.r).toFixed(1)}" ${aStr}/>`;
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
  }

  let svgIdSeq = 0;

  /**
   * Export exact deterministic vector SVG string matching the Canvas output (supports custom dimensions & transparent bg).
   */
  function renderToSvgString(rawConfig, width = 800, height = null) {
    const uid = ++svgIdSeq;
    const unitId = `mb-unit-${uid}`;
    const clipId = `mb-clip-${uid}`;
    const w = Math.max(200, Math.round(Number(width) || 800));
    const h = Math.max(200, Math.round(Number(height || width) || w));
    const scene = buildScene(rawConfig, w, h);
    const unitSvg = scene.unitPrimitives.map(primitiveToSvg).join('\n      ');
    const ts = scene.tileSize;
    const us = scene.unitSize;
    const sym = scene.symmetry;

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
    for (let r = 0; r < scene.rows; r++) {
      for (let c = 0; c < scene.cols; c++) {
        tiles.push(`<g transform="translate(${(c * ts).toFixed(2)},${(r * ts).toFixed(2)})" clip-path="url(#${clipId})">${tileContent}</g>`);
      }
    }

    const rotTransform = scene.rotation % 360 !== 0
      ? ` transform="rotate(${scene.rotation} ${w / 2} ${h / 2})"`
      : '';
    const safeSeed = String(scene.config.seed).replace(/[<>&"]/g, '');
    const bgRect = scene.transparentBg ? '' : `<rect width="${w}" height="${h}" fill="${scene.palette.bg}"/>`;
    const pad = Math.min(w, h) * 0.015;
    const frameRect = scene.transparentBg ? '' : `<rect x="${pad.toFixed(1)}" y="${pad.toFixed(1)}" width="${(w - pad * 2).toFixed(1)}" height="${(h - pad * 2).toFixed(1)}" fill="none" stroke="${scene.palette.colors[0]}" stroke-width="${Math.max(2, Math.min(w, h) * 0.005).toFixed(1)}"/>`;

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="MotifBridge AI Generated Pattern (${safeSeed})">
  <title>MotifBridge AI Pattern — ${safeSeed}</title>
  <desc>Generated deterministically by MotifBridge AI (DevFuel Technologies Ltd.) | Type: ${scene.config.patternType}, Symmetry: ${sym}, Seed: ${safeSeed}, Dimensions: ${w}x${h}</desc>
  <defs>
    <clipPath id="${clipId}"><rect x="0" y="0" width="${ts.toFixed(2)}" height="${ts.toFixed(2)}"/></clipPath>
    <g id="${unitId}">
      ${unitSvg}
    </g>
  </defs>
  ${bgRect}
  <g${rotTransform}>
    ${tiles.join('\n    ')}
  </g>
  ${frameRect}
</svg>`;
  }

  /**
   * Deterministic structural accessibility narration for any generated pattern.
   */
  function describePatternStructurally(rawConfig) {
    const config = Object.assign({}, DEFAULT_CONFIG, rawConfig || {});
    const pal = resolvePalette(config);
    const typeLabels = {
      geometric: 'angular geometric bands of chevrons, triangles, and diamonds',
      symmetrical: 'stepped architectural medallions with mirrored corner chevrons',
      repeating: 'narrow vertical woven strips alternating pinstripe bands and stepped blocks',
      abstract: 'contemporary sweeping quarter-circle arcs, half-discs, and balanced rhythm bars',
      radial: 'concentric circular rings of bead-like dots radiating into a starburst',
      grid_based: 'compartmentalized square grid tiles filled with spirals, comb hatchings, and lozenges',
      organic_inspired: 'flowing undulating ceramic-style bands paired with incised herringbone ridges and stippled dots',
      contemporary_textile: 'layered circular medallions with inscribed diamonds resting over a subtle woven grid',
      mandala: 'concentric multi-tiered petal and star mandala rings radiating outward from a luminous jewel center',
      contemporary_decorative: 'stepped architectural arches, ornamental finials, and diamond medallions set in balanced frames',
    };
    const symLabels = {
      none: 'free asymmetrical flow',
      horizontal: 'horizontal left-to-right mirror symmetry',
      vertical: 'vertical top-to-bottom reflection',
      radial: 'four-quadrant rotational radial symmetry',
      four_way: 'four-way mirror symmetry radiating cleanly across all quadrants',
    };

    const typeDesc = typeLabels[config.patternType] || typeLabels.geometric;
    const symDesc = symLabels[config.symmetry] || symLabels.four_way;
    const tileDesc = Number(config.repetition) > 1
      ? `The design repeats across a ${config.repetition} by ${config.repetition} tiled grid`
      : 'The composition fills the square frame as a single unified centerpiece';

    return {
      short_alt: `Original MotifBridge generative ${config.patternType.replace('_', ' ')} pattern in ${pal.label} using ${config.symmetry.replace('_', ' ')} symmetry.`,
      full_narration: `This original algorithmic pattern presents ${typeDesc}, rendered in the ${pal.label} palette against a ${pal.bg} background. ${tileDesc}, organized with ${symDesc}. Its ${config.complexity} detail level and density setting of ${config.density} out of 10 balance bold structural contours with crisp rhythmic accents, framed by a clean border around the outer edge.`,
      spatial_layout: `${tileDesc} with ${symDesc} and a ${config.rotation}-degree overall rotation.`,
      shapes_and_patterns: `Dominated by ${typeDesc}, scaled to ${config.shapeSize}% motif prominence with ${config.spacing}px breathing space.`,
      color_relationships: `Primary ground is ${pal.bg}, contrasted with accent tones ${pal.colors.slice(0, 3).join(', ')}.`,
      visual_atmosphere: config.complexity === 'simple'
        ? 'Calm, spacious, and immediately readable with strong graphic clarity.'
        : config.complexity === 'complex'
          ? 'Richly textured, intricate, and rhythmic—rewarding close tactile or visual exploration.'
          : 'Balanced, structured, and harmonious—combining clear anchors with graceful geometric detail.',
      tactile_guidance: 'Primary outer borders, major geometric contours, and mirrored axes are strongest candidates for raised-relief embossing; fine micro-dots can be simplified in the Tactile Studio below.',
    };
  }

  return {
    PALETTES,
    DEFAULT_CONFIG,
    CANVAS_PRESETS,
    buildScene,
    renderToCanvas,
    renderToSvgString,
    randomSeedString,
    describePatternStructurally,
    resolvePalette,
  };
})();
