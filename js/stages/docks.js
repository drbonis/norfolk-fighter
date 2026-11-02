// BRICK's stage: industrial harbour docks at sunset.
import { defineStage } from '../stagekit.js';

const C = {
  sky0: '#2e2457', sky1: '#5a2a6a', sky2: '#a63a5e', sky3: '#e0603a', sky4: '#ffa03c', sky5: '#ffd466', sky6: '#fff0a0',
  sea0: '#d8643e', sea1: '#8a3a60', sea2: '#3c2c66', sea3: '#232650', wave: '#f0a050',
  sil: '#2a1d44', sil2: '#3d2a55', steel: '#2b2f3c', steelL: '#4d5466', steelH: '#7a8296',
  red: '#b3392b', redD: '#7e2220', blue: '#2c5f9e', blueD: '#1d3f70', green: '#3d8a55', greenD: '#265c39',
  yel: '#e0aa30', yelD: '#a97a1c', rust: '#7a3d1e', white: '#e8dcc0',
  conc: '#8c8c94', concD: '#6a6a74', concL: '#a8a8b0', wood: '#8b5a2b', woodD: '#5e3a1a', oil: '#3a3a44',
};

function lattice(k, ctx, x, y, w, h, col, step = 6) {
  k.rect(ctx, x, y, w, 1, col); k.rect(ctx, x, y + h - 1, w, 1, col);
  for (let i = 0, up = true; i < w; i += step, up = !up) {
    if (up) k.line(ctx, x + i, y + h - 1, Math.min(x + w - 1, x + i + step), y, col);
    else k.line(ctx, x + i, y, Math.min(x + w - 1, x + i + step), y + h - 1, col);
  }
}
function vlattice(k, ctx, x, y, w, h, col, step = 8) {
  k.rect(ctx, x, y, 1, h, col); k.rect(ctx, x + w - 1, y, 1, h, col);
  for (let j = 0, d = true; j < h; j += step, d = !d) {
    if (d) k.line(ctx, x, y + j, x + w - 1, Math.min(y + h - 1, y + j + step), col);
    else k.line(ctx, x + w - 1, y + j, x, Math.min(y + h - 1, y + j + step), col);
  }
}

function container(k, ctx, x, yb, w, h, main, dark, text, seed) {
  const r = k.seeded(seed), y = yb - h;
  k.rect(ctx, x, y, w, h, main);
  for (let i = x + 2; i < x + w - 1; i += 3) k.vline(ctx, i, y + 1, h - 2, dark);
  k.rect(ctx, x, y, w, 1, C.steelH); k.rect(ctx, x, yb - 1, w, 1, C.steel);
  k.rect(ctx, x, y, 2, h, C.steel); k.rect(ctx, x + w - 2, y, 2, h, C.steel);
  // rust streaks
  for (let i = 0; i < 3; i++) {
    const rx = x + 4 + Math.floor(r() * (w - 8)), rl = 3 + Math.floor(r() * (h - 4));
    k.vline(ctx, rx, y + 1, rl, C.rust);
    if (r() < 0.6) k.vline(ctx, rx + 1, y + 1, rl >> 1, C.rust);
  }
  // company lettering block
  const bw = Math.min(w - 10, 4 + Math.floor(text * 3)), bx = x + 5 + Math.floor(r() * Math.max(1, w - 10 - bw));
  k.rect(ctx, bx, y + 3, bw, 3, C.white);
  for (let i = 0; i < bw; i += 2) k.vline(ctx, bx + i, y + 3, 3, main);
  k.rect(ctx, bx, y + 7, Math.max(2, bw - 3), 1, C.white);
}

function drum(k, ctx, x, yb, col, dark) {
  k.rect(ctx, x, yb - 12, 8, 12, col); k.rect(ctx, x, yb - 12, 8, 1, C.steelH);
  k.rect(ctx, x, yb - 8, 8, 1, dark); k.rect(ctx, x, yb - 4, 8, 1, dark);
  k.vline(ctx, x + 1, yb - 11, 10, C.steelH); k.vline(ctx, x + 7, yb - 11, 11, dark);
}

