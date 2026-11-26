// Default head art: paints the front and side head of every fighter as HEAD_W x HEAD_H
// RGBA pixels, shaded with the same 6-tone ramps and Bayer dither as the bodies.
// Pure code (no DOM). scripts/heads.mjs uses it to write assets/faces/<id>-<view>.png;
// faces.js uses it as a fallback while those files load (or if they are missing).
// Side heads look to the right (the fighter's facing direction).
import { HEAD_W, HEAD_H } from './config.js';
import { ramp } from './sprites.js';

const W = HEAD_W, H = HEAD_H;
const OUTLINE = [14, 12, 20, 255];
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const WHITE = '#f4f2ec';

// Per-fighter look: hair style, eye colour, face shape and extras.
// width/jaw scale the face; eyeH 3 = big eyes; mouth flat | grin | smile.
export const LOOKS = {
  jax:     { hair: 'spiky', eyes: '#3a70b8', width: 1, jaw: 1.1, brow: 2, fierce: true, mouth: 'grin', stubble: true },
  kenji:   { hair: 'short', eyes: '#3a2a1e', width: 0.97, jaw: 1, brow: 2, fierce: true, mouth: 'flat', band: '#f2f2f2', mark: '#d02828' },
  morgana: { hair: 'long', eyes: '#9a40d0', width: 0.92, jaw: 0.85, brow: 1, lashes: true, mouth: 'flat', lips: '#7a2ab0', shadow: '#7a4aa0' },
  brick:   { hair: 'bald', eyes: '#5a3a1e', width: 1.08, jaw: 1.35, brow: 2, fierce: true, mouth: 'flat', mustache: '#2a1a0a', ears: 1.15 },
  nova:    { hair: 'ponytail', eyes: '#1f8a78', width: 0.94, jaw: 0.9, brow: 1, lashes: true, mouth: 'smile', lips: '#e8407a', blush: '#e07070', flower: '#ff40c0' },
  lili:    { hair: 'bun', eyes: '#6a3a20', width: 0.93, jaw: 0.8, brow: 1, lashes: true, eyeH: 3, mouth: 'flat', lips: '#e0606e', blush: '#f08a80', band: '#30e0d8' },
};

function hexToRgb(c) { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgbToHex(r, g, b) { return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1); }
function mix(a, b, k) { const x = hexToRgb(a), y = hexToRgb(b); return rgbToHex(...x.map((v, i) => Math.round(v + (y[i] - v) * k))); }

// Tone for brightness -1..1, crisp bands with a narrow Bayer dither (same rule as sprites.js).
function tone(r, bright, x, y) {
  let v = 3 + bright * 2.3;
  if (v < 1) v = 1; else if (v > 5.45) v = 5.45;
  let i = Math.floor(v);
  const f = (v - i - 0.38) / 0.24;
  if (f > 0 && f * 16 > BAYER[y & 3][x & 3]) i++;
  return r[i > 5 ? 5 : i];
}
const tri = (t) => 1 - Math.abs(2 * (t - Math.floor(t)) - 1);   // 0 at integers, 1 at halves
const ell = (x, y, cx, cy, rx, ry) => { const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry; return dx * dx + dy * dy <= 1; };

function canvas() {
  const data = new Uint8ClampedArray(W * H * 4);
  const kind = new Uint8Array(W * H);          // 0 empty, 1 skin, 2 hair, 3 feature, 4 accessory
  const bump = new Float32Array(W * H);        // extra brightness for skin relief
  const put = (x, y, c, k = 3) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = (y * W + x) * 4;
    data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; data[i + 3] = 255;
    kind[y * W + x] = k;
  };
  const is = (x, y, k) => x >= 0 && y >= 0 && x < W && y < H && kind[y * W + x] === k;
  const add = (x, y, v) => { if (x >= 0 && y >= 0 && x < W && y < H) bump[y * W + x] += v; };
  return { data, kind, bump, put, is, add };
}

