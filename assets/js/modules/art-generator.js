/**
 * Deterministic procedural Canvas artwork generator for Yuan Visuals.
 * Generates a realistic dusk landscape "Original Photo" and five distinct
 * artistic transformations (Oil Painting, Watercolor, Ink Sketch, Cel Shaded, Pop Halftone).
 *
 * Results are cached as Blob object URLs and generated lazily so page load stays instant.
 */

const WIDTH = 1200;
const HEIGHT = 750;

let sourceCanvas = null;
let sourceDataSmall = null;
const SMALL_W = 300;
const SMALL_H = 188;

const urlCache = new Map();
const pendingCache = new Map();

function createRng(seed) {
  let state = seed >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createNoise1D(seed) {
  const rng = createRng(seed);
  const table = new Float32Array(256);
  for (let i = 0; i < 256; i++) table[i] = rng();
  return (x) => {
    const xi = Math.floor(x) & 255;
    const xf = x - Math.floor(x);
    const u = xf * xf * (3 - 2 * xf);
    const a = table[xi];
    const b = table[(xi + 1) & 255];
    return a + (b - a) * u;
  };
}

function fbm1D(noiseFn, x, octaves = 4) {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * noiseFn(x * freq);
    freq *= 2.04;
    amp *= 0.5;
  }
  return value;
}

function makeCanvas(w = WIDTH, h = HEIGHT) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

function canvasToObjectUrl(canvas, mime = "image/jpeg", quality = 0.9) {
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(URL.createObjectURL(blob));
        } else {
          resolve(canvas.toDataURL(mime, quality));
        }
      },
      mime,
      quality
    );
  });
}

function drawPineTree(ctx, x, baseY, height, spread, rng) {
  ctx.beginPath();
  ctx.moveTo(x, baseY - height);
  const tiers = 7;
  for (let i = 1; i <= tiers; i++) {
    const t = i / tiers;
    const y = baseY - height * (1 - t);
    const w = spread * (0.28 + t * 0.78) * (0.85 + rng() * 0.3);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w * 0.42, y - height * 0.035);
  }
  ctx.lineTo(x + spread * 0.12, baseY + 6);
  ctx.lineTo(x - spread * 0.12, baseY + 6);
  for (let i = tiers; i >= 1; i--) {
    const t = i / tiers;
    const y = baseY - height * (1 - t);
    const w = spread * (0.28 + t * 0.78) * (0.85 + rng() * 0.3);
    ctx.lineTo(x - w * 0.42, y - height * 0.035);
    ctx.lineTo(x - w, y);
  }
  ctx.closePath();
  ctx.fill();
}