function bollard(k, ctx, x, yb) {
  k.rect(ctx, x - 1, yb - 2, 10, 2, C.steel);
  k.rect(ctx, x + 1, yb - 8, 6, 6, C.steelL);
  k.rect(ctx, x, yb - 9, 8, 2, C.steelL); k.rect(ctx, x, yb - 9, 8, 1, C.steelH);
  k.vline(ctx, x + 6, yb - 7, 5, C.steel);
}

function gantryCrane(k, ctx, x, baseY, topY, span, jibL, jibR, seed) {
  const col = C.steel, hi = C.steelL;
  const legW = 6;
  // legs
  vlattice(k, ctx, x, topY, legW, baseY - topY, col, 7);
  vlattice(k, ctx, x + span, topY, legW, baseY - topY, col, 7);
  k.rect(ctx, x + 1, topY, legW - 2, baseY - topY, 'rgba(0,0,0,0)');
  // cross beams
  for (const yy of [topY + 30, topY + 80, baseY - 28]) { k.rect(ctx, x, yy, span + legW, 2, col); k.rect(ctx, x, yy, span + legW, 1, hi); }
  lattice(k, ctx, x, topY + 32, span + legW, 12, col, 8);
  // feet
  k.rect(ctx, x - 2, baseY - 4, legW + 4, 4, C.steelL); k.rect(ctx, x + span - 2, baseY - 4, legW + 4, 4, C.steelL);
  // top beam and jib
  k.rect(ctx, x - 2, topY - 4, span + legW + 4, 6, C.red); k.rect(ctx, x - 2, topY - 4, span + legW + 4, 1, '#d8584a');
  lattice(k, ctx, x - jibL, topY - 12, jibL + span + legW + jibR, 9, col, 7);
  k.rect(ctx, x - jibL, topY - 13, jibL + span + legW + jibR, 1, hi);
  k.rect(ctx, x - jibL, topY - 12, 3, 9, C.red);
  // cabin
  k.rect(ctx, x + span / 2 - 6, topY + 2, 18, 10, C.yel); k.rect(ctx, x + span / 2 - 4, topY + 4, 8, 4, '#2c4a70');
  // A-frame mast + stay cables
  k.line(ctx, x + span / 2 + 2, topY - 12, x + span / 2 + 2, topY - 30, col);
  k.line(ctx, x + span / 2 + 2, topY - 30, x - jibL, topY - 12, col);
  k.line(ctx, x + span / 2 + 2, topY - 30, x + span + legW + jibR, topY - 12, col);
  k.rect(ctx, x + span / 2, topY - 32, 5, 2, C.red);
}

function cranesilhouette(k, ctx, x, baseY, h, w, col) {
  k.rect(ctx, x, baseY - h, 2, h, col); k.rect(ctx, x + w, baseY - h, 2, h, col);
  k.rect(ctx, x - 14, baseY - h - 3, w + 40, 3, col);
  k.line(ctx, x + w / 2, baseY - h - 10, x - 14, baseY - h - 3, col);
  k.line(ctx, x + w / 2, baseY - h - 10, x + w + 26, baseY - h - 3, col);
  k.rect(ctx, x + w / 2, baseY - h - 12, 1, 9, col);
  for (let i = 0; i < w; i += 6) k.line(ctx, x + i, baseY - h, x + i + 6, baseY - h + 12, col);
  k.rect(ctx, x, baseY - h + 12, w + 2, 1, col);
}

function gull(k, ctx, x, y, col) {
  k.rect(ctx, x, y, 1, 1, col); k.rect(ctx, x + 1, y - 1, 2, 1, col); k.rect(ctx, x + 3, y, 1, 1, col);
  k.rect(ctx, x + 4, y - 1, 2, 1, col); k.rect(ctx, x + 6, y, 1, 1, col);
}