// Silhouette outline on opaque pixels that touch empty ones. The bottom edge counts as
// opaque, so the neck stub joins the body neck without a line.
function outline(c) {
  const empty = (x, y) => (y >= H ? false : x < 0 || x >= W || y < 0 || !c.kind[y * W + x]);
  const out = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!c.kind[y * W + x]) continue;
    if (empty(x - 1, y) || empty(x + 1, y) || empty(x, y - 1) || empty(x, y + 1)) out.push([x, y]);
  }
  for (const [x, y] of out) c.put(x, y, OUTLINE, c.kind[y * W + x]);
}

// ---------------------------------------------------------------- front view
const FCX = 18, FCY = 18, FRY = 12.5, CHIN = 36;
function frontHalfW(y, L) {
  const rx = 11 * L.width, yy = y + 0.5;
  if (yy <= FCY + 3) { const d = (yy - FCY) / FRY; return d <= -1 ? 0 : rx * Math.sqrt(Math.max(0, 1 - d * d)); }
  const j0 = rx * Math.sqrt(1 - (3 / FRY) ** 2);
  const t = (yy - FCY - 3) / (CHIN - FCY - 3);
  if (t > 1) return 0;
  const chinW = 3.4 * L.jaw;
  let w = chinW + (j0 - chinW) * (1 - Math.pow(t, 1.6 * L.jaw));
  if (t > 0.9) w *= 0.8;
  return w;
}

function paintFront(def, L) {
  const c = canvas();
  const skin = ramp(def.body.skin), hairCol = def.body.hair;
  const ey = L.eyeY || 21, my = ey + 10;
  const inFace = (x, y) => Math.abs(x + 0.5 - FCX) <= frontHalfW(y, L);
  // ears (behind the face) and neck stub
  const er = L.ears || 1, ew = frontHalfW(ey + 1, L);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ear = ell(x, y, FCX - ew - 0.3, ey + 1.5, 2 * er, 3.2 * er) || ell(x, y, FCX + ew + 0.3, ey + 1.5, 2 * er, 3.2 * er);
    const neck = y >= 30 && Math.abs(x + 0.5 - FCX) <= 5.2 * L.width;
    if (inFace(x, y)) c.kind[y * W + x] = 1;
    else if (ear) { c.kind[y * W + x] = 1; c.bump[y * W + x] = -0.35 + (Math.abs(x + 0.5 - FCX) > ew + 1.5 ? 0.15 : 0); }
    else if (neck) { c.kind[y * W + x] = 1; c.bump[y * W + x] = -1.2; }
  }
  // relief
  for (const s of [-1, 1]) {
    const ex = FCX + s * 5;
    for (let y = ey - 2; y <= ey + 2; y++) for (let x = ex - 3; x <= ex + 2; x++) if (ell(x, y, ex, ey + 0.8, 3.5, 2.6)) c.add(x, y, -0.3);
    for (let y = ey + 3; y <= ey + 5; y++) for (let x = ex - 2; x <= ex + 1; x++) c.add(x, y, s < 0 ? 0.25 : 0.1);   // cheekbones
    c.add(ex - 1, ey - 4, 0.15); c.add(ex, ey - 4, 0.15);
  }
  for (let y = ey + 1; y <= ey + 6; y++) { c.add(FCX - 1, y, 0.35); c.add(FCX + 1, y, y > ey + 2 ? -0.55 : -0.2); }
  c.add(FCX + 2, ey + 5, -0.3); c.add(FCX + 2, ey + 6, -0.4);
  for (let x = FCX - 2; x <= FCX + 1; x++) c.add(x, ey + 7, -0.45);
  for (let x = FCX - 2; x <= FCX + 1; x++) c.add(x, my + 2, -0.35);
  for (let x = FCX - 1; x <= FCX; x++) c.add(x, my + 3, 0.2);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {   // shadow under the jaw on the neck
    if (c.kind[y * W + x] !== 1 || inFace(x, y)) continue;
    if (y >= 30 && inFace(x, y - 1)) c.add(x, y, -0.3);
  }
  if (L.stubble) for (let y = my - 2; y <= CHIN; y++) for (let x = 0; x < W; x++) {
    const dx = Math.abs(x + 0.5 - FCX);
    if (inFace(x, y) && ((x + y) & 1) && !(y <= my + 2 && dx < 4.5) && (y > my + 1 || dx > 6.5)) c.add(x, y, -0.45);
  }
  // shaded skin
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = y * W + x;
    if (c.kind[p] !== 1) continue;
    const hw = Math.max(frontHalfW(y, L), 4);
    const nx = Math.max(-1.2, Math.min(1.2, (x + 0.5 - FCX) / (hw + 0.5))), ny = (y + 0.5 - FCY - 2) / 17;
    const r2 = nx * nx + ny * ny;
    const b = 0.3 - 0.45 * nx - 0.45 * ny - 0.9 * Math.max(0, r2 - 0.62) + c.bump[p];
    c.put(x, y, tone(skin, b, x, y), 1);
  }
  frontFeatures(c, def, L, ey, my);
  frontHair(c, def, L, hairCol);
  outline(c);
  return c.data;
}

