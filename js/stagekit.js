// Stage kit: pre-rendered parallax layers and pixel-art drawing helpers.
// A stage is defined with defineStage({ id, name, build, overlay }):
//   build(kit)  -> array of layers, drawn in order. Called once (lazily).
//                  kit.layer(speed) creates a canvas wide enough for that
//                  parallax speed (0.2 far .. 1.0 near, which includes the floor).
//   overlay(ctx, camX, frame) -> optional cheap live animation on top.
// Optional PNG override: assets/stages/<id>.png (720x270, speed 1) replaces
// the code layers; assets/stages/<id>-far.png (528x270, speed 0.2) and
// <id>-mid.png (600x270, speed 0.5) are drawn behind it when present.
import { VW, VH, FLOOR_Y, STAGE_W } from './config.js';

export { VW, VH, FLOOR_Y, STAGE_W };
export const layerWidth = (speed) => Math.ceil(VW + (STAGE_W - VW) * speed);

// ----------------------------------------------------------- randomness
export function seeded(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// ----------------------------------------------------------- primitives
export function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
export function hline(ctx, x, y, w, color) { rect(ctx, x, y, w, 1, color); }
export function vline(ctx, x, y, h, color) { rect(ctx, x, y, 1, h, color); }
export function disc(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  for (let y = -r; y <= r; y++) {
    const w = Math.floor(Math.sqrt(r * r - y * y));
    ctx.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1);
  }
}
export function ellipse(ctx, cx, cy, rx, ry, color) {
  ctx.fillStyle = color;
  for (let y = -ry; y <= ry; y++) {
    const w = Math.floor(rx * Math.sqrt(1 - (y * y) / (ry * ry)));
    ctx.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1);
  }
}
export function polygon(ctx, pts, color) {
  ctx.fillStyle = color; ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(Math.round(p[0]), Math.round(p[1])) : ctx.moveTo(Math.round(p[0]), Math.round(p[1]))));
  ctx.closePath(); ctx.fill();
}
export function line(ctx, x1, y1, x2, y2, color) {
  const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
  ctx.fillStyle = color;
  for (let i = 0; i <= n; i++) ctx.fillRect(Math.round(x1 + (x2 - x1) * i / n), Math.round(y1 + (y2 - y1) * i / n), 1, 1);
}

// ----------------------------------------------------------- dithering
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
// Fill a rect with c1 and add c2 pixels following a 4x4 Bayer pattern.
// level 0 = only c1, 1 = only c2.
export function dither(ctx, x, y, w, h, c1, c2, level) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  if (level <= 0) return rect(ctx, x, y, w, h, c1);
  if (level >= 1) return rect(ctx, x, y, w, h, c2);
  rect(ctx, x, y, w, h, c1);
  const th = level * 16;
  ctx.fillStyle = c2;
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
    if (BAYER[(y + yy) & 3][(x + xx) & 3] < th) ctx.fillRect(x + xx, y + yy, 1, 1);
  }
}
// Vertical gradient through color stops with dithered transitions.
export function vgradient(ctx, x, y, w, h, colors, bandDither = 0.5) {
  const n = colors.length - 1;
  if (n <= 0) return rect(ctx, x, y, w, h, colors[0]);
  const bandH = h / n;
  for (let i = 0; i < n; i++) {
    const y0 = y + bandH * i, y1 = y + bandH * (i + 1);
    const steps = 4;
    for (let s = 0; s < steps; s++) {
      const sy0 = y0 + (y1 - y0) * s / steps, sy1 = y0 + (y1 - y0) * (s + 1) / steps;
      dither(ctx, x, Math.round(sy0), w, Math.round(sy1) - Math.round(sy0), colors[i], colors[i + 1], (s / steps) * bandDither * 2);
    }
  }
}
export function hgradient(ctx, x, y, w, h, colors) {
  const n = colors.length - 1, bandW = w / n;
  for (let i = 0; i < n; i++) for (let s = 0; s < 4; s++) {
    const x0 = Math.round(x + bandW * i + bandW * s / 4), x1 = Math.round(x + bandW * i + bandW * (s + 1) / 4);
    dither(ctx, x0, y, x1 - x0, h, colors[i], colors[i + 1], s / 4);
  }
}
// Scattered single pixels (grit, stars, grass)
export function speckle(ctx, x, y, w, h, color, count, seed = 1) {
  const r = seeded(seed); ctx.fillStyle = color;
  for (let i = 0; i < count; i++) ctx.fillRect(Math.round(x + r() * w), Math.round(y + r() * h), 1, 1);
}
// Radial glow using stepped alpha rings (use sparingly, prerendered only)
export function glow(ctx, cx, cy, r, color, alpha = 0.35, rings = 5) {
  for (let i = rings; i >= 1; i--) {
    ctx.globalAlpha = alpha / rings;
    disc(ctx, cx, cy, Math.round(r * i / rings), color);
  }
  ctx.globalAlpha = 1;
}