function buildFar(k) {
  const L = k.layer(0.2), ctx = L.ctx, W = L.w, HZ = 150;
  k.vgradient(ctx, 0, 0, W, HZ, [C.sky0, C.sky1, C.sky2, C.sky3, C.sky4, C.sky5, C.sky6], 0.5);
  // cloud streaks (dithered)
  const r = k.seeded(5);
  for (let i = 0; i < 14; i++) {
    const cy = 12 + Math.floor(r() * 110), cx = Math.floor(r() * W), cw = 40 + Math.floor(r() * 90);
    const col = cy < 50 ? C.sky2 : cy < 90 ? C.sky4 : C.sky3;
    k.dither(ctx, cx, cy, cw, 3, 'rgba(0,0,0,0)', col, 0.6);
    k.dither(ctx, cx + 8, cy + 3, cw - 20, 2, 'rgba(0,0,0,0)', col, 0.4);
    // re-fill rect with transparent clears background; guard below
  }
  // sea
  k.vgradient(ctx, 0, HZ, W, 270 - HZ, [C.sea0, C.sea1, C.sea2, C.sea3], 0.5);
  // sun half under horizon
  const sx = 270;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, HZ); ctx.clip();
  k.glow(ctx, sx, HZ, 90, C.sky6, 0.4, 6);
  k.disc(ctx, sx, HZ, 30, C.sky5);
  k.disc(ctx, sx, HZ, 26, C.sky6);
  k.dither(ctx, sx - 30, HZ - 14, 61, 14, 'rgba(0,0,0,0)', C.sky5, 0.0);
  ctx.restore();
  k.rect(ctx, 0, HZ, W, 1, C.sky5);
  // sun reflection on sea: dithered bands narrowing with distance? widening near
  for (let y = HZ + 1, i = 0; y < 215; y += 2, i++) {
    const hw = 10 + Math.floor((y - HZ) * 0.5) + (i % 3) * 3, lvl = Math.max(0.25, 0.95 - (y - HZ) / 80);
    if (i % 2 === 0) k.dither(ctx, sx - hw, y, hw * 2, 1, C.sea0, C.sky5, lvl);
    else k.dither(ctx, sx - hw + 4, y, hw * 2 - 8, 1, C.sea0, C.sky6, lvl * 0.8);
  }
  // wave bands: dark and light ripples
  for (let i = 0; i < 70; i++) {
    const y = HZ + 3 + Math.floor(r() * 60), x = Math.floor(r() * W), w = 8 + Math.floor(r() * 26) + (y - HZ);
    k.rect(ctx, x, y, w, 1, y - HZ < 25 ? C.sea1 : C.sea3);
    if (r() < 0.5) k.rect(ctx, x + 3, y + 1, w - 6, 1, y - HZ < 30 ? C.wave : C.sea2);
  }
  for (let y = HZ + 4; y < 215; y += 7) k.dither(ctx, 0, y, W, 2, 'rgba(0,0,0,0)', C.sea3, 0.0);
  // distant silhouettes on horizon
  const S = C.sil;
  // cargo ship
  const bx = 70;
  k.polygon(ctx, [[bx, HZ - 12], [bx + 90, HZ - 12], [bx + 82, HZ], [bx + 6, HZ]], S);
  k.rect(ctx, bx + 62, HZ - 24, 20, 12, S); k.rect(ctx, bx + 66, HZ - 30, 10, 6, S); k.rect(ctx, bx + 72, HZ - 36, 3, 6, S);
  for (let i = 0; i < 4; i++) k.rect(ctx, bx + 8 + i * 12, HZ - 20, 9, 8, [C.sil2, C.sil, C.sil2, C.sil][i]);
  k.rect(ctx, bx + 20, HZ - 34, 2, 14, S); k.line(ctx, bx + 21, HZ - 34, bx + 40, HZ - 20, S);
  k.line(ctx, bx + 10, HZ - 26, bx + 55, HZ - 26, S);
  k.rect(ctx, bx + 75, HZ - 14, 3, 1, C.sky5); k.rect(ctx, bx + 68, HZ - 20, 2, 2, C.sky5);
  // lighthouse
  const lx = 420;
  k.polygon(ctx, [[lx, HZ], [lx + 14, HZ], [lx + 11, HZ - 38], [lx + 3, HZ - 38]], S);
  k.rect(ctx, lx + 3, HZ - 40, 8, 2, C.sil2); k.rect(ctx, lx + 4, HZ - 46, 6, 6, C.sky5); k.rect(ctx, lx + 4, HZ - 46, 6, 1, S);
  k.polygon(ctx, [[lx + 2, HZ - 46], [lx + 12, HZ - 46], [lx + 7, HZ - 53]], S);
  k.rect(ctx, lx + 3, HZ - 28, 8, 3, C.sil2); k.rect(ctx, lx + 3, HZ - 18, 8, 3, C.sil2);
  k.rect(ctx, lx - 6, HZ - 2, 26, 2, S);
  // far cranes on the opposite shore
  cranesilhouette(k, ctx, 215, HZ, 30, 22, S);
  cranesilhouette(k, ctx, 335, HZ, 24, 16, C.sil2);
  cranesilhouette(k, ctx, 480, HZ, 34, 20, S);
  cranesilhouette(k, ctx, 12, HZ, 22, 14, C.sil2);
  // far shore strip and container blocks
  k.rect(ctx, 0, HZ - 3, W, 3, S);
  for (let x = 180; x < 400; x += 11) k.rect(ctx, x, HZ - 6, 9, 4, [C.sil2, S][x % 2]);
  // seagulls
  [[40, 40], [90, 62], [150, 30], [330, 48], [390, 70], [460, 36], [210, 80]].forEach(([gx, gy]) => gull(k, ctx, gx, gy, C.sil));
  return L;
}