function frontFeatures(c, def, L, ey, my) {
  const skin = ramp(def.body.skin), iris = ramp(L.eyes), white = ramp(WHITE);
  const browR = ramp(L.hair === 'bald' ? '#2a1a0a' : mix(def.body.hair, '#000000', 0.25));
  const lipBase = L.lips || mix(def.body.skin, '#a03a3a', 0.45), lip = ramp(lipBase);
  const eh = L.eyeH || 2;
  for (const s of [-1, 1]) {
    // eye: x0..x0+3, inner corner next to the nose
    const x0 = s < 0 ? FCX - 8 : FCX + 4, inner = s < 0 ? x0 + 3 : x0, outer = s < 0 ? x0 : x0 + 3;
    if (L.shadow) for (let x = x0 - 1; x <= x0 + 4; x++) { c.put(x, ey - 2, tone(ramp(L.shadow), 0.3, x, ey - 2)); c.put(x, ey - 1, tone(ramp(L.shadow), -0.2, x, ey - 1)); }
    for (let y = ey; y < ey + eh; y++) for (let x = x0; x <= x0 + 3; x++) c.put(x, y, white[y === ey ? 3 : 4]);
    const ix = s < 0 ? x0 + 1 : x0 + 1;
    for (let y = ey; y < ey + eh; y++) for (let x = ix; x <= ix + 1; x++) c.put(x, y, iris[y === ey ? 1 : 3]);
    c.put(s < 0 ? ix + 1 : ix, ey, [16, 14, 24, 255]);
    c.put(s < 0 ? ix : ix + 1, ey, white[5]);
    if (eh > 2) c.put(s < 0 ? ix + 1 : ix, ey + 1, iris[0]);
    // upper lid / lashes
    for (let x = x0; x <= x0 + 3; x++) c.put(x, ey - 1, [30, 20, 26, 255]);
    if (L.lashes) { c.put(outer + s, ey - 1, [30, 20, 26, 255]); c.put(outer + s, ey - 2, [30, 20, 26, 255]); }
    if (L.fierce) c.put(inner, ey, [40, 26, 30, 255]);
    c.put(inner, ey + eh, skin[2]); c.put(outer, ey + eh, skin[2]);
    // brow
    const by = ey - 3;
    for (let x = x0 - (s < 0 ? 1 : 0); x <= x0 + 3 + (s > 0 ? 1 : 0); x++) {
      const yy = L.fierce && x === inner ? by + 1 : by;
      c.put(x, yy, browR[x === outer ? 2 : 1]);
      if (L.brow > 1) c.put(x, yy - 1, browR[x === inner ? 1 : 3]);
    }
    // blush
    if (L.blush) { const br = ramp(L.blush); for (let x = FCX + s * 7 - 1; x <= FCX + s * 7; x++) c.put(x, ey + 4, tone(br, 0.2, x, ey + 4)); }
  }
  // nostrils
  c.put(FCX - 2, ey + 6, skin[1]); c.put(FCX + 1, ey + 6, skin[1]);
  c.put(FCX - 1, ey + 5, skin[4]);
  // mouth
  const dark = [70, 24, 30, 255];
  if (L.mouth === 'smile') {
    for (let x = FCX - 4; x <= FCX + 3; x++) c.put(x, my, lip[1]);
    c.put(FCX - 5, my - 1, lip[2]); c.put(FCX + 4, my - 1, lip[2]);
    for (let x = FCX - 3; x <= FCX + 2; x++) c.put(x, my + 1, x === FCX - 3 || x === FCX + 2 ? dark : white[4]);
    for (let x = FCX - 2; x <= FCX + 1; x++) c.put(x, my + 2, lip[3]);
    c.put(FCX - 1, my + 2, lip[4]);
    for (let x = FCX - 2; x <= FCX + 1; x++) c.put(x, my - 1, lip[3]);
  } else {
    for (let x = FCX - 3; x <= FCX + 2; x++) c.put(x, my, x === FCX - 3 || x === FCX + 2 ? lip[0] : lip[1]);
    if (L.mouth === 'grin') { c.put(FCX + 3, my - 1, lip[1]); c.put(FCX - 3, my, skin[2]); }
    for (let x = FCX - 2; x <= FCX + 1; x++) c.put(x, my + 1, lip[x === FCX - 1 ? 4 : 3]);
    if (L.lips) for (let x = FCX - 2; x <= FCX + 1; x++) c.put(x, my - 1, lip[2]);
  }
  if (L.mustache) {
    const m = ramp(L.mustache);
    for (let x = FCX - 5; x <= FCX + 4; x++) { c.put(x, my - 2, tone(m, x < FCX ? 0.3 : -0.1, x, my - 2)); c.put(x, my - 1, tone(m, -0.3, x, my - 1)); }
    for (const x of [FCX - 6, FCX - 5, FCX + 4, FCX + 5]) { c.put(x, my, m[1]); }
    c.put(FCX - 6, my + 1, m[1]); c.put(FCX + 5, my + 1, m[1]);
  }
}

