/**
 * MotifBridge AI — Frontend API Client, Toast Feedback & Local Image Metrics
 */

window.MotifAPI = (() => {
  let csrfToken = window.__MB_BOOTSTRAP__?.csrfToken || '';

  function setCsrfToken(token) {
    if (token) csrfToken = token;
  }

  function getCsrfToken() {
    return csrfToken;
  }

  async function request(url, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const headers = Object.assign({}, options.headers || {});
    if (window.MotifI18n && typeof window.MotifI18n.getLang === 'function') {
      headers['X-MB-Lang'] = window.MotifI18n.getLang();
    }

    if (method !== 'GET' && method !== 'HEAD') {
      headers['X-CSRF-Token'] = csrfToken;
    }

    let body = options.body;
    if (body && !(body instanceof FormData) && typeof body === 'object') {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(body);
    }

    const res = await fetch(url, {
      method,
      headers,
      body,
      credentials: 'same-origin',
    });

    let data = null;
    const text = await res.text();
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      throw new Error('Server returned an unexpected response.');
    }

    if (data && data.csrf_token) {
      setCsrfToken(data.csrf_token);
    }

    if (!res.ok || data.ok === false) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.status = res.status;
      err.data = data;
      throw err;
    }

    return data;
  }

  function toast(message, type = 'info') {
    const stack = document.getElementById('toast-stack');
    if (!stack) return;

    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.setAttribute('role', 'status');
    el.innerHTML = `<span>${escapeHtml(message)}</span><button type="button" aria-label="Dismiss" style="background:none;border:none;color:inherit;font-weight:700;padding:0 4px;">&times;</button>`;
    el.querySelector('button').addEventListener('click', () => el.remove());
    stack.appendChild(el);

    setTimeout(() => {
      if (el.parentNode) el.remove();
    }, 4500);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Local deterministic pixel-level metrics for any loaded image (works without AI key).
   * Extracts top quantized dominant hex colors, average luminance, contrast ratio, and symmetry estimate.
   */
  function analyzeImagePixelsLocally(imgElement) {
    const canvas = document.createElement('canvas');
    const size = 96;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(imgElement, 0, 0, size, size);

    const { data } = ctx.getImageData(0, 0, size, size);
    const buckets = new Map();
    let minLum = 255;
    let maxLum = 0;
    let lumSum = 0;
    let count = 0;

    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a < 128) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      minLum = Math.min(minLum, lum);
      maxLum = Math.max(maxLum, lum);
      lumSum += lum;
      count++;

      const qr = Math.round(r / 32) * 32;
      const qg = Math.round(g / 32) * 32;
      const qb = Math.round(b / 32) * 32;
      const key = `${Math.min(255, qr)},${Math.min(255, qg)},${Math.min(255, qb)}`;
      buckets.set(key, (buckets.get(key) || 0) + 1);
    }

    // Horizontal & vertical mirror symmetry estimation via pixel difference
    let hDiff = 0;
    let vDiff = 0;
    let pairs = 0;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size / 2; x++) {
        const i1 = (y * size + x) * 4;
        const i2 = (y * size + (size - 1 - x)) * 4;
        hDiff += (Math.abs(data[i1] - data[i2]) + Math.abs(data[i1 + 1] - data[i2 + 1]) + Math.abs(data[i1 + 2] - data[i2 + 2])) / 3;
        pairs++;
      }
    }
    for (let y = 0; y < size / 2; y++) {
      for (let x = 0; x < size; x++) {
        const i1 = (y * size + x) * 4;
        const i2 = ((size - 1 - y) * size + x) * 4;
        vDiff += (Math.abs(data[i1] - data[i2]) + Math.abs(data[i1 + 1] - data[i2 + 1]) + Math.abs(data[i1 + 2] - data[i2 + 2])) / 3;
      }
    }

    const hSym = Math.max(0, Math.round((1 - hDiff / (pairs * 255)) * 100));
    const vSym = Math.max(0, Math.round((1 - vDiff / (pairs * 255)) * 100));

    const toHex = (n) => n.toString(16).padStart(2, '0').toUpperCase();
    const topColors = [...buckets.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([rgb, cnt]) => {
        const [r, g, b] = rgb.split(',').map(Number);
        return {
          hex: `#${toHex(r)}${toHex(g)}${toHex(b)}`,
          percent: Math.round((cnt / Math.max(1, count)) * 100),
        };
      });

    const avgLum = Math.round(lumSum / Math.max(1, count));
    const contrastSpread = Math.round(((maxLum - minLum) / 255) * 100);

    return {
      width: imgElement.naturalWidth || imgElement.width || 0,
      height: imgElement.naturalHeight || imgElement.height || 0,
      dominantColors: topColors,
      averageLuminance: avgLum,
      contrastSpread,
      horizontalSymmetryPct: hSym,
      verticalSymmetryPct: vSym,
    };
  }

  /**
   * Rasterize an SVG URL or Image element into a clean PNG data URL (e.g., for sending to Gemini).
   */
  function rasterizeImageToPng(src, maxDim = 768) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || maxDim, img.naturalHeight || maxDim));
        const w = Math.max(64, Math.round((img.naturalWidth || maxDim) * scale));
        const h = Math.max(64, Math.round((img.naturalHeight || maxDim) * scale));
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#FAF7F0';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(c.toDataURL('image/png'));
      };
      img.onerror = () => reject(new Error('Could not load artwork image for rasterization.'));
      img.src = src;
    });
  }

  return {
    request,
    toast,
    escapeHtml,
    setCsrfToken,
    getCsrfToken,
    analyzeImagePixelsLocally,
    rasterizeImageToPng,
  };
})();