function buildMid(k) {
  const L = k.layer(0.5), ctx = L.ctx, W = L.w, QY = 206;
  const r = k.seeded(77);
  // back quay surface (opaque from QY to bottom), concrete in dusk light
  k.vgradient(ctx, 0, QY, W, 240 - QY, [C.concL, C.conc, C.concD, '#53535e'], 0.5);
  k.rect(ctx, 0, QY, W, 1, C.steelH);
  k.rect(ctx, 0, QY + 1, W, 1, '#c4a888');
  for (let x = 0; x < W; x += 40) k.vline(ctx, x, QY + 2, 240 - QY - 2, C.concD);
  for (let i = 0; i < 40; i++) k.rect(ctx, Math.floor(r() * W), QY + 3 + Math.floor(r() * 30), 3 + Math.floor(r() * 6), 1, C.concD);
  k.speckle(ctx, 0, QY + 3, W, 30, C.oil, 40, 3);
  const BY = 228;

  // ---- moored boat (behind, in the water, right side)
  const bx = 505, by = QY;
  k.polygon(ctx, [[bx, by - 14], [bx + 90, by - 14], [bx + 80, by + 1], [bx + 8, by + 1]], '#2c3a58');
  k.polygon(ctx, [[bx, by - 14], [bx + 90, by - 14], [bx + 88, by - 11], [bx + 2, by - 11]], C.red);
  k.rect(ctx, bx + 2, by - 15, 88, 1, C.white);
  k.rect(ctx, bx + 34, by - 28, 30, 13, C.white); k.rect(ctx, bx + 34, by - 28, 30, 1, C.steelH);
  for (let i = 0; i < 4; i++) k.rect(ctx, bx + 37 + i * 7, by - 25, 5, 4, '#2c4a70');
  k.rect(ctx, bx + 40, by - 36, 18, 8, C.white); k.rect(ctx, bx + 42, by - 34, 14, 3, '#2c4a70');
  k.rect(ctx, bx + 52, by - 46, 6, 10, C.yel); k.rect(ctx, bx + 52, by - 46, 6, 2, C.steel);
  k.vline(ctx, bx + 20, by - 40, 26, C.steel); k.line(ctx, bx + 20, by - 40, bx + 4, by - 14, C.steel); k.line(ctx, bx + 20, by - 40, bx + 40, by - 28, C.steel);
  // tyres as fenders
  for (let i = 0; i < 5; i++) { k.disc(ctx, bx + 12 + i * 16, by - 7, 3, '#15151c'); k.rect(ctx, bx + 12 + i * 16, by - 8, 1, 2, C.steelL); }
  // ropes to quay
  k.line(ctx, bx + 6, by - 12, bx - 6, by + 8, '#c9a46a'); k.line(ctx, bx + 84, by - 12, bx + 96, by + 8, '#c9a46a');

  // ---- warehouse
  const wx = 285, wy = 118, ww = 120, wh = BY - wy;
  k.rect(ctx, wx, wy, ww, wh, '#6e7484');
  for (let x = wx; x < wx + ww; x += 3) { k.vline(ctx, x, wy + 8, wh - 8, x % 6 ? '#7d8496' : '#585e6e'); }
  for (let i = 0; i < 12; i++) k.vline(ctx, wx + 3 + Math.floor(r() * (ww - 6)), wy + 10, 5 + Math.floor(r() * 22), C.rust);
  k.dither(ctx, wx, wy + 8, ww, 24, '#7d8496', '#9a9eb0', 0.0);
  k.dither(ctx, wx, wy + 8, ww, 14, 'rgba(0,0,0,0)', '#a89c8c', 0.0);
  k.polygon(ctx, [[wx - 4, wy + 8], [wx + ww / 2, wy - 14], [wx + ww + 4, wy + 8]], '#4a5062');
  for (let x = wx; x < wx + ww; x += 4) k.line(ctx, x, wy + 7, wx + ww / 2 + (x - wx - ww / 2) * 0.1 - 0, wy - 12 + Math.abs(x - wx - ww / 2) * 0.1, x % 8 ? '#3c4252' : '#5a6074');
  k.rect(ctx, wx - 4, wy + 8, ww + 8, 2, C.steel);
  k.rect(ctx, wx, wy + 10, ww, 2, '#4d5466');
  // upper ventilation windows
  for (let i = 0; i < 5; i++) { k.rect(ctx, wx + 8 + i * 22, wy + 16, 14, 6, '#e8a850'); k.rect(ctx, wx + 8 + i * 22, wy + 19, 14, 1, C.steel); }
  // warehouse sign
  k.rect(ctx, wx + 36, wy + 26, 48, 8, C.steel); k.rect(ctx, wx + 38, wy + 28, 44, 4, C.yel);
  for (let i = 0; i < 44; i += 4) k.rect(ctx, wx + 38 + i, wy + 28, 2, 4, C.steel);
  // sliding door
  const dx = wx + 30, dy = wy + 40, dw = 60, dh = BY - dy;
  k.rect(ctx, dx - 2, dy - 2, dw + 4, dh + 2, C.steel);
  k.rect(ctx, dx, dy, dw / 2, dh, '#556078'); k.rect(ctx, dx + dw / 2, dy, dw / 2, dh, '#4a556c');
  for (let y = dy; y < BY; y += 4) k.rect(ctx, dx, y, dw, 1, '#3c465a');
  k.rect(ctx, dx + dw / 2 - 1, dy, 2, dh, C.steel);
  k.rect(ctx, dx + dw / 2 - 5, dy + dh / 2, 2, 8, C.yel); k.rect(ctx, dx + dw / 2 + 3, dy + dh / 2, 2, 8, C.yel);
  k.rect(ctx, dx - 6, dy - 6, dw + 12, 3, C.steelL); // rail
  // hazard stripes at door bottom
  for (let x = dx; x < dx + dw; x += 6) { k.rect(ctx, x, BY - 4, 3, 4, C.yel); k.rect(ctx, x + 3, BY - 4, 3, 4, C.steel); }
  // lamp
  k.rect(ctx, wx + 6, wy + 44, 2, 6, C.steel); k.rect(ctx, wx + 3, wy + 43, 8, 2, C.steel); k.rect(ctx, wx + 4, wy + 45, 6, 2, '#ffe090');
  k.glow(ctx, wx + 7, wy + 47, 10, '#ffd060', 0.25, 4);

  // ---- gantry cranes
  gantryCrane(k, ctx, 95, BY, 62, 62, 40, 70, 1);
  gantryCrane(k, ctx, 425, BY, 56, 58, 60, 40, 2);

  // ---- container stacks
  const cols = [[C.red, C.redD], [C.blue, C.blueD], [C.green, C.greenD], [C.yel, C.yelD], ['#c26a2a', '#8e4a1a'], ['#8a3a7a', '#5e2650'], [C.white, '#aaa090']];
  const stack = (x, n, off, w = 46) => { for (let j = 0; j < n; j++) { const c = cols[(off + j * 2) % cols.length]; container(k, ctx, x, BY - j * 17, w, 17, c[0], c[1], 1 + j % 3, off * 13 + j + x); } };
  stack(190, 3, 0); stack(236, 2, 3); stack(172, 1, 5, 18);
  // ---- railing + dock workers (left)
  const rx = 6, rw = 80, ry = 216;
  k.crowd(ctx, rx + 2, ry - 12, rw - 4, 1, { seed: 9, spacing: 9, rowH: 12, shirts: ['#e0aa30', '#d86a2a', '#4a7ab0', '#c9c2b0', '#5aa070'] });
  // hard hats
  const hr = k.seeded(4);
  for (let x = rx + 2; x < rx + rw - 4; x += 9) { if (hr() < 0.7) k.rect(ctx, x + 1, ry - 14, 3, 2, hr() < 0.5 ? C.yel : C.white); }
  k.rect(ctx, rx, ry, rw, 2, C.steelH); k.rect(ctx, rx, ry + 2, rw, 1, C.steel);
  for (let x = rx; x <= rx + rw; x += 10) k.rect(ctx, x, ry, 2, 12, C.steel);
  k.rect(ctx, rx, ry + 7, rw, 1, C.steelL);

  // ---- chain-link fence (right)
  const fx = 488, fy = 210, fw = 112, fh = BY - fy;
  for (let y = 0; y < fh; y++) for (let x = (y & 1) * 2; x < fw; x += 4) k.rect(ctx, fx + x, fy + y, 1, 1, C.steelH);
  k.dither(ctx, fx, fy, fw, fh, 'rgba(0,0,0,0)', C.steel, 0.0);
  for (let x = fx; x <= fx + fw; x += 28) { k.rect(ctx, x, fy - 2, 2, fh + 2, C.steelL); }
  k.rect(ctx, fx, fy - 2, fw, 2, C.steelL); k.rect(ctx, fx, fy - 4, fw, 1, C.steel);
  for (let x = fx; x < fx + fw; x += 4) k.rect(ctx, x, fy - 6, 1, 2, C.steel);
  k.rect(ctx, fx + 86, fy + 4, 14, 10, C.yel); k.rect(ctx, fx + 88, fy + 7, 10, 1, C.steel); k.rect(ctx, fx + 88, fy + 10, 10, 1, C.steel); // sign

  // ---- oil drums
  drum(k, ctx, 414, BY, C.red, C.redD); drum(k, ctx, 423, BY, C.blue, C.blueD); drum(k, ctx, 405, BY, C.green, C.greenD);
  drum(k, ctx, 270, BY, C.yel, C.yelD); drum(k, ctx, 278, BY, C.blue, C.blueD);
  // ---- forklift
  const fkx = 470, fky = BY;
  k.rect(ctx, fkx + 14, fky - 22, 2, 22, C.steel); k.rect(ctx, fkx + 18, fky - 22, 2, 22, C.steelL);   // mast
  k.rect(ctx, fkx + 10, fky - 3, 14, 2, C.steelH); // forks
  k.rect(ctx, fkx + 26, fky - 14, 22, 11, C.yel); k.rect(ctx, fkx + 26, fky - 14, 22, 1, '#ffd060');
  k.rect(ctx, fkx + 38, fky - 24, 8, 10, 'rgba(0,0,0,0)');
  k.vline(ctx, fkx + 30, fky - 24, 10, C.steel); k.vline(ctx, fkx + 44, fky - 24, 10, C.steel); k.rect(ctx, fkx + 30, fky - 25, 15, 1, C.steel);
  k.rect(ctx, fkx + 33, fky - 20, 6, 6, '#e8a850');
  k.rect(ctx, fkx + 48, fky - 10, 3, 7, C.steel);
  k.disc(ctx, fkx + 33, fky - 4, 4, '#15151c'); k.disc(ctx, fkx + 46, fky - 3, 3, '#15151c'); k.rect(ctx, fkx + 33, fky - 5, 2, 2, C.steelL);
  // pallet on forks with box
  k.rect(ctx, fkx + 8, fky - 18, 12, 14, C.wood); k.rect(ctx, fkx + 8, fky - 18, 12, 1, '#a46d38'); k.rect(ctx, fkx + 8, fky - 11, 12, 1, C.woodD);

  // ---- hanging cables / chains
  for (const [cx, cy, len] of [[300, 100, 16], [200, 130, 20]]) { k.vline(ctx, cx, cy, 0, C.steel); }
  // cable sag between cranes
  for (let x = 160; x < 430; x += 1) { const t = (x - 160) / 270; k.rect(ctx, x, 52 + Math.round(Math.sin(t * Math.PI) * 14), 1, 1, C.steel); }
  // light posts
  for (const lx of [180, 405, 480]) { k.rect(ctx, lx, 164, 2, BY - 164, C.steel); k.rect(ctx, lx - 3, 162, 8, 3, C.steelL); k.rect(ctx, lx - 2, 165, 6, 1, '#ffe090'); }
  // bollards on back quay + rope loops
  for (let x = 20; x < W; x += 98) bollard(k, ctx, x, QY + 8);
  return L;
}