// Hair ramp: very dark hair gets a cool blue sheen instead of grey lights.
function hairRamp(col) {
  const r = ramp(col), [R, G, B] = hexToRgb(col);
  if (0.3 * R + 0.59 * G + 0.11 * B > 50) return r;
  return [r[0], r[1], r[2], r[3], [44, 46, 70, 255], [86, 94, 132, 255]];
}

// Hair shading: round volume lit from the upper left, darker gaps between locks, sheen band.
function hairTone(hr, x, y, cx, cy, rx, ry, extra = 0) {
  const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
  let b = 0.02 - 0.5 * nx - 0.45 * ny - 0.8 * Math.max(0, nx * nx + ny * ny - 0.7) + extra;
  if (Math.abs(ny + 0.5 + nx * 0.25) < 0.09 && nx < 0.45) b += 0.5;
  const lock = Math.sin(x * 1.25 + y * 0.35 + Math.sin(y * 0.5) * 1.2);
  if (lock < -0.7) b -= 0.45; else if (lock > 0.85) b += 0.2;
  return tone(hr, b, x, y);
}

function frontHair(c, def, L, hairCol) {
  const hr = hairRamp(hairCol), w = L.width;
  const E = (x, y, g) => ell(x, y, FCX, FCY, 11 * w + g, FRY + g);
  const paint = (test, extra) => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (test(x, y)) c.put(x, y, hairTone(hr, x, y, FCX, FCY - 2, 13 * w, 15, extra ? extra(x, y) : 0), 2);
  };
  const dx = (x) => x + 0.5 - FCX;
  if (L.hair === 'spiky') {
    paint((x, y) => {
      const d = Math.abs(dx(x));
      const line = d >= 9.5 ? 20 : 11 + 2 * tri(x / 3.2);
      const spike = y >= 5.5 - 5.5 * tri((x + 1) / 4.6) + d * 0.1 && d < 12 * w;
      return (E(x, y, 2) && y < line) || (y < 9 && spike);
    });
  } else if (L.hair === 'short') {
    paint((x, y) => E(x, y, 1) && y < (Math.abs(dx(x)) >= 9.5 ? 19 : 11));
    const band = ramp(L.band), mark = ramp(L.mark);
    for (let y = 9; y <= 11; y++) for (let x = 0; x < W; x++) if (E(x, y, 1.5)) c.put(x, y, tone(band, 0.35 - 0.5 * dx(x) / 12 - (y === 11 ? 0.35 : 0), x, y), 4);
    for (const [x, y] of [[17, 9], [18, 9], [16, 10], [17, 10], [18, 10], [19, 10], [17, 11], [18, 11]]) c.put(x, y, mark[x < 18 && y < 11 ? 4 : 3], 4);
  } else if (L.hair === 'long') {
    paint((x, y) => {
      const d = Math.abs(dx(x));
      if (E(x, y, 2) && y < 13) return true;
      if (y >= 12 && y <= 39) { const outer = 12.5 * w + 1 - Math.max(0, y - 31) * 0.35; return d < outer && d > frontHalfW(y, L) - 1.2 && !(y >= 30 && d < 6); }
      return false;
    }, (x, y) => (y > 13 ? -0.15 : 0));
    for (let y = 6; y < 12; y++) c.put(FCX - 1 + (y < 8 ? 0 : 0), y, hr[1], 2);   // parting
  } else if (L.hair === 'ponytail') {
    paint((x, y) => {
      const d = Math.abs(dx(x));
      const line = d >= 9.5 ? 18 : 10 + Math.max(0, Math.min(1, (dx(x) + 6) / 14)) * 4 - (dx(x) > 6 ? 1 : 0);
      return (E(x, y, 2) && y < line) || ell(x, y, FCX + 7, 3.5, 4, 3.5);
    });
    if (L.flower) flower(c, FCX + 3, 4, L.flower);
  } else if (L.hair === 'bun') {
    paint((x, y) => {
      const d = Math.abs(dx(x));
      const line = d >= 9.5 ? 17 : 11 - (d < 1 ? 1 : 0);
      return (E(x, y, 1) && y < line) || ell(x, y, FCX, 3.6, 4.6, 3.8);
    });
    const band = ramp(L.band);
    for (let x = FCX - 3; x < FCX + 3; x++) { c.put(x, 7, tone(band, 0.4 - dx(x) * 0.12, x, 7), 4); c.put(x, 8, tone(band, -0.2, x, 8), 4); }
  }
}