function buildSourceCanvas() {
  if (sourceCanvas) return sourceCanvas;

  const canvas = makeCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const rng = createRng(202604);
  const horizonY = Math.round(HEIGHT * 0.57);

  // 1. Dusk sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
  skyGrad.addColorStop(0.0, "#101723");
  skyGrad.addColorStop(0.32, "#243146");
  skyGrad.addColorStop(0.62, "#5c5360");
  skyGrad.addColorStop(0.84, "#b87453");
  skyGrad.addColorStop(1.0, "#e7a96f");
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, WIDTH, horizonY + 2);

  // 2. Low sun atmospheric halo & disc
  const sunX = WIDTH * 0.63;
  const sunY = horizonY - 54;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 340);
  halo.addColorStop(0.0, "rgba(255, 236, 198, 0.96)");
  halo.addColorStop(0.16, "rgba(255, 196, 132, 0.56)");
  halo.addColorStop(0.45, "rgba(232, 132, 86, 0.2)");
  halo.addColorStop(1.0, "rgba(232, 132, 86, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, WIDTH, horizonY);

  ctx.fillStyle = "rgba(255, 244, 218, 0.92)";
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fill();

  // 3. Atmospheric dusk stratus wisps (feathered radial clouds, zero hard ovals)
  ctx.save();
  ctx.filter = "blur(18px)";
  for (let i = 0; i < 24; i++) {
    const cx = rng() * WIDTH;
    const cy = 50 + rng() * (horizonY - 120);
    const rw = 160 + rng() * 290;
    const rh = 10 + rng() * 24;
    const warmth = cy / horizonY;
    const rCol = Math.round(135 + warmth * 112);
    const gCol = Math.round(98 + warmth * 82);
    const bCol = Math.round(112 + warmth * 38);
    ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${(0.08 + warmth * 0.11).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rw, rh, (rng() - 0.5) * 0.08, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 4. Layered mountain ridges
  const ridges = [
    { seed: 11, base: horizonY - 14, amp: 165, freq: 0.0032, top: "#374056", bot: "#6d6067" },
    { seed: 29, base: horizonY + 2, amp: 128, freq: 0.0044, top: "#222b3a", bot: "#464552" },
    { seed: 53, base: horizonY + 12, amp: 88, freq: 0.0056, top: "#151c24", bot: "#242a32" },
  ];

  const ridgeProfiles = ridges.map((r) => {
    const nFn = createNoise1D(r.seed);
    const pts = new Float32Array(WIDTH + 1);
    for (let x = 0; x <= WIDTH; x++) {
      // Sculpt a natural valley dip near the sun
      const valley = 1 - 0.58 * Math.exp(-Math.pow((x - sunX) / 260, 2));
      const peak = fbm1D(nFn, x * r.freq + 10, 4);
      pts[x] = r.base - peak * r.amp * valley;
    }
    return { ...r, pts };
  });

  ridgeProfiles.forEach((r, idx) => {
    const grad = ctx.createLinearGradient(0, r.base - r.amp, 0, horizonY + 16);
    grad.addColorStop(0, r.top);
    grad.addColorStop(1, r.bot);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 16);
    for (let x = 0; x <= WIDTH; x += 2) {
      ctx.lineTo(x, r.pts[x]);
    }
    ctx.lineTo(WIDTH, horizonY + 16);
    ctx.closePath();
    ctx.fill();

    // Subtle warm sunlit rim on far and mid ridges near the sun
    if (idx < 2) {
      ctx.strokeStyle = idx === 0 ? "rgba(248, 186, 128, 0.25)" : "rgba(235, 160, 108, 0.16)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= WIDTH; x += 3) {
        if (x === 0) ctx.moveTo(x, r.pts[x]);
        else ctx.lineTo(x, r.pts[x]);
      }
      ctx.stroke();
    }
  });

  // 5. Alpine lake reflection
  const lakeGrad = ctx.createLinearGradient(0, horizonY, 0, HEIGHT);
  lakeGrad.addColorStop(0.0, "#b97f5c");
  lakeGrad.addColorStop(0.22, "#4f4a56");
  lakeGrad.addColorStop(0.58, "#1f2734");
  lakeGrad.addColorStop(1.0, "#0c1017");
  ctx.fillStyle = lakeGrad;
  ctx.fillRect(0, horizonY, WIDTH, HEIGHT - horizonY);

  // Inverted reflection of the nearest ridge
  const nearRidge = ridgeProfiles[2];
  ctx.save();
  ctx.globalAlpha = 0.42;
  ctx.fillStyle = "#12171f";
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  for (let x = 0; x <= WIDTH; x += 4) {
    const dy = (horizonY + 12 - nearRidge.pts[x]) * 0.9;
    ctx.lineTo(x, horizonY + dy);
  }
  ctx.lineTo(WIDTH, horizonY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Sun reflection shimmer ripples across the water
  for (let y = horizonY + 4; y < HEIGHT - 8; y += 3) {
    const depth = (y - horizonY) / (HEIGHT - horizonY);
    const span = 38 + depth * 175;
    const jitter = (rng() - 0.5) * 32 * depth;
    const alpha = (1 - depth * 0.72) * (0.28 + rng() * 0.34);
    ctx.fillStyle = `rgba(255, 206, 146, ${alpha.toFixed(3)})`;
    ctx.fillRect(sunX - span * 0.5 + jitter, y, span * (0.55 + rng() * 0.45), 1.4 + depth * 1.4);

    // Subtle dark water ripple lines
    if (y % 6 === 0) {
      ctx.fillStyle = "rgba(10, 14, 20, 0.22)";
      ctx.fillRect(0, y + 1, WIDTH, 1);
    }
  }

  // 6. Foreground rocky shore on left + pine silhouettes + lone observer
  ctx.fillStyle = "#0e1217";
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 48);
  ctx.quadraticCurveTo(WIDTH * 0.16, horizonY + 38, WIDTH * 0.31, horizonY + 88);
  ctx.quadraticCurveTo(WIDTH * 0.43, horizonY + 122, WIDTH * 0.49, HEIGHT);
  ctx.lineTo(0, HEIGHT);
  ctx.closePath();
  ctx.fill();

  // Right shoreline dark edge
  ctx.beginPath();
  ctx.moveTo(WIDTH, horizonY + 95);
  ctx.quadraticCurveTo(WIDTH * 0.87, horizonY + 128, WIDTH * 0.76, HEIGHT);
  ctx.lineTo(WIDTH, HEIGHT);
  ctx.closePath();
  ctx.fill();

  // Pine grove on left peninsula
  ctx.fillStyle = "#0a0d11";
  const trees = [
    [42, horizonY + 92, 235, 58],
    [102, horizonY + 86, 285, 68],
    [164, horizonY + 98, 215, 50],
    [216, horizonY + 114, 175, 42],
    [262, horizonY + 126, 130, 32],
    [WIDTH - 76, horizonY + 150, 195, 48],
    [WIDTH - 24, horizonY + 135, 240, 56],
  ];
  trees.forEach(([tx, ty, th, ts]) => drawPineTree(ctx, tx, ty, th, ts, rng));

  // Lone figure silhouette on overlook facing the sunset
  const fx = WIDTH * 0.345;
  const fy = horizonY + 118;
  ctx.fillStyle = "#090b0e";
  ctx.beginPath();
  ctx.arc(fx, fy - 42, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(fx - 9, fy - 33);
  ctx.lineTo(fx + 9, fy - 33);
  ctx.lineTo(fx + 12, fy - 4);
  ctx.lineTo(fx + 6, fy + 24);
  ctx.lineTo(fx + 2, fy + 24);
  ctx.lineTo(fx, fy + 2);
  ctx.lineTo(fx - 2, fy + 24);
  ctx.lineTo(fx - 7, fy + 24);
  ctx.lineTo(fx - 11, fy - 5);
  ctx.closePath();
  ctx.fill();

  // Subtle photographic film grain + gentle optical vignette
  const imgData = ctx.getImageData(0, 0, WIDTH, HEIGHT);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const grain = (rng() - 0.5) * 11;
    d[i] = Math.max(0, Math.min(255, d[i] + grain));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + grain));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + grain));
  }
  ctx.putImageData(imgData, 0, 0);

  const vignette = ctx.createRadialGradient(
    WIDTH * 0.52,
    HEIGHT * 0.48,
    WIDTH * 0.28,
    WIDTH * 0.5,
    HEIGHT * 0.5,
    WIDTH * 0.7
  );
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(6,8,12,0.42)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  sourceCanvas = canvas;

  // Build downsampled buffer for fast Sobel gradient / stroke sampling
  const small = makeCanvas(SMALL_W, SMALL_H);
  const sctx = small.getContext("2d", { willReadFrequently: true });
  sctx.drawImage(canvas, 0, 0, SMALL_W, SMALL_H);
  sourceDataSmall = sctx.getImageData(0, 0, SMALL_W, SMALL_H);

  return sourceCanvas;
}