function buildNear(k) {
  const L = k.layer(1.0), ctx = L.ctx, W = L.w, FY = k.FLOOR_Y, VH = k.VH;
  // quay edge lip at y 234-240 (drawn first, floor continues below)
  k.vgradient(ctx, 0, 228, W, 12, [C.concD, '#4a4a56', '#32323c'], 0.5);
  k.perspectiveFloor(ctx, 0, FY, W, VH, { near: '#9a9aa2', far: '#6e6e78', line: '#4a4a54', light: '#b4b4bc', rows: 5, cols: 18, converge: 0.25 });
  const r = k.seeded(31);
  // oil stains (dithered dark patches)
  for (const [ox, oy, ow, oh] of [[60, 250, 40, 8], [260, 256, 56, 9], [470, 247, 34, 6], [610, 258, 50, 8], [150, 262, 30, 6]]) {
    k.dither(ctx, ox, oy, ow, oh, 'rgba(0,0,0,0)', C.oil, 0);
    for (let yy = 0; yy < oh; yy++) for (let xx = 0; xx < ow; xx++) {
      const d = Math.hypot((xx - ow / 2) / (ow / 2), (yy - oh / 2) / (oh / 2));
      if (d < 1 && ((xx + yy * 2) & 3) < (d < 0.5 ? 3 : 1) && (xx + yy) % 2 === 0) k.rect(ctx, ox + xx, oy + yy, 1, 1, C.oil);
      else if (d < 0.5) k.rect(ctx, ox + xx, oy + yy, 1, 1, C.oil);
    }
  }
  // painted yellow safety stripe
  k.rect(ctx, 0, 243, W, 2, C.yel); k.rect(ctx, 0, 245, W, 1, C.yelD);
  for (let x = 0; x < W; x += 12) k.rect(ctx, x, 243, 5, 2, C.steel);
  k.speckle(ctx, 0, 246, W, 24, '#3c3c46', 90, 8);
  k.speckle(ctx, 0, 246, W, 24, '#b8b8c0', 60, 9);
  // quay edge: curb, bollards and rope along y 234-240
  k.rect(ctx, 0, 234, W, 2, C.steelH); k.rect(ctx, 0, 236, W, 4, C.concL); k.rect(ctx, 0, 239, W, 1, C.concD);
  k.rect(ctx, 0, 234, W, 1, '#c8c8d0');
  for (let x = 0; x < W; x += 6) k.vline(ctx, x, 236, 3, C.concD);
  const bol = [30, 150, 270, 390, 510, 630];
  for (const x of bol) bollard(k, ctx, x, 240);
  // rope strung between bollards (sagging)
  for (let i = 0; i < bol.length - 1; i++) {
    const a = bol[i] + 4, b = bol[i + 1] + 4;
    for (let x = a; x <= b; x++) { const t = (x - a) / (b - a); k.rect(ctx, x, 233 + Math.round(Math.sin(t * Math.PI) * 4), 1, 2, (x & 3) < 2 ? '#c9a46a' : '#8e6c3a'); }
  }
  // foreground props
  // crate
  const cx = 560, cy = 268;
  k.planks(ctx, cx, cy - 22, 26, 22, { plankH: 6, color: C.wood, dark: C.woodD, light: '#a46d38', seed: 4 });
  k.rect(ctx, cx, cy - 22, 26, 2, C.woodD); k.rect(ctx, cx, cy - 2, 26, 2, C.woodD); k.rect(ctx, cx, cy - 22, 2, 22, C.woodD); k.rect(ctx, cx + 24, cy - 22, 2, 22, C.woodD);
  k.line(ctx, cx + 2, cy - 20, cx + 24, cy - 2, C.woodD);
  // rope coil
  const rcx = 340, rcy = 262;
  k.ellipse(ctx, rcx, rcy, 15, 6, '#8e6c3a'); k.ellipse(ctx, rcx, rcy - 1, 14, 5, '#c9a46a');
  k.ellipse(ctx, rcx, rcy - 1, 9, 3, '#8e6c3a'); k.ellipse(ctx, rcx, rcy - 1, 4, 1, C.oil);
  for (let a = 0; a < 20; a++) k.rect(ctx, rcx - 13 + a * 1.4, rcy - 3 + (a % 3), 1, 1, '#e0c488');
  // pallet
  const px = 95, py = 266;
  k.rect(ctx, px, py - 8, 36, 2, C.wood); k.rect(ctx, px, py - 2, 36, 2, C.woodD);
  for (const o of [0, 16, 32]) k.rect(ctx, px + o, py - 6, 4, 4, C.woodD);
  k.rect(ctx, px, py - 8, 36, 1, '#a46d38');
  for (let i = 0; i < 4; i++) k.rect(ctx, px + 3 + i * 9, py - 8, 1, 2, C.woodD);
  // second pallet stack and a cleat at left
  k.rect(ctx, 420, 264, 30, 2, C.wood); k.rect(ctx, 420, 258, 30, 2, C.woodD); k.rect(ctx, 424, 260, 22, 4, C.woodD); k.rect(ctx, 420, 258, 30, 1, '#a46d38');
  return L;
}