function flower(c, x, y, col) {
  const r = ramp(col);
  for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) c.put(x + dx, y + dy, r[dx < 0 || dy < 0 ? 4 : 3], 4);
  c.put(x - 1, y - 1, r[2], 4); c.put(x + 1, y + 1, r[2], 4);
  c.put(x, y, ramp('#ffe060')[4], 4);
}

// ---------------------------------------------------------------- side view (looking right)
const SCX = 15.5, SCY = 17.5, SRY = 12.5;
// Face profile: front edge x per row (forehead, brow, eye, nose, lips, chin).
const PROFILE = [[8, 22], [10, 25.5], [13, 27.2], [16, 27.8], [18, 28.2], [19, 27.4], [21, 27.2], [22, 28], [23, 29], [24, 30], [25, 30.4], [26, 29.2], [27, 27.6],
  [28, 28.2], [29, 28.4], [30, 27.8], [31, 28.2], [32, 27.8], [33, 27.6], [34, 27.4], [35, 26.4], [36, 24.6], [37, 21.5]];
function profileX(y, L) {
  const yy = y + 0.5;
  if (yy < PROFILE[0][0] || yy > PROFILE[PROFILE.length - 1][0]) return -1;
  let i = 0;
  while (PROFILE[i + 1][0] < yy) i++;
  const [y0, x0] = PROFILE[i], [y1, x1] = PROFILE[i + 1];
  let x = x0 + (x1 - x0) * (yy - y0) / (y1 - y0);
  if (yy > 32) x += (L.jaw - 1) * 2.5;            // stronger chin
  if (yy > 21 && yy < 27) x -= (1 - L.width) * 4;  // smaller nose on narrow faces
  return x;
}