function sampleSmall(sx, sy) {
  const x = Math.max(0, Math.min(SMALL_W - 1, Math.round(sx)));
  const y = Math.max(0, Math.min(SMALL_H - 1, Math.round(sy)));
  const idx = (y * SMALL_W + x) * 4;
  const d = sourceDataSmall.data;
  return [d[idx], d[idx + 1], d[idx + 2]];
}

function computeSobelOnSmall() {
  const d = sourceDataSmall.data;
  const gray = new Float32Array(SMALL_W * SMALL_H);
  for (let i = 0, p = 0; i < gray.length; i++, p += 4) {
    gray[i] = 0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2];
  }
  const mag = new Float32Array(SMALL_W * SMALL_H);
  const angle = new Float32Array(SMALL_W * SMALL_H);

  for (let y = 1; y < SMALL_H - 1; y++) {
    for (let x = 1; x < SMALL_W - 1; x++) {
      const i = y * SMALL_W + x;
      const gx =
        -gray[i - SMALL_W - 1] +
        gray[i - SMALL_W + 1] -
        2 * gray[i - 1] +
        2 * gray[i + 1] -
        gray[i + SMALL_W - 1] +
        gray[i + SMALL_W + 1];
      const gy =
        -gray[i - SMALL_W - 1] -
        2 * gray[i - SMALL_W] -
        gray[i - SMALL_W + 1] +
        gray[i + SMALL_W - 1] +
        2 * gray[i + SMALL_W] +
        gray[i + SMALL_W + 1];
      mag[i] = Math.min(255, Math.hypot(gx, gy) * 0.5);
      angle[i] = Math.atan2(gy, gx) + Math.PI * 0.5;
    }
  }
  return { gray, mag, angle };
}