// ----------------------------------------------------------- materials
export function brickWall(ctx, x, y, w, h, o = {}) {
  const bw = o.bw || 12, bh = o.bh || 6, brick = o.brick || '#8a4b3a', mortar = o.mortar || '#5a3328';
  const dark = o.dark || '#6e3a2c', light = o.light || '#a05a46', r = seeded(o.seed || 7);
  rect(ctx, x, y, w, h, mortar);
  for (let row = 0, yy = y; yy < y + h; row++, yy += bh) {
    const off = (row % 2) * (bw / 2);
    for (let xx = x - bw + off; xx < x + w; xx += bw) {
      const bx = Math.max(x, xx), bxe = Math.min(x + w, xx + bw - 1);
      if (bxe <= bx) continue;
      const v = r();
      rect(ctx, bx, yy, bxe - bx, Math.min(bh - 1, y + h - yy), v < 0.15 ? dark : v > 0.85 ? light : brick);
      if (v > 0.5) hline(ctx, bx, yy, bxe - bx, light);
    }
  }
}
export function planks(ctx, x, y, w, h, o = {}) {
  const ph = o.plankH || 8, c = o.color || '#8b5a2b', dark = o.dark || '#6b4320', light = o.light || '#a46d38';
  const r = seeded(o.seed || 3), vertical = !!o.vertical;
  rect(ctx, x, y, w, h, c);
  if (!vertical) {
    for (let yy = y; yy < y + h; yy += ph) {
      hline(ctx, x, yy, w, dark);
      const grain = 2 + Math.floor(r() * 3);
      for (let g = 0; g < grain; g++) { const gx = x + r() * w, gl = 6 + r() * 20; hline(ctx, gx, yy + 1 + Math.floor(r() * (ph - 2)), Math.min(gl, x + w - gx), r() < 0.5 ? dark : light); }
      const seam = x + Math.floor(r() * w); vline(ctx, seam, yy + 1, ph - 1, dark);
    }
  } else {
    for (let xx = x; xx < x + w; xx += ph) {
      vline(ctx, xx, y, h, dark);
      const grain = 2 + Math.floor(r() * 3);
      for (let g = 0; g < grain; g++) { const gy = y + r() * h, gl = 6 + r() * 20; vline(ctx, xx + 1 + Math.floor(r() * (ph - 2)), gy, Math.min(gl, y + h - gy), r() < 0.5 ? dark : light); }
    }
  }
}
export function tiles(ctx, x, y, w, h, o = {}) {
  const s = o.size || 12, c1 = o.c1 || '#777', c2 = o.c2 || '#6a6a6a', lineC = o.line || '#555', r = seeded(o.seed || 5);
  for (let yy = y, j = 0; yy < y + h; yy += s, j++) for (let xx = x, i = 0; xx < x + w; xx += s, i++) {
    rect(ctx, xx, yy, Math.min(s, x + w - xx), Math.min(s, y + h - yy), (i + j) % 2 ? c1 : c2);
    if (r() < 0.12) rect(ctx, xx + 2, yy + 2, s - 4, 1, lineC);
  }
  for (let yy = y; yy < y + h; yy += s) hline(ctx, x, yy, w, lineC);
  for (let xx = x; xx < x + w; xx += s) vline(ctx, xx, y, h, lineC);
}
// Floor plane with perspective: rows get thinner toward the far edge (y0).
// Draws between y0 (far edge) and y1 (bottom). Tile columns converge mildly
// toward vanishX. o.rows = number of tile rows, o.cols = columns at the
// near edge, colors: near, far, line.
export function perspectiveFloor(ctx, x, y0, w, y1, o = {}) {
  const near = o.near || '#6b6b6b', far = o.far || '#4a4a4a', lineC = o.line || '#3a3a3a', light = o.light || null;
  const rows = o.rows || 6, cols = o.cols || 10, vanishX = o.vanishX ?? (x + w / 2), conv = o.converge ?? 0.35;
  const H = y1 - y0;
  // depth bands: row i spans t in [i/rows, (i+1)/rows] with t^1.7 mapping (far rows thin)
  const yAt = (t) => Math.round(y0 + H * Math.pow(t, 1.7));
  for (let i = 0; i < rows; i++) {
    const ya = yAt(i / rows), yb = yAt((i + 1) / rows);
    const k = i / (rows - 1 || 1);
    dither(ctx, x, ya, w, Math.max(1, yb - ya), far, near, k);
    hline(ctx, x, ya, w, lineC);
    if (light && i === rows - 1) hline(ctx, x, ya + 1, w, light);
  }
  // converging column lines
  for (let c = 0; c <= cols; c++) {
    const xn = x + w * c / cols;
    const xf = vanishX + (xn - vanishX) * (1 - conv);
    line(ctx, xf, y0, xn, y1, lineC);
  }
}
// Grid of windows; lit ones chosen by seed.
export function windows(ctx, x, y, cols, rows, o = {}) {
  const cw = o.cw || 6, ch = o.ch || 7, gx = o.gx || 4, gy = o.gy || 5, lit = o.lit || '#f4d27a', dark = o.dark || '#20242e', dim = o.dim || '#8a6a34';
  const r = seeded(o.seed || 11), chance = o.litChance ?? 0.5;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const v = r();
    const c = v < chance ? lit : v < chance + 0.15 ? dim : dark;
    rect(ctx, x + i * (cw + gx), y + j * (ch + gy), cw, ch, c);
    if (c === lit) rect(ctx, x + i * (cw + gx) + 1, y + j * (ch + gy) + 1, cw - 2, 1, '#fff2c0');
  }
}
// Rows of spectators: small heads and bodies, varied colors.
export function crowd(ctx, x, y, w, rows, o = {}) {
  const r = seeded(o.seed || 21), skin = o.skin || ['#e8b48a', '#c58a5c', '#8d5a3c', '#f0cfa8'], shirts = o.shirts || ['#c0392b', '#2980b9', '#27ae60', '#f1c40f', '#8e44ad', '#ecf0f1', '#e67e22'];
  const rowH = o.rowH || 12, spacing = o.spacing || 7;
  for (let j = rows - 1; j >= 0; j--) {
    const yy = y + j * rowH, off = (j % 2) * (spacing / 2);
    for (let xx = x + off; xx < x + w; xx += spacing) {
      const s = shirts[Math.floor(r() * shirts.length)], k = skin[Math.floor(r() * skin.length)];
      const bob = Math.floor(r() * 2);
      rect(ctx, xx, yy + 4 + bob, 5, 6, s);
      rect(ctx, xx + 1, yy + bob, 3, 4, k);
      if (r() < 0.3) rect(ctx, xx + 1, yy + bob - 1, 3, 1, '#222');
    }
  }
}
// Soft shadow ellipse (prerender only)
export function shadow(ctx, cx, cy, rx, ry, alpha = 0.35) {
  ctx.globalAlpha = alpha; ellipse(ctx, cx, cy, rx, ry, '#000'); ctx.globalAlpha = 1;
}