export const stage = defineStage({
  id: 'docks',
  name: { en: 'HARBOUR DOCKS', es: 'MUELLES DEL PUERTO' },
  build(kit) { return [buildFar(kit), buildMid(kit), buildNear(kit)]; },
  overlay(ctx, camX, frame) {
    const fo = Math.round(camX * 0.2), mo = Math.round(camX * 0.5);
    // water shimmer on sun reflection
    ctx.fillStyle = '#fff0a0';
    for (let i = 0; i < 10; i++) {
      const y = 154 + i * 5 + ((frame >> 4) + i) % 3;
      const x = 270 - fo + ((i * 37 + (frame >> 3) * (i % 2 ? 1 : -1)) % 30) - 15;
      ctx.fillRect(x, y, 3 + (i % 3), 1);
    }
    ctx.fillStyle = '#f0a050';
    for (let i = 0; i < 6; i++) ctx.fillRect(((i * 83 + (frame >> 2)) % 480), 175 + i * 6, 5, 1);
    // crane cable swinging (mid crane at x 95..157, jib region)
    const sw = Math.round(Math.sin(frame / 40) * 3), cx = 175 - mo + sw;
    ctx.fillStyle = '#2b2f3c'; ctx.fillRect(cx, 50, 1, 52);
    ctx.fillRect(cx - 2 + 0, 102, 5, 3); ctx.fillStyle = '#e0aa30'; ctx.fillRect(cx - 3, 105, 7, 6);
    // blinking warning light on crane B top
    if ((frame >> 5) & 1) { ctx.fillStyle = '#ff3030'; ctx.fillRect(427 + 29 - mo, 41, 3, 3); ctx.fillStyle = '#ffa0a0'; ctx.fillRect(428 + 29 - mo, 42, 1, 1); }
    ctx.fillStyle = '#ff6040'; if (((frame >> 5) & 1) === 0) ctx.fillRect(97 - mo, 48, 2, 2);
    // seagull flapping
    const gx = ((frame >> 1) % 560) - 40, gy = 56 + Math.round(Math.sin(frame / 25) * 4);
    ctx.fillStyle = '#f4f0e4';
    const up = (frame >> 3) & 1;
    ctx.fillRect(gx + 3, gy, 2, 1);
    ctx.fillRect(gx, gy + (up ? -2 : 1), 3, 1); ctx.fillRect(gx + 5, gy + (up ? -2 : 1), 3, 1);
  },
});