let cachedSobel = null;
function getSobel() {
  if (!cachedSobel) {
    buildSourceCanvas();
    cachedSobel = computeSobelOnSmall();
  }
  return cachedSobel;
}

function renderOilPainting() {
  const src = buildSourceCanvas();
  const { angle } = getSobel();
  const canvas = makeCanvas();
  const ctx = canvas.getContext("2d");
  const rng = createRng(7101);

  // Warm underpainting base
  ctx.filter = "blur(4px) saturate(1.25) contrast(1.06)";
  ctx.drawImage(src, 0, 0);
  ctx.filter = "none";

  // Two passes: broader under-strokes, then finer directional impasto highlights
  const passes = [
    { count: 2200, lenMin: 26, lenMax: 52, wMin: 8, wMax: 16, jitter: 16 },
    { count: 2600, lenMin: 12, lenMax: 28, wMin: 3.5, wMax: 8, jitter: 22 },
  ];

  passes.forEach((pass) => {
    for (let i = 0; i < pass.count; i++) {
      const x = rng() * WIDTH;
      const y = rng() * HEIGHT;
      const sx = Math.min(SMALL_W - 1, Math.floor((x / WIDTH) * SMALL_W));
      const sy = Math.min(SMALL_H - 1, Math.floor((y / HEIGHT) * SMALL_H));
      const [r, g, b] = sampleSmall(sx, sy);

      // Push warmth slightly in mid-highlights for painterly ochre feel
      const warmBoost = r > 120 ? 14 : 0;
      const cr = Math.max(0, Math.min(255, Math.round(r + warmBoost + (rng() - 0.5) * pass.jitter)));
      const cg = Math.max(0, Math.min(255, Math.round(g + (rng() - 0.5) * pass.jitter * 0.8)));
      const cb = Math.max(0, Math.min(255, Math.round(b - warmBoost * 0.35 + (rng() - 0.5) * pass.jitter)));

      const theta = angle[sy * SMALL_W + sx] + (rng() - 0.5) * 0.28;
      const len = pass.lenMin + rng() * (pass.lenMax - pass.lenMin);
      const wid = pass.wMin + rng() * (pass.wMax - pass.wMin);

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(theta);
      ctx.fillStyle = `rgba(${cr},${cg},${cb},0.88)`;
      ctx.beginPath();
      ctx.roundRect(-len * 0.5, -wid * 0.5, len, wid, wid * 0.45);
      ctx.fill();

      // Subtle impasto ridge glint
      ctx.fillStyle = "rgba(255,245,228,0.09)";
      ctx.fillRect(-len * 0.42, -wid * 0.45, len * 0.84, Math.max(1, wid * 0.22));
      ctx.restore();
    }
  });

  // Subtle linen canvas cross-weave
  ctx.fillStyle = "rgba(240, 232, 218, 0.035)";
  for (let y = 0; y < HEIGHT; y += 5) ctx.fillRect(0, y, WIDTH, 1);
  for (let x = 0; x < WIDTH; x += 5) ctx.fillRect(x, 0, 1, HEIGHT);

  return canvas;
}

