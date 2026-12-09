/**
 * MotifBridge AI — Deterministic Computer-Vision Pattern Intelligence Engine
 *
 * Extracts verifiable technical metrics directly from artwork pixels (never invented by AI):
 * - Color distribution histogram + chromatic warmth
 * - Autocorrelation repetition periodicity & repeating visual unit detection
 * - Symmetry detection (Horizontal, Vertical, 90° Rotational, 4-Way)
 * - Foreground/Background pattern segmentation map
 * - Dominant motif bounding extraction
 * - Deterministic shape orientation classification (Rectilinear vs. Diagonal vs. Curvilinear)
 * - Quadrant spatial balance analysis
 * - Two-pattern structural similarity comparator
 * - Blueprint reconstruction into a reusable MotifPatternEngine JSON configuration
 */

window.MotifIntelligenceEngine = (() => {
  function hexFromRgb(r, g, b) {
    const h = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0').toUpperCase();
    return `#${h(r)}${h(g)}${h(b)}`;
  }

  function analyzeImage(imgElement) {
    const size = 160;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#FAF7F0';
    ctx.fillRect(0, 0, size, size);

    const sw = imgElement.naturalWidth || imgElement.width || size;
    const sh = imgElement.naturalHeight || imgElement.height || size;
    const sc = Math.min(size / sw, size / sh);
    const dw = sw * sc, dh = sh * sc;
    ctx.drawImage(imgElement, (size - dw) / 2, (size - dh) / 2, dw, dh);

    const imgData = ctx.getImageData(0, 0, size, size);
    const d = imgData.data;
    const gray = new Float32Array(size * size);
    const colorBuckets = new Map();
    let warmPx = 0, coolPx = 0, lumSum = 0;

    for (let i = 0; i < size * size; i++) {
      const p = i * 4;
      const r = d[p], g = d[p + 1], b = d[p + 2];
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      gray[i] = lum;
      lumSum += lum;
      if (r > b + 14) warmPx++;
      else if (b > r + 14) coolPx++;

      const qr = Math.round(r / 32) * 32;
      const qg = Math.round(g / 32) * 32;
      const qb = Math.round(b / 32) * 32;
      const key = `${qr},${qg},${qb}`;
      colorBuckets.set(key, (colorBuckets.get(key) || 0) + 1);
    }

    const totalPx = size * size;
    const colorDistribution = [...colorBuckets.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([rgb, cnt]) => {
        const [r, g, b] = rgb.split(',').map(Number);
        return {
          hex: hexFromRgb(r, g, b),
          rgb: [r, g, b],
          percent: Math.max(1, Math.round((cnt / totalPx) * 100)),
        };
      });

    // 1. Symmetry Detection (H-Mirror, V-Mirror, 90° Rotational)
    let hDiff = 0, vDiff = 0, rotDiff = 0;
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        rotDiff += Math.abs(gray[y * size + x] - gray[x * size + (size - 1 - y)]);
      }
    }
    const hSym = Math.max(0, Math.round((1 - hDiff / ((totalPx / 2) * 255)) * 100));
    const vSym = Math.max(0, Math.round((1 - vDiff / ((totalPx / 2) * 255)) * 100));
    const rot90Sym = Math.max(0, Math.round((1 - rotDiff / (totalPx * 255)) * 100));

    // 2. Sobel Edge, Contour Orientation & Shape Identification
    const edgeMap = new Float32Array(totalPx);
    let edgeCount = 0;
    let orthoEdges = 0, diagEdges = 0, curvedEdges = 0;
    const quadEdges = [0, 0, 0, 0, 0]; // TL, TR, BL, BR, Center

    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const tl = gray[(y - 1) * size + (x - 1)], tc = gray[(y - 1) * size + x], tr = gray[(y - 1) * size + (x + 1)];
        const ml = gray[y * size + (x - 1)], mr = gray[y * size + (x + 1)];
        const bl = gray[(y + 1) * size + (x - 1)], bc = gray[(y + 1) * size + x], br = gray[(y + 1) * size + (x + 1)];
        const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
        const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
        const mag = Math.sqrt(gx * gx + gy * gy) * 0.5;
        edgeMap[y * size + x] = mag;

        if (mag > 42) {
          edgeCount++;
          const deg = Math.abs((Math.atan2(gy, gx) * 180) / Math.PI) % 90;
          if (deg < 14 || deg > 76) orthoEdges++;
          else if (deg >= 32 && deg <= 58) diagEdges++;
          else curvedEdges++;

          const qIdx = (y < size / 2 ? 0 : 2) + (x < size / 2 ? 0 : 1);
          quadEdges[qIdx]++;
          if (x > size * 0.28 && x < size * 0.72 && y > size * 0.28 && y < size * 0.72) {
            quadEdges[4]++;
          }
        }
      }
    }

    const edgeDensityPct = Math.min(100, Math.round((edgeCount / totalPx) * 100));
    const totalOriented = Math.max(1, orthoEdges + diagEdges + curvedEdges);
    const shapeProfile = {
      rectilinearPct: Math.round((orthoEdges / totalOriented) * 100),
      angularDiagonalPct: Math.round((diagEdges / totalOriented) * 100),
      curvilinearPct: Math.round((curvedEdges / totalOriented) * 100),
    };

    const detectedShapes = [];
    if (shapeProfile.rectilinearPct >= 42) detectedShapes.push('Orthogonal Grids / Strips / Rectangles');
    if (shapeProfile.angularDiagonalPct >= 24) detectedShapes.push('Chevrons / Diamonds / Triangles');
    if (shapeProfile.curvilinearPct >= 30) detectedShapes.push('Concentric Arcs / Circles / Organic Waves');
    if (!detectedShapes.length) detectedShapes.push('Balanced Mixed Geometric Forms');

    // 3. Repetition Periodicity via 1D Row/Col Autocorrelation
    const colProfile = new Float32Array(size);
    const rowProfile = new Float32Array(size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        colProfile[x] += gray[y * size + x] / size;
        rowProfile[y] += gray[y * size + x] / size;
      }
    }

    const estimatePeriod = (arr) => {
      const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
      const centered = arr.map((v) => v - mean);
      let varSum = 0;
      for (let i = 0; i < centered.length; i++) varSum += centered[i] * centered[i];
      if (varSum < 1e-3) return { periodPx: size, repeats: 1, strength: 0 };

      let bestLag = size, bestCorr = -1;
      for (let lag = 20; lag <= Math.floor(size * 0.55); lag++) {
        let sum = 0;
        const n = size - lag;
        for (let i = 0; i < n; i++) sum += centered[i] * centered[i + lag];
        const corr = sum / (varSum * (n / size));
        if (corr > bestCorr) {
          bestCorr = corr;
          bestLag = lag;
        }
      }
      const repeats = bestCorr > 0.28 ? Math.max(2, Math.min(6, Math.round(size / bestLag))) : 1;
      return {
        periodPx: repeats > 1 ? Math.round(size / repeats) : size,
        repeats,
        strength: Math.max(0, Math.min(100, Math.round(bestCorr * 100))),
      };
    };

    const repeatX = estimatePeriod(colProfile);
    const repeatY = estimatePeriod(rowProfile);

    // 4. Foreground vs Background Segmentation & Dominant Motif Region Scoring (4x4 cell scan)
    const bgRgb = colorDistribution[0]?.rgb || [23, 37, 84];
    const segMask = new Uint8Array(totalPx);
    let fgCount = 0;
    for (let i = 0; i < totalPx; i++) {
      const p = i * 4;
      const dist = Math.abs(d[p] - bgRgb[0]) + Math.abs(d[p + 1] - bgRgb[1]) + Math.abs(d[p + 2] - bgRgb[2]);
      if (dist > 68) {
        segMask[i] = 1;
        fgCount++;
      }
    }
    const foregroundPct = Math.round((fgCount / totalPx) * 100);

    // Rank 4x4 grid regions by edge richness + foreground contrast to isolate top 3 Dominant Motifs
    const cellSz = size / 4;
    const candidateMotifs = [];
    for (let gy = 0; gy < 4; gy++) {
      for (let gx = 0; gx < 4; gx++) {
        let score = 0;
        for (let y = gy * cellSz; y < (gy + 1) * cellSz; y++) {
          for (let x = gx * cellSz; x < (gx + 1) * cellSz; x++) {
            score += edgeMap[Math.floor(y) * size + Math.floor(x)] + segMask[Math.floor(y) * size + Math.floor(x)] * 18;
          }
        }
        candidateMotifs.push({ gx, gy, score: Math.round(score / (cellSz * cellSz)) });
      }
    }
    candidateMotifs.sort((a, b) => b.score - a.score);
    const dominantMotifs = candidateMotifs.slice(0, 3);

    // 5. Spatial Balance Summary
    const maxQ = Math.max(1, ...quadEdges.slice(0, 4));
    const minQ = Math.min(...quadEdges.slice(0, 4));
    const spatialBalancePct = Math.round((minQ / maxQ) * 100);
    const centerFocusRatio = Math.round((quadEdges[4] / Math.max(1, edgeCount)) * 100);

    const result = {
      sourceCanvas: c,
      size,
      imageData: imgData,
      edgeMap,
      segMask,
      colorDistribution,
      warmCoolRatio: warmPx >= coolPx ? 'Warm-Dominant' : 'Cool-Dominant',
      averageLuminance: Math.round(lumSum / totalPx),
      symmetry: {
        horizontal: hSym,
        vertical: vSym,
        rotational90: rot90Sym,
        dominantClass: rot90Sym >= 78 ? 'Radial / 4-Fold Rotational'
          : (hSym >= 78 && vSym >= 78) ? 'Four-Way Reflectional'
            : hSym >= 75 ? 'Bilateral Horizontal'
              : vSym >= 75 ? 'Bilateral Vertical'
                : 'Free / Organic Rhythm',
      },
      repetition: {
        cols: repeatX.repeats,
        rows: repeatY.repeats,
        periodX: repeatX.periodPx,
        periodY: repeatY.periodPx,
        confidencePct: Math.round((repeatX.strength + repeatY.strength) / 2),
      },
      density: {
        edgeDensityPct,
        foregroundPct,
        level: edgeDensityPct > 28 ? 'High' : edgeDensityPct > 14 ? 'Medium' : 'Spacious / Minimal',
      },
      shapeProfile,
      detectedShapes,
      dominantMotifs,
      spatial: {
        quadrantBalancePct: spatialBalancePct,
        centerFocusPct: centerFocusRatio,
        organization: centerFocusRatio > 32
          ? 'Center-Anchored Medallion / Radial Focus'
          : spatialBalancePct > 78
            ? 'Uniform Planar All-Over Lattice'
            : 'Directional / Asymmetrical Register Balance',
      },
    };

    result.reconstructedConfig = reconstructStudioConfig(result);
    return result;
  }

  /**
   * Render Pattern Segmentation Map (Ground vs. Foreground Motif Clusters + Motif Bounding Boxes).
   */
  function renderSegmentationCanvas(targetCanvas, metrics) {
    if (!targetCanvas || !metrics) return;
    const { size, segMask, edgeMap, dominantMotifs } = metrics;
    targetCanvas.width = size;
    targetCanvas.height = size;
    const ctx = targetCanvas.getContext('2d');
    const out = ctx.createImageData(size, size);
    const o = out.data;

    for (let i = 0; i < size * size; i++) {
      const p = i * 4;
      if (edgeMap[i] > 48) {
        o[p] = 201; o[p + 1] = 164; o[p + 2] = 92; o[p + 3] = 255; // Gold contour
      } else if (segMask[i] === 1) {
        o[p] = 182; o[p + 1] = 93; o[p + 2] = 58; o[p + 3] = 255;  // Terracotta motif cluster
      } else {
        o[p] = 23; o[p + 1] = 37; o[p + 2] = 84; o[p + 3] = 255;   // Deep indigo background
      }
    }
    ctx.putImageData(out, 0, 0);

    // Highlight top extracted dominant motif bounding regions
    const cell = size / 4;
    ctx.strokeStyle = '#FAF7F0';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    dominantMotifs.forEach((m, idx) => {
      ctx.strokeRect(m.gx * cell + 2, m.gy * cell + 2, cell - 4, cell - 4);
      ctx.fillStyle = '#172554';
      ctx.fillRect(m.gx * cell + 3, m.gy * cell + 3, 18, 14);
      ctx.fillStyle = '#FAF7F0';
      ctx.font = '700 10px Inter, sans-serif';
      ctx.fillText(`M${idx + 1}`, m.gx * cell + 5, m.gy * cell + 13);
    });
  }

  /**
   * Render extracted Repeating Visual Unit & Dominant Motif crops onto mini canvases.
   */
  function renderExtractedUnit(targetCanvas, imgElement, metrics) {
    if (!targetCanvas || !imgElement || !metrics) return;
    const size = 140;
    targetCanvas.width = size;
    targetCanvas.height = size;
    const ctx = targetCanvas.getContext('2d');
    const sw = imgElement.naturalWidth || imgElement.width || 400;
    const sh = imgElement.naturalHeight || imgElement.height || 400;
    const cw = sw / Math.max(1, metrics.repetition.cols);
    const ch = sh / Math.max(1, metrics.repetition.rows);
    ctx.fillStyle = '#FAF7F0';
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(imgElement, 0, 0, cw, ch, 0, 0, size, size);
  }

  function renderMotifCrop(targetCanvas, imgElement, motif) {
    if (!targetCanvas || !imgElement || !motif) return;
    const size = 96;
    targetCanvas.width = size;
    targetCanvas.height = size;
    const ctx = targetCanvas.getContext('2d');
    const sw = imgElement.naturalWidth || imgElement.width || 400;
    const sh = imgElement.naturalHeight || imgElement.height || 400;
    ctx.drawImage(imgElement, (motif.gx / 4) * sw, (motif.gy / 4) * sh, sw / 4, sh / 4, 0, 0, size, size);
  }

  /**
   * Reconstruct a simplified, reusable MotifPatternEngine JSON blueprint from measured image metrics!
   */
  function reconstructStudioConfig(metrics) {
    const colors = (metrics.colorDistribution || []).map((c) => c.hex);
    while (colors.length < 4) colors.push('#FAF7F0');

    let patternType = 'geometric';
    if (metrics.symmetry.rotational90 >= 80 && metrics.spatial.centerFocusPct >= 28) {
      patternType = 'radial';
    } else if (metrics.shapeProfile.curvilinearPct >= 34 && metrics.spatial.centerFocusPct >= 26) {
      patternType = 'mandala';
    } else if (metrics.shapeProfile.curvilinearPct >= 36) {
      patternType = 'organic_inspired';
    } else if (metrics.shapeProfile.rectilinearPct >= 52 && metrics.repetition.cols >= 3) {
      patternType = 'grid_based';
    } else if (metrics.repetition.cols >= 3 && metrics.repetition.rows <= 2) {
      patternType = 'repeating';
    } else if (metrics.symmetry.horizontal >= 82 && metrics.symmetry.vertical < 75) {
      patternType = 'symmetrical';
    }

    const symmetry = metrics.symmetry.rotational90 >= 82 ? 'radial'
      : (metrics.symmetry.horizontal >= 78 && metrics.symmetry.vertical >= 78) ? 'four_way'
        : metrics.symmetry.horizontal >= 74 ? 'horizontal'
          : metrics.symmetry.vertical >= 74 ? 'vertical'
            : 'none';

    const complexity = metrics.density.edgeDensityPct > 28 ? 'complex'
      : metrics.density.edgeDensityPct > 14 ? 'medium' : 'simple';

    return {
      patternType,
      palette: 'custom',
      customColors: colors.slice(0, 4),
      complexity,
      symmetry,
      density: Math.max(3, Math.min(9, Math.round(metrics.density.edgeDensityPct / 4.5) + 3)),
      shapeSize: 74,
      rotation: 0,
      repetition: Math.max(1, Math.min(4, Math.max(metrics.repetition.cols, metrics.repetition.rows) > 1 ? 2 : 1)),
      spacing: 8,
      seed: `BLUEPRINT-${Math.abs((metrics.averageLuminance * 97 + metrics.density.edgeDensityPct * 31) % 9999)}`,
    };
  }

  /**
   * Compare Two Pattern Structures deterministically (Pattern A vs. Pattern B).
   */
  function compareTwoPatterns(mA, mB) {
    if (!mA || !mB) return null;

    // Color similarity: compare top-3 average RGB distance
    const avgColorDist = () => {
      const cA = mA.colorDistribution.slice(0, 3);
      const cB = mB.colorDistribution.slice(0, 3);
      let sum = 0, cnt = 0;
      for (const a of cA) {
        let best = 442;
        for (const b of cB) {
          const dist = Math.hypot(a.rgb[0] - b.rgb[0], a.rgb[1] - b.rgb[1], a.rgb[2] - b.rgb[2]);
          if (dist < best) best = dist;
        }
        sum += best; cnt++;
      }
      return Math.max(0, Math.round((1 - (sum / Math.max(1, cnt)) / 360) * 100));
    };

    const colorSim = avgColorDist();
    const symSim = Math.max(0, 100 - Math.round((
      Math.abs(mA.symmetry.horizontal - mB.symmetry.horizontal) +
      Math.abs(mA.symmetry.vertical - mB.symmetry.vertical) +
      Math.abs(mA.symmetry.rotational90 - mB.symmetry.rotational90)
    ) / 3));
    const shapeSim = Math.max(0, 100 - Math.round((
      Math.abs(mA.shapeProfile.rectilinearPct - mB.shapeProfile.rectilinearPct) +
      Math.abs(mA.shapeProfile.angularDiagonalPct - mB.shapeProfile.angularDiagonalPct) +
      Math.abs(mA.shapeProfile.curvilinearPct - mB.shapeProfile.curvilinearPct)
    ) / 2));
    const densitySim = Math.max(0, 100 - Math.abs(mA.density.edgeDensityPct - mB.density.edgeDensityPct) * 2);

    const overallSimilarity = Math.round(colorSim * 0.3 + symSim * 0.3 + shapeSim * 0.25 + densitySim * 0.15);

    return {
      overallSimilarity,
      colorSimilarity: colorSim,
      symmetrySimilarity: symSim,
      shapeSimilarity: shapeSim,
      densitySimilarity: densitySim,
      verdict: overallSimilarity >= 78
        ? 'High Structural Affinity — closely aligned rhythm, palette, and symmetry grammar.'
        : overallSimilarity >= 55
          ? 'Moderate Visual Dialogue — shares selected geometric principles while diverging in color or density.'
          : 'Distinct Structural Languages — contrasting symmetry, color warmth, and motif organization.',
    };
  }

  return {
    analyzeImage,
    renderSegmentationCanvas,
    renderExtractedUnit,
    renderMotifCrop,
    reconstructStudioConfig,
    compareTwoPatterns,
  };
})();