function paintSide(def, L) {
  const c = canvas();
  const skin = ramp(def.body.skin);
  const ey = (L.eyeY || 21) - 1, my = 30;
  const rx = 11.5 * L.width;
  const jawY = (x) => 28.5 + (x + 0.5 - 13) * 0.85 * L.jaw;
  const inHead = (x, y) => {
    if (ell(x, y, SCX, SCY, rx, SRY)) return true;
    const f = profileX(y, L);
    return f > 0 && x >= 13 && x + 0.5 <= f && y + 0.5 <= jawY(x);
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = y * W + x;
    if (inHead(x, y)) c.kind[p] = 1;
    else if (y >= 26 && x >= 11 && x <= 21 - (y < 29 ? 0 : 0)) { c.kind[p] = 1; c.bump[p] = x >= 19 ? -0.6 : -1.1; }
  }
  // relief: ear, eye socket, cheek, nose top, under-nose, lips, jaw line
  const ex = Math.round(profileX(ey, L)) - 4, er = L.ears || 1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (ell(x, y, 16.5, 22.5, 2.3 * er, 3.4 * er)) c.add(x, y, ell(x, y, 16.7, 22.6, 1.2 * er, 2.2 * er) ? -0.5 : 0.25);
    if (ell(x, y, ex + 0.5, ey + 0.5, 2.6, 2.2)) c.add(x, y, -0.3);
    if (ell(x, y, ex - 0.5, ey + 4.5, 2.4, 1.6)) c.add(x, y, 0.3);
    if (c.kind[y * W + x] === 1 && y + 1.5 > jawY(x) && x > 13 && y < 37) c.add(x, y, -0.45);
  }
  for (let y = 0; y < H; y++) {   // front-edge rim and nose ridge light
    let last = -1;
    for (let x = 0; x < W; x++) if (c.kind[y * W + x] === 1) last = x;
    if (last > 20 && y > 8 && y < 37) { c.add(last, y, -0.2); if (y >= 22 && y <= 24) c.add(last - 1, y, 0.45); }
  }
  const nx0 = Math.round(profileX(26, L)) - 2;
  c.add(nx0, 26, -0.6); c.add(nx0 - 1, 26, -0.3); c.add(nx0, 27, -0.3);
  if (L.stubble) for (let y = 27; y < 37; y++) for (let x = 14; x < W; x++) if (c.kind[y * W + x] === 1 && inHead(x, y) && ((x + y) & 1) && !(y >= 28 && y <= 32 && x > profileX(y, L) - 4)) c.add(x, y, -0.45);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = y * W + x;
    if (c.kind[p] !== 1) continue;
    const nx = (x + 0.5 - SCX) / (rx + 2), ny = (y + 0.5 - SCY - 2) / 16;
    const b = 0.32 - 0.3 * nx - 0.45 * ny - 0.8 * Math.max(0, nx * nx + ny * ny - 0.75) + (x > 19 ? 0.1 : 0) + c.bump[p];
    c.put(x, y, tone(skin, b, x, y), 1);
  }
  sideFeatures(c, def, L, ex, ey, my);
  sideHair(c, def, L);
  outline(c);
  return c.data;
}