// ----------------------------------------------------------- stage factory
function makeCanvas(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
  return { canvas: c, ctx, w, h };
}
export function defineStage({ id, name, build, overlay, floorY = FLOOR_Y }) {
  let layers = null, pngLayers = null, pngTried = false;
  function kit() {
    return {
      layer(speed, height = VH) { const w = layerWidth(speed); const l = makeCanvas(w, height); return { speed, canvas: l.canvas, ctx: l.ctx, w, h: height, y: 0 }; },
      VW, VH, FLOOR_Y: floorY, STAGE_W, layerWidth, seeded,
      rect, hline, vline, disc, ellipse, polygon, line, dither, vgradient, hgradient, speckle, glow,
      brickWall, planks, tiles, perspectiveFloor, windows, crowd, shadow,
    };
  }
  function tryPng() {
    pngTried = true;
    if (typeof Image === 'undefined') return;
    const load = (src, speed) => new Promise((res) => { const im = new Image(); im.onload = () => res({ canvas: im, speed, y: 0 }); im.onerror = () => res(null); im.src = src; });
    load(`assets/stages/${id}.png`, 1).then((main) => {
      if (!main) return;
      Promise.all([load(`assets/stages/${id}-far.png`, 0.2), load(`assets/stages/${id}-mid.png`, 0.5)]).then(([far, mid]) => {
        pngLayers = [far, mid, main].filter(Boolean);
      });
    });
  }
  return {
    id, name,
    draw(ctx, camX, frame) {
      if (!pngTried) tryPng();
      const list = pngLayers || layers || (layers = build(kit()));
      for (const l of list) ctx.drawImage(l.canvas, -Math.round(camX * l.speed), l.y || 0);
      if (overlay) overlay(ctx, camX, frame);
    },
    rebuild() { layers = null; },
  };
}