function renderWatercolor() {
  const src = buildSourceCanvas();
  const { mag } = getSobel();
  const canvas = makeCanvas();
  const ctx = canvas.getContext("2d");
  const rng = createRng(7202);

  // Cold-press archival cotton paper base
  ctx.fillStyle = "#f4efe4";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Softly blurred lifted wash
  ctx.save();
  ctx.globalAlpha = 0.86;
  ctx.filter = "blur(5px) saturate(1.18) brightness(1.16) contrast(0.95)";
  ctx.drawImage(src, 0, 0);
  ctx.restore();

  // Organic pigment blooms (wet-on-wet washes)
  for (let i = 0; i < 420; i++) {
    const x = rng() * WIDTH;
    const y = rng() * HEIGHT;
    const [r, g, b] = sampleSmall((x / WIDTH) * SMALL_W, (y / HEIGHT) * SMALL_H);
    const rad = 24 + rng() * 68;
    const grad = ctx.createRadialGradient(x, y, rad * 0.1, x, y, rad);
    grad.addColorStop(0, `rgba(${Math.min(255, r + 24)},${Math.min(255, g + 22)},${Math.min(255, b + 18)},0.06)`);
    grad.addColorStop(0.75, `rgba(${r},${g},${b},0.16)`);
    grad.addColorStop(1, `rgba(${Math.max(0, r - 28)},${Math.max(0, g - 24)},${Math.max(0, b - 20)},0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Darkened edge pooling along structural contours
  const edgeCanvas = makeCanvas(SMALL_W, SMALL_H);
  const ectx = edgeCanvas.getContext("2d");
  const eImg = ectx.createImageData(SMALL_W, SMALL_H);
  const ed = eImg.data;
  const sd = sourceDataSmall.data;
  for (let i = 0, p = 0; i < mag.length; i++, p += 4) {
    const m = mag[i];
    if (m > 22) {
      ed[p] = Math.max(0, sd[p] - 48);
      ed[p + 1] = Math.max(0, sd[p + 1] - 44);
      ed[p + 2] = Math.max(0, sd[p + 2] - 38);
      ed[p + 3] = Math.min(185, Math.round((m - 22) * 2.1));
    }
  }
  ectx.putImageData(eImg, 0, 0);

  ctx.save();
  ctx.filter = "blur(1px)";
  ctx.globalCompositeOperation = "multiply";
  ctx.drawImage(edgeCanvas, 0, 0, WIDTH, HEIGHT);
  ctx.restore();

  // Paper tooth granulation & gentle white dry-brush margin highlight
  for (let i = 0; i < 6500; i++) {
    const px = rng() * WIDTH;
    const py = rng() * HEIGHT;
    ctx.fillStyle = rng() > 0.5 ? "rgba(255,250,240,0.09)" : "rgba(58,48,38,0.045)";
    ctx.fillRect(px, py, 2 + rng() * 3, 2);
  }

  return canvas;
}

function renderInkSketch() {
  const { gray, mag } = getSobel();
  const canvas = makeCanvas();
  const ctx = canvas.getContext("2d");
  const rng = createRng(7303);

  // Warm archival paper
  ctx.fillStyle = "#f2ebe0";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Subtle paper fiber tone
  for (let i = 0; i < 4000; i++) {
    ctx.fillStyle = rng() > 0.5 ? "rgba(180,165,140,0.08)" : "rgba(255,252,245,0.12)";
    ctx.fillRect(rng() * WIDTH, rng() * HEIGHT, 3 + rng() * 6, 1.5);
  }

  // Directional cross-hatching based on source luminance
  ctx.strokeStyle = "rgba(26, 23, 20, 0.56)";
  ctx.lineWidth = 1.1;
  const stepX = 8;
  const stepY = 8;

  ctx.beginPath();
  for (let y = 0; y < HEIGHT; y += stepY) {
    const sy = Math.min(SMALL_H - 1, Math.floor((y / HEIGHT) * SMALL_H));
    for (let x = 0; x < WIDTH; x += stepX) {
      const sx = Math.min(SMALL_W - 1, Math.floor((x / WIDTH) * SMALL_W));
      const lum = gray[sy * SMALL_W + sx];

      if (lum < 175) {
        const j = (rng() - 0.5) * 3;
        ctx.moveTo(x - 4 + j, y + 4);
        ctx.lineTo(x + 5 + j, y - 5);
      }
      if (lum < 105) {
        ctx.moveTo(x - 4, y - 4);
        ctx.lineTo(x + 5, y + 5);
      }
      if (lum < 48) {
        ctx.moveTo(x - 5, y);
        ctx.lineTo(x + 5, y + 1);
      }
    }
  }
  ctx.stroke();

  // Crisp India-ink Sobel contour overlay
  const edgeCanvas = makeCanvas(SMALL_W, SMALL_H);
  const ectx = edgeCanvas.getContext("2d");
  const eImg = ectx.createImageData(SMALL_W, SMALL_H);
  const ed = eImg.data;
  for (let i = 0, p = 0; i < mag.length; i++, p += 4) {
    const m = mag[i];
    if (m > 20) {
      ed[p] = 20;
      ed[p + 1] = 18;
      ed[p + 2] = 16;
      ed[p + 3] = Math.min(255, Math.round((m - 16) * 4.2));
    }
  }
  ectx.putImageData(eImg, 0, 0);

  ctx.drawImage(edgeCanvas, 0, 0, WIDTH, HEIGHT);

  // Editorial framing border
  ctx.strokeStyle = "rgba(26, 23, 20, 0.28)";
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, WIDTH - 36, HEIGHT - 36);

  return canvas;
}

function renderCelShaded() {
  const { mag } = getSobel();
  const canvas = makeCanvas();
  const ctx = canvas.getContext("2d");

  // Work on a 600x375 intermediate buffer for crisp stepped shading, then upscale cleanly
  const pw = 600;
  const ph = 375;
  const temp = makeCanvas(pw, ph);
  const tctx = temp.getContext("2d", { willReadFrequently: true });
  tctx.filter = "blur(1.5px) saturate(1.55) contrast(1.12)";
  tctx.drawImage(sourceCanvas, 0, 0, pw, ph);
  tctx.filter = "none";

  const img = tctx.getImageData(0, 0, pw, ph);
  const d = img.data;
  const levels = 5;
  const factor = 255 / (levels - 1);

  for (let i = 0; i < d.length; i += 4) {
    d[i] = Math.round(Math.round(d[i] / factor) * factor);
    d[i + 1] = Math.round(Math.round(d[i + 1] / factor) * factor);
    d[i + 2] = Math.round(Math.round(d[i + 2] / factor) * factor);
  }
  tctx.putImageData(img, 0, 0);

  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(temp, 0, 0, WIDTH, HEIGHT);

  // Crisp hand-inked dark-umber outlines
  const edgeCanvas = makeCanvas(SMALL_W, SMALL_H);
  const ectx = edgeCanvas.getContext("2d");
  const eImg = ectx.createImageData(SMALL_W, SMALL_H);
  const ed = eImg.data;
  for (let i = 0, p = 0; i < mag.length; i++, p += 4) {
    if (mag[i] > 30) {
      ed[p] = 18;
      ed[p + 1] = 16;
      ed[p + 2] = 24;
      ed[p + 3] = Math.min(245, Math.round((mag[i] - 24) * 5.2));
    }
  }
  ectx.putImageData(eImg, 0, 0);
  ctx.drawImage(edgeCanvas, 0, 0, WIDTH, HEIGHT);

  return canvas;
}

function renderPopHalftone() {
  buildSourceCanvas();
  const canvas = makeCanvas();
  const ctx = canvas.getContext("2d");

  // Uncoated bone poster paper
  ctx.fillStyle = "#ece6da";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Four-ink editorial risograph screenprint palette
  const INK_DARK = "#121210";
  const INK_TEAL = "#256668";
  const INK_VERMILION = "#ff5b2e";

  const cell = 11;
  const cols = Math.ceil(WIDTH / cell);
  const rows = Math.ceil(HEIGHT / cell);

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      // Offset odd rows for angled halftone screen feel
      const cx = col * cell + (row % 2 === 0 ? cell * 0.5 : cell);
      const cy = row * cell + cell * 0.5;
      const sx = Math.min(SMALL_W - 1, Math.floor((cx / WIDTH) * SMALL_W));
      const sy = Math.min(SMALL_H - 1, Math.floor((cy / HEIGHT) * SMALL_H));
      const [r, g, b] = sampleSmall(sx, sy);
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const warmth = (r - b) / 255;

      if (lum < 0.24) {
        // Deep charcoal solid + dot
        ctx.fillStyle = INK_DARK;
        ctx.beginPath();
        ctx.arc(cx, cy, cell * (0.56 - lum * 0.5), 0, Math.PI * 2);
        ctx.fill();
      } else if (warmth > 0.14 && lum < 0.88) {
        // Warm sunset / shimmer -> vermilion ink halftone
        ctx.fillStyle = INK_VERMILION;
        const radius = cell * (0.48 * (1 - lum * 0.58));
        ctx.beginPath();
        ctx.arc(cx + 1.2, cy - 0.8, Math.max(1.4, radius), 0, Math.PI * 2);
        ctx.fill();
      } else if (lum < 0.72) {
        // Cool dusk sky / water -> slate teal halftone
        ctx.fillStyle = INK_TEAL;
        const radius = cell * (0.5 * (1 - lum * 0.72));
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(1.2, radius), 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Highlights -> fine warm vermilion accent dots
        ctx.fillStyle = "rgba(255, 91, 46, 0.35)";
        ctx.beginPath();
        ctx.arc(cx, cy, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Subtle screenprint registration border
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, WIDTH - 28, HEIGHT - 28);

  return canvas;
}

const STYLE_RENDERERS = {
  original: () => buildSourceCanvas(),
  "oil-painting": renderOilPainting,
  watercolor: renderWatercolor,
  "ink-sketch": renderInkSketch,
  "cel-shaded": renderCelShaded,
  "pop-halftone": renderPopHalftone,
};

/**
 * Lazily generate and cache a Blob URL for the requested style key.
 * @param {string} key
 * @returns {Promise<string>}
 */
export function getGeneratedArtwork(key) {
  if (urlCache.has(key)) {
    return Promise.resolve(urlCache.get(key));
  }
  if (pendingCache.has(key)) {
    return pendingCache.get(key);
  }

  const renderer = STYLE_RENDERERS[key] || STYLE_RENDERERS.original;

  const promise = new Promise((resolve) => {
    // Yield a frame so shimmer UI can paint smoothly before synchronous canvas work
    requestAnimationFrame(async () => {
      const canvas = renderer();
      const url = await canvasToObjectUrl(canvas, "image/jpeg", 0.9);
      urlCache.set(key, url);
      pendingCache.delete(key);
      resolve(url);
    });
  });

  pendingCache.set(key, promise);
  return promise;
}

/**
 * Pre-warm a list of style keys during idle browser time.
 * @param {string[]} keys
 */
export function prewarmArtworks(keys) {
  const queue = [...keys];
  const schedule =
    window.requestIdleCallback || ((fn) => window.setTimeout(() => fn({ timeRemaining: () => 20 }), 140));

  function next() {
    if (queue.length === 0) return;
    const key = queue.shift();
    if (urlCache.has(key)) {
      schedule(next);
      return;
    }
    getGeneratedArtwork(key).then(() => {
      schedule(next);
    });
  }

  schedule(next);
}