function sideFeatures(c, def, L, ex, ey, my) {
  const skin = ramp(def.body.skin), iris = ramp(L.eyes), white = ramp(WHITE);
  const browR = ramp(L.hair === 'bald' ? '#2a1a0a' : mix(def.body.hair, '#000000', 0.25));
  const lip = ramp(L.lips || mix(def.body.skin, '#a03a3a', 0.45));
  const lid = [30, 20, 26, 255], eh = L.eyeH || 2;
  if (L.shadow) for (let x = ex - 1; x <= ex + 2; x++) c.put(x, ey - 2, tone(ramp(L.shadow), 0, x, ey - 2));
  for (let x = ex - 1; x <= ex + 2; x++) c.put(x, ey - 1, lid);
  for (let y = ey; y < ey + eh; y++) { c.put(ex, y, iris[y === ey ? 1 : 3]); c.put(ex + 1, y, white[3]); c.put(ex - 1, y, y === ey ? iris[0] : white[2]); }
  c.put(ex - 1, ey, [16, 14, 24, 255]);
  c.put(ex, ey, white[5]);
  c.put(ex - 1, ey + eh, skin[2]); c.put(ex, ey + eh, skin[2]);
  if (L.lashes) { c.put(ex + 3, ey - 1, lid); c.put(ex + 3, ey - 2, lid); }
  const by = ey - 3;
  for (let x = ex - 2; x <= ex + 2; x++) {
    const yy = L.fierce && x === ex + 2 ? by + 1 : by;
    c.put(x, yy, browR[x === ex - 2 ? 2 : 1]);
    if (L.brow > 1) c.put(x, yy - 1, browR[3]);
  }
  if (L.blush) { const br = ramp(L.blush); c.put(ex - 1, ey + 4, br[3]); c.put(ex, ey + 4, br[3]); }
  // mouth at the front edge
  const fx = Math.round(profileX(my, L)) - 1;
  if (L.mouth === 'smile') {
    c.put(fx, my, white[4]); c.put(fx - 1, my, white[3]); c.put(fx - 2, my, [70, 24, 30, 255]); c.put(fx - 3, my - 1, lip[1]);
    c.put(fx, my - 1, lip[3]); c.put(fx - 1, my - 1, lip[1]); c.put(fx, my + 1, lip[3]); c.put(fx - 1, my + 1, lip[4]);
  } else {
    c.put(fx, my, lip[1]); c.put(fx - 1, my, lip[1]); c.put(fx - 2, my, lip[0]);
    if (L.mouth === 'grin') c.put(fx - 2, my - 1, lip[1]);
    c.put(fx, my + 1, lip[3]); c.put(fx - 1, my + 1, lip[3]);
    if (L.lips) { c.put(fx, my - 1, lip[2]); c.put(fx - 1, my - 1, lip[2]); }
  }
  if (L.mustache) {
    const m = ramp(L.mustache);
    for (let x = fx - 4; x <= fx; x++) { c.put(x, my - 2, tone(m, 0.1, x, my - 2)); c.put(x, my - 1, tone(m, -0.3, x, my - 1)); }
    c.put(fx - 4, my, m[1]); c.put(fx - 4, my + 1, m[1]); c.put(fx - 3, my, m[1]);
  }
}

function sideHair(c, def, L) {
  const hr = hairRamp(def.body.hair), w = L.width, rx = 11.5 * w;
  const E = (x, y, g) => ell(x, y, SCX, SCY, rx + g, SRY + g);
  // hair covers the top and the back of the skull; the hairline runs down in front of the ear
  const back = (x, y, lim = 27) => y < Math.min(lim, 10.5 + Math.max(0, 20.5 - x) * 1.6) && !(x >= 14 && x <= 19 && y >= 19);
  const paint = (test, extra) => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (test(x, y)) c.put(x, y, hairTone(hr, x, y, SCX, SCY - 2, rx + 2, 15, extra ? extra(x, y) : 0), 2);
  };
  if (L.hair === 'spiky') {
    paint((x, y) => (E(x, y, 2) && back(x, y, 25)) ||
      (y < 9 && x > 3 && x < 27 && y >= 5 - 5 * tri((x + 2) / 4.4)) ||
      (x < 6 && y > 6 && y < 22 && x >= 3 - 3.5 * tri((y + 1) / 4.2)) ||
      (y >= 8 && y <= 11 && x >= 24 && x <= 28 - (y - 8)));
  } else if (L.hair === 'short') {
    paint((x, y) => E(x, y, 1) && back(x, y, 24));
    const band = ramp(L.band), mark = ramp(L.mark);
    for (let y = 9; y <= 11; y++) for (let x = 0; x < W; x++) if (E(x, y, 1.5)) c.put(x, y, tone(band, 0.3 - 0.3 * (x - SCX) / 12 - (y === 11 ? 0.35 : 0), x, y), 4);
    for (const [x, y] of [[24, 9], [25, 9], [24, 10], [25, 10], [26, 10], [25, 11]]) c.put(x, y, mark[x === 24 ? 4 : 3], 4);
    // knot and two tails at the back
    for (const [x0, y0, x1, y1] of [[4, 10, 0, 15], [4, 11, 1, 18]]) {
      for (let t = 0; t <= 1; t += 0.1) { const x = Math.round(x0 + (x1 - x0) * t), y = Math.round(y0 + (y1 - y0) * t); c.put(x, y, tone(band, 0.2 - t * 0.6, x, y), 4); c.put(x + 1, y, tone(band, -0.1 - t * 0.6, x + 1, y), 4); }
    }
    for (const [x, y] of [[3, 9], [4, 9], [3, 10], [4, 10], [3, 11], [4, 11]]) c.put(x, y, band[y === 9 ? 4 : 2], 4);
  } else if (L.hair === 'long') {
    paint((x, y) => (E(x, y, 2) && (back(x, y, 40) || (y < 13 && x < 28))) ||
      (y >= 16 && y <= 39 && x >= 2 + Math.max(0, y - 32) * 0.4 && x <= 15 - Math.max(0, y - 22) * 0.25),
    (x, y) => (y > 24 ? -0.15 : 0));
  } else if (L.hair === 'ponytail') {
    const tail = [[8, 4], [3.5, 6.5], [2.4, 13], [2.6, 21], [4.5, 31]];
    const inTail = (x, y) => {
      for (let i = 0; i < tail.length - 1; i++) {
        const [ax, ay] = tail[i], [bx, by] = tail[i + 1];
        const vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((x + 0.5 - ax) * vx + (y + 0.5 - ay) * vy) / (vx * vx + vy * vy)));
        const r = 3.6 - (i + t) * 0.5;
        if ((x + 0.5 - ax - vx * t) ** 2 + (y + 0.5 - ay - vy * t) ** 2 <= r * r) return true;
      }
      return false;
    };
    paint((x, y) => E(x, y, 2) && (back(x, y, 26) || (y < 12 && x < 28)));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!inTail(x, y)) continue;
      const edge = (c.is(x + 1, y, 2) && !inTail(x + 1, y)) || (c.is(x - 1, y, 2) && !inTail(x - 1, y));
      c.put(x, y, edge ? hr[1] : hairTone(hr, x, y, 3, 16, 4, 16, 0.1), 2);
    }
    if (L.flower) flower(c, 9, 4, L.flower);
  } else if (L.hair === 'bun') {
    paint((x, y) => (E(x, y, 1) && back(x, y, 23)) || ell(x, y, 6.5, 6, 4.4, 4.2));
    const band = ramp(L.band);
    for (const [x, y] of [[9, 7], [10, 8], [9, 8], [10, 9], [8, 6], [11, 9]]) c.put(x, y, tone(band, y < 8 ? 0.4 : -0.1, x, y), 4);
  }
}

// RGBA pixels (Uint8ClampedArray, HEAD_W x HEAD_H) of a fighter's default head.
// view: 'front' or 'side'.
export function paintHead(def, view = 'front') {
  const L = LOOKS[def.id] || LOOKS.jax;
  return view === 'side' ? paintSide(def, L) : paintFront(def, L);
}
