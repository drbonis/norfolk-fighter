// MOUNTAIN DOJO: Kenji's stage. Dojo seen from inside, open to Mount Fuji at sunrise.
import { defineStage } from '../stagekit.js';

const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const th = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
const px = (c, x, y, col) => { c.fillStyle = col; c.fillRect(x, y, 1, 1); };
// Paint only the c2 pixels of a Bayer pattern (a dithered overlay on what is already there).
function over(c, x, y, w, h, col, level) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  c.fillStyle = col;
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) if (th(x + xx, y + yy) < level) c.fillRect(x + xx, y + yy, 1, 1);
}

const BANNERS = [{ x: 126, len: 86 }, { x: 468, len: 80 }];
const LANTERNS = [{ x: 500, y: 62 }, { x: 552, y: 52 }, { x: 382, y: 60 }];
const PETAL_COLORS = ['#f8b8cc', '#fcd8e4', '#ee90ac'];

// ------------------------------------------------------------------ far
function cherry(kit, c, x, baseY, s, seed) {
  const r = kit.seeded(seed);
  const topY = baseY - Math.round(46 * s);
  // trunk and branches
  for (let y = baseY; y > topY; y--) {
    const t = (baseY - y) / (baseY - topY);
    const tx = x + Math.round(Math.sin(t * 3) * 3 * s);
    kit.rect(c, tx - Math.round((2.5 - t) * s), y, Math.max(2, Math.round((5 - 2 * t) * s)), 1, '#4a3028');
    if (y % 3 === 0) px(c, tx - Math.round(2 * s), y, '#6a4a3a');
  }
  const blobs = [];
  for (let i = 0; i < 11; i++) {
    const a = r() * Math.PI * 2, d = r() * 26 * s;
    blobs.push([x + Math.round(Math.cos(a) * d * 1.3), topY - Math.round(8 * s) + Math.round(Math.sin(a) * d * 0.7), Math.round((9 + r() * 8) * s)]);
    kit.line(c, x, topY + 8, blobs[i][0], blobs[i][1] + 6, '#4a3028');
  }
  for (const [bx, by, br] of blobs) kit.disc(c, bx, by, br, '#c8628a');
  for (const [bx, by, br] of blobs) kit.disc(c, bx - 2, by - 2, br - 3, '#ea8cac');
  for (const [bx, by, br] of blobs) if (br > 8) kit.disc(c, bx - 3, by - 4, br - 6, '#f8b4c8');
  for (const [bx, by, br] of blobs) over(c, bx - br, by - br, br * 2, br, '#fde0ea', 0.18);
  kit.speckle(c, x - 34 * s, topY - 28 * s, 68 * s, 44 * s, '#fff2f6', Math.round(40 * s), seed + 1);
  kit.speckle(c, x - 34 * s, topY - 20 * s, 68 * s, 40 * s, '#a84a70', Math.round(30 * s), seed + 2);
  // fallen petals at the base
  kit.speckle(c, x - 22 * s, baseY - 2, 44 * s, 6, '#f4a8c0', 14, seed + 3);
}

function buildFar(kit) {
  const L = kit.layer(0.2), c = L.ctx, W = L.w;
  const r = kit.seeded(41);
  // dawn sky
  kit.vgradient(c, 0, 0, W, 172, ['#5a8cc8', '#80b0dc', '#b0cce4', '#e8d8c8', '#f8c088', '#f8a05a'], 0.5);
  // thin sunrise clouds
  const cloud = (x, y, w) => {
    for (let row = -2; row <= 2; row++) {
      const len = Math.round(w * (1 - Math.pow(Math.abs(row) / 3, 2)));
      kit.rect(c, x + (w - len) / 2, y + row, len, 1, row < 1 ? '#fce6d6' : '#f0b8a8');
    }
    over(c, x, y + 1, w, 2, '#fff4ea', 0.4);
  };
  cloud(30, 74, 90); cloud(200, 92, 120); cloud(390, 64, 100); cloud(450, 108, 70); cloud(110, 118, 100); cloud(300, 130, 60);
  // sun
  kit.glow(c, 96, 150, 46, '#fff0b0', 0.45, 6);
  kit.disc(c, 96, 148, 12, '#fff8dc');

  // Mount Fuji
  const fx = 345, top = 64, base = 172;
  for (let y = top; y <= base; y++) {
    const t = (y - top) / (base - top);
    const half = Math.round(5 + 160 * Math.pow(t, 1.35));
    const ridge = fx + 6 + Math.round(t * 26) + Math.round(Math.sin(y * 0.5) * 1.5);
    for (let x = fx - half; x <= fx + half; x++) {
      const lit = x < ridge;
      let col = lit ? '#7488b8' : '#4c5a88';
      if (lit && x - (fx - half) < 9 && th(x, y) < 0.5) col = '#92a6cc';
      if (!lit && x - ridge < 7 && th(x, y) < 0.45) col = '#5c6c9c';
      const sl = top + 28 + Math.round(9 * Math.sin(x * 0.29) + 6 * Math.sin(x * 0.77 + 1.3));
      const d = y - sl;
      if (d < 0 || (d < 5 && th(x, y) < (5 - d) / 5 * 0.75)) col = lit ? '#f6f8ff' : '#b4c0e4';
      else if (d < 24 && ((x * 5 + (x >> 2) * 3) % 13 === 0)) col = lit ? '#5e72a4' : '#3c4876';
      if (t > 0.72 && th(x, y) < (t - 0.72) / 0.28 * 0.85) col = '#b4bed8';
      c.fillStyle = col; c.fillRect(x, y, 1, 1);
    }
  }
  // hills in blue haze
  const hill = (b, amp, f1, f2, ph, col, rim) => {
    for (let x = 0; x < W; x++) {
      const h = Math.round(b - amp * (0.5 + 0.5 * Math.sin(x * f1 + ph)) - amp * 0.5 * (0.5 + 0.5 * Math.sin(x * f2 + ph * 2.1)));
      kit.rect(c, x, h, 1, 272 - h, col);
      for (let dy = 0; dy < 3; dy++) if (th(x, h + dy) < (3 - dy) / 3 * 0.6) px(c, x, h + dy, rim);
    }
  };
  const mist = (y, n, seed) => {
    const mr = kit.seeded(seed);
    for (let i = 0; i < n; i++) {
      const x = Math.round(mr() * W - 20), len = 70 + Math.round(mr() * 90);
      for (let row = 0; row < 5; row++) over(c, x + Math.abs(row - 2) * 6, y + row, len - Math.abs(row - 2) * 12, 1, '#fdeee4', 0.6 - Math.abs(row - 2) * 0.18);
    }
  };
  hill(158, 16, 0.021, 0.047, 0.5, '#a8b4d0', '#c8d0e2');
  mist(152, 4, 5);
  hill(170, 14, 0.033, 0.071, 2.0, '#8c9cc0', '#a8b6d2');
  mist(163, 5, 6);
  hill(180, 12, 0.045, 0.09, 4.1, '#6e88a0', '#8ea4b8');
  mist(174, 4, 7);

  // torii gate far away
  const tx = 246, tb = 190, tt = 152;
  kit.rect(c, tx - 12, tt, 3, tb - tt, '#b4443a'); kit.rect(c, tx + 10, tt, 3, tb - tt, '#b4443a');
  kit.vline(c, tx - 10, tt, tb - tt, '#7c2c2c'); kit.vline(c, tx + 12, tt, tb - tt, '#7c2c2c');
  kit.rect(c, tx - 21, tt - 4, 44, 3, '#b4443a'); kit.rect(c, tx - 23, tt - 6, 3, 2, '#b4443a'); kit.rect(c, tx + 22, tt - 6, 3, 2, '#b4443a');
  kit.rect(c, tx - 19, tt - 1, 40, 2, '#2a2a30');
  kit.rect(c, tx - 16, tt + 8, 34, 2, '#b4443a'); kit.rect(c, tx - 1, tt - 1, 3, 9, '#7c2c2c');
  // dark forest line and meadow
  for (let x = 0; x < W; x++) {
    const h = 190 - Math.round(4 * Math.sin(x * 0.19) + 3 * Math.sin(x * 0.53 + 1) + 2 * Math.sin(x * 1.3));
    kit.rect(c, x, h, 1, 80, '#42624c');
    if (th(x, h) < 0.5) px(c, x, h, '#5c8060');
    if (th(x, h + 1) < 0.25) px(c, x, h + 1, '#5c8060');
  }
  kit.vgradient(c, 0, 194, W, 76, ['#6a8a50', '#52743f', '#3e5c32'], 0.5);
  kit.speckle(c, 0, 194, W, 20, '#f4a8c0', 50, 9); kit.speckle(c, 0, 194, W, 40, '#86a860', 80, 10);
  // cherry trees: small distant ones then big ones in front
  cherry(kit, c, 205, 190, 0.6, 71); cherry(kit, c, 300, 188, 0.55, 72); cherry(kit, c, 52, 198, 1, 73); cherry(kit, c, 150, 200, 0.85, 74); cherry(kit, c, 448, 198, 1, 75); cherry(kit, c, 515, 196, 0.8, 76);
  // flock of birds
  const bird = (x, y) => { c.fillStyle = '#2e2e46'; for (const [dx, dy] of [[0, 2], [1, 1], [2, 0], [3, 1], [4, 1], [5, 0], [6, 1], [7, 2]]) c.fillRect(x + dx, y + dy, 1, 1); };
  [[262, 84], [274, 90], [250, 91], [288, 80], [238, 100], [304, 96], [279, 104], [322, 88]].forEach(([x, y], i) => bird(x, y + (i % 2)));
  return L;
}

// ------------------------------------------------------------------ mid
function paper(kit, c, x0, y0, x1, y1) {
  for (let y = y0; y < y1; y++) kit.dither(c, x0, y, x1 - x0, 1, '#f8eed4', '#dccba0', ((y - y0) / (y1 - y0)) * 0.7);
}
function shoji(kit, c, x0, y0, x1, y1, step = 17) {
  paper(kit, c, x0, y0, x1, y1);
  over(c, x0, y0, x1 - x0, 60, '#f4d8d0', 0.1);
  for (let x = x0 + step; x < x1 - 2; x += step) { kit.vline(c, x, y0, y1 - y0, '#6a4a2c'); kit.vline(c, x + 1, y0, y1 - y0, '#fff6dc'); }
  for (let y = y0 + 25; y < y1 - 2; y += 25) { kit.hline(c, x0, y, x1 - x0, '#6a4a2c'); kit.hline(c, x0, y + 1, x1 - x0, '#fff6dc'); }
  kit.rect(c, x0, y0, x1 - x0, 3, '#4a2e1a'); kit.rect(c, x0, y1 - 3, x1 - x0, 3, '#4a2e1a');
  kit.rect(c, x0, y0, 3, y1 - y0, '#4a2e1a'); kit.rect(c, x1 - 3, y0, 3, y1 - y0, '#4a2e1a');
  kit.hline(c, x0 + 3, y0 + 3, x1 - x0 - 6, '#2a190e');
}
function lantern(kit, c, cx, y) {
  kit.glow(c, cx, y + 14, 32, '#ffb860', 0.35, 6);
  kit.vline(c, cx, 48, y - 48, '#2a190e');
  kit.rect(c, cx - 5, y, 10, 3, '#2a190e');
  kit.ellipse(c, cx, y + 14, 9, 11, '#c8541c'); kit.ellipse(c, cx, y + 14, 7, 9, '#f0a040'); kit.ellipse(c, cx - 1, y + 13, 4, 6, '#ffe090');
  for (const o of [8, 14, 20]) kit.hline(c, cx - 7, y + o, 15, '#8c3410');
  kit.rect(c, cx - 5, y + 25, 10, 3, '#2a190e'); kit.vline(c, cx, y + 28, 7, '#c02818'); kit.vline(c, cx + 1, y + 28, 5, '#c02818');
}
function scroll(kit, c, cx, y, w, h, seed) {
  const r = kit.seeded(seed), hw = w >> 1;
  kit.vline(c, cx, y - 6, 6, '#2a190e');
  kit.rect(c, cx - hw - 2, y, w + 4, 3, '#2a190e'); kit.rect(c, cx - hw - 3, y, 2, 3, '#e8b848'); kit.rect(c, cx + hw + 2, y, 2, 3, '#e8b848');
  kit.rect(c, cx - hw, y + 3, w, h - 6, '#7c1a14');
  kit.rect(c, cx - hw + 3, y + 7, w - 6, h - 14, '#e8d8b0');
  over(c, cx - hw + 3, y + 7, w - 6, h - 14, '#cdb98c', 0.25);
  const n = Math.floor((h - 26) / 11);
  for (let k = 0; k < n; k++) {
    const yy = y + 12 + k * 11;
    kit.rect(c, cx - 4 + Math.floor(r() * 3), yy, 4 + Math.floor(r() * 5), 3, '#1a1210');
    kit.rect(c, cx - 2 + Math.floor(r() * 4), yy + 3, 2 + Math.floor(r() * 2), 6, '#1a1210');
    if (r() < 0.5) kit.rect(c, cx - 6, yy + 5, 3, 1, '#1a1210');
  }
  kit.rect(c, cx + 2, y + h - 18, 4, 4, '#c02818');
  kit.rect(c, cx - hw, y + h - 3, w, 3, '#2a190e');
}
function pillar(kit, c, x, w) {
  kit.planks(c, x, 0, w, 240, { vertical: true, plankH: 7, color: '#5a3a22', dark: '#3e2616', light: '#7a5030', seed: x + 3 });
  kit.vline(c, x, 0, 240, '#8a6038'); kit.vline(c, x + 1, 0, 240, '#7a5030');
  kit.vline(c, x + w - 1, 0, 240, '#1c120a'); kit.vline(c, x + w - 2, 0, 240, '#2a190e');
  kit.rect(c, x - 3, 48, w + 6, 6, '#2a190e'); kit.hline(c, x - 3, 48, w + 6, '#7a5030');
  kit.rect(c, x - 1, 226, w + 2, 14, '#6e665c'); kit.hline(c, x - 1, 226, w + 2, '#9a9288'); kit.hline(c, x - 1, 239, w + 2, '#3a342e');
}

function buildMid(kit) {
  const L = kit.layer(0.5), c = L.ctx, W = L.w;
  const r = kit.seeded(77);
  // roof tiles
  kit.rect(c, 0, 0, W, 48, '#3c4456');
  for (let row = 0; row < 5; row++) {
    const off = (row % 2) * 5;
    for (let x = -10 + off; x < W; x += 10) {
      kit.rect(c, x, row * 6, 9, 5, row < 2 ? '#323a4a' : '#3c4456');
      kit.hline(c, x, row * 6, 9, '#59627c'); kit.hline(c, x, row * 6 + 4, 9, '#232834');
    }
    kit.hline(c, 0, row * 6 + 5, W, '#1c202a');
  }
  kit.speckle(c, 0, 0, W, 30, '#4e7a50', 40, 3);
  // eave end tiles
  kit.rect(c, 0, 30, W, 6, '#232834');
  for (let x = 0; x < W; x += 10) {
    kit.rect(c, x, 30, 9, 5, '#4a5470'); kit.hline(c, x, 30, 9, '#6a7494'); kit.rect(c, x + 3, 31, 3, 3, '#8a94b0'); kit.hline(c, x, 35, 9, '#14161c');
  }
  // beam below roof with cast shadow
  kit.rect(c, 0, 36, W, 12, '#3e2616');
  for (let i = 0; i < 7; i++) kit.dither(c, 0, 36 + i, W, 1, '#150c06', '#3e2616', i / 6);
  kit.hline(c, 0, 47, W, '#7a5030');

  // bay 0: plaster wall, kamidana shelf and scrolls (x 14..150)
  kit.vgradient(c, 14, 48, 136, 148, ['#d0bc96', '#c4b08a', '#b8a47e'], 0.5);
  kit.speckle(c, 14, 48, 136, 148, '#a89470', 90, 21); kit.speckle(c, 14, 48, 136, 148, '#e0d0ac', 60, 22);
  kit.rect(c, 14, 108, 136, 3, '#3e2616'); kit.hline(c, 14, 108, 136, '#7a5030');
  // shimenawa rope with paper shide
  for (let x = 48; x < 118; x += 2) {
    const y = 54 + Math.round(Math.sin((x - 48) / 70 * Math.PI) * 3);
    kit.rect(c, x, y, 2, 2, (x >> 1) % 2 ? '#d8c890' : '#a89860');
  }
  for (const sx of [58, 82, 106]) {
    const sy = 58 + Math.round(Math.sin((sx - 48) / 70 * Math.PI) * 3);
    kit.rect(c, sx, sy, 3, 5, '#fafafa'); kit.rect(c, sx + 2, sy + 5, 3, 5, '#fafafa'); kit.rect(c, sx, sy + 10, 3, 4, '#e0e0ea');
  }
  kit.glow(c, 82, 78, 30, '#ffe8b0', 0.18, 4);
  // kamidana
  kit.polygon(c, [[60, 71], [104, 71], [97, 62], [67, 62]], '#3c3430'); kit.hline(c, 67, 62, 31, '#6a6460'); kit.hline(c, 60, 71, 45, '#1c1814');
  kit.rect(c, 66, 72, 32, 14, '#a07848'); over(c, 66, 72, 32, 14, '#6a4a2a', 0.3);
  kit.rect(c, 76, 74, 12, 12, '#2a190e'); kit.rect(c, 77, 75, 4, 11, '#5a3a22'); kit.rect(c, 83, 75, 4, 11, '#5a3a22');
  kit.rect(c, 52, 76, 6, 10, '#e8e8f0'); kit.rect(c, 54, 73, 2, 3, '#e8e8f0'); kit.rect(c, 52, 80, 6, 3, '#c02818');
  kit.rect(c, 106, 76, 6, 10, '#dcd0b0'); kit.rect(c, 108, 73, 2, 3, '#dcd0b0'); kit.rect(c, 106, 80, 6, 3, '#2a5aa0');
  kit.rect(c, 46, 86, 72, 4, '#2a190e'); kit.hline(c, 46, 86, 72, '#7a5030');
  kit.rect(c, 52, 90, 3, 7, '#2a190e'); kit.rect(c, 109, 90, 3, 7, '#2a190e');
  scroll(kit, c, 82, 116, 30, 78, 5);
  scroll(kit, c, 38, 118, 20, 62, 6);
  // wooden kanban sign with white marks
  kit.rect(c, 120, 116, 16, 64, '#6a4426'); kit.rect(c, 122, 118, 12, 60, '#8a6038');
  for (let k = 0; k < 5; k++) { kit.rect(c, 125 + (k % 2), 122 + k * 11, 5, 2, '#f0e0c0'); kit.rect(c, 127, 124 + k * 11, 2, 6, '#f0e0c0'); }

  // bay 1: half open shoji (x 164..300)
  shoji(kit, c, 164, 50, 238, 196, 18);
  kit.rect(c, 236, 48, 5, 150, '#3e2616'); kit.vline(c, 236, 48, 150, '#7a5030');
  kit.rect(c, 241, 48, 59, 3, '#150c06');
  // bay 3: closed shoji (x 464..586) with two panels
  shoji(kit, c, 464, 50, 528, 196, 16); shoji(kit, c, 524, 50, 586, 196, 16);
  kit.rect(c, 523, 48, 5, 150, '#3e2616'); kit.vline(c, 523, 48, 150, '#7a5030');
  // bay 2: open view, sill and rack
  kit.rect(c, 314, 48, 136, 3, '#150c06');
  // lower rail and wainscot
  kit.rect(c, 14, 196, W - 14, 6, '#3e2616'); kit.hline(c, 14, 196, W - 14, '#7a5030'); kit.hline(c, 14, 201, W - 14, '#150c06');
  kit.planks(c, 0, 202, W, 38, { plankH: 6, color: '#4a2e1a', dark: '#2e1a0e', light: '#6a4426', seed: 9 });
  for (let i = 0; i < 6; i++) over(c, 0, 202 + i * 2, W, 2, '#1c120a', 0.35 - i * 0.05);

  // weapon rack in front of open bay
  const rx = 336;
  const staffs = [[348, -1], [362, 1], [376, 0], [390, 1], [404, -1], [418, 0]];
  for (const [sx, lean] of staffs) {
    kit.line(c, sx, 238, sx + lean, 132, '#b08850'); kit.line(c, sx + 1, 238, sx + 1 + lean, 132, '#c8a068'); kit.line(c, sx + 2, 238, sx + 2 + lean, 132, '#6a4a2a');
    kit.rect(c, sx + lean, 132, 3, 2, '#2a190e');
  }
  kit.rect(c, rx - 2, 128, 6, 112, '#3e2616'); kit.vline(c, rx - 2, 128, 112, '#7a5030');
  kit.rect(c, rx + 88, 128, 6, 112, '#3e2616'); kit.vline(c, rx + 88, 128, 112, '#7a5030');
  kit.rect(c, rx - 4, 126, 10, 3, '#2a190e'); kit.rect(c, rx + 86, 126, 10, 3, '#2a190e');
  kit.rect(c, rx - 3, 160, 98, 4, '#5a3a22'); kit.hline(c, rx - 3, 160, 98, '#8a6038'); kit.hline(c, rx - 3, 163, 98, '#1c120a');
  kit.rect(c, rx - 3, 182, 98, 4, '#5a3a22'); kit.hline(c, rx - 3, 182, 98, '#8a6038'); kit.hline(c, rx - 3, 185, 98, '#1c120a');
  kit.rect(c, rx - 6, 236, 14, 4, '#2a190e'); kit.rect(c, rx + 84, 236, 14, 4, '#2a190e');
  // bokken lying on the bars
  kit.rect(c, rx + 6, 156, 66, 3, '#c8a068'); kit.hline(c, rx + 6, 156, 66, '#e0c088'); kit.rect(c, rx + 60, 156, 16, 3, '#2a190e'); kit.rect(c, rx + 56, 155, 2, 5, '#e8b848');
  kit.rect(c, rx + 12, 178, 66, 3, '#c8a068'); kit.hline(c, rx + 12, 178, 66, '#e0c088'); kit.rect(c, rx + 4, 178, 16, 3, '#2a190e'); kit.rect(c, rx + 20, 177, 2, 5, '#e8b848');

  // pillars
  for (const px0 of [0, 150, 300, 450, 586]) pillar(kit, c, px0, 14);
  // red banners (the bottom edge is animated in the overlay)
  for (const b of BANNERS) {
    const w = 16, bodyEnd = 48 + b.len - 6;
    kit.rect(c, b.x - 2, 48, w + 4, 3, '#2a190e'); kit.rect(c, b.x - 3, 48, 1, 3, '#e8b848'); kit.rect(c, b.x + w + 2, 48, 1, 3, '#e8b848');
    kit.rect(c, b.x, 51, w, bodyEnd - 51, '#b02820');
    kit.vline(c, b.x + 2, 51, bodyEnd - 51, '#d04030'); kit.vline(c, b.x + w - 1, 51, bodyEnd - 51, '#7c1a14'); kit.vline(c, b.x + w - 2, 51, bodyEnd - 51, '#7c1a14');
    over(c, b.x, 51, w, bodyEnd - 51, '#7c1a14', 0.12);
    const cx = b.x + 8;
    for (let k = 0; k < 3; k++) { const yy = 60 + k * 14; kit.rect(c, cx - 4, yy, 8, 2, '#f0e0c0'); kit.rect(c, cx - 1, yy, 2, 9, '#f0e0c0'); kit.rect(c, cx - 4 + (k % 2) * 4, yy + 5, 4, 2, '#f0e0c0'); }
    kit.hline(c, b.x, bodyEnd - 2, w, '#e8b848');
  }
  // lanterns with warm glow
  for (const l of LANTERNS) lantern(kit, c, l.x, l.y);
  // dust and age on the plaster and wood
  kit.speckle(c, 0, 202, W, 38, '#8a6038', 60, 31);
  return L;
}

// ------------------------------------------------------------------ near
function buildNear(kit) {
  const L = kit.layer(1.0), c = L.ctx, W = L.w;
  const r = kit.seeded(91);
  kit.perspectiveFloor(c, 0, 240, W, 270, { near: '#b87e46', far: '#8a5a30', line: '#4a2c14', light: '#d09a5a', rows: 5, cols: 24, converge: 0.3, vanishX: W / 2 });
  // wood grain
  for (let i = 0; i < 160; i++) {
    const y = 242 + Math.floor(r() * 28), x = Math.floor(r() * W), len = 6 + Math.floor(r() * 18);
    kit.hline(c, x, y, len, r() < 0.5 ? '#6e4624' : '#d0a064');
  }
  // sunlight patches from the open bays
  for (const x of [60, 210, 380, 520, 650]) over(c, x, 244, 60, 24, '#f0c078', 0.28);
  // dark edge beam
  kit.rect(c, 0, 236, W, 4, '#3a2414'); kit.hline(c, 0, 236, W, '#6a4426'); kit.hline(c, 0, 239, W, '#1a0f08');
  over(c, 0, 241, W, 3, '#1a0f08', 0.4);
  // taiko drum (left side)
  kit.rect(c, 10, 262, 12, 6, '#2a190e'); kit.rect(c, 50, 262, 12, 6, '#2a190e'); kit.rect(c, 14, 258, 44, 5, '#3e2616');
  kit.disc(c, 36, 247, 19, '#5a2a1a'); kit.disc(c, 36, 247, 17, '#7a3c22');
  kit.disc(c, 36, 247, 14, '#e8d8b0'); over(c, 22, 233, 28, 28, '#c4b080', 0.3);
  kit.disc(c, 36, 247, 4, '#c8b888');
  for (let a = 0; a < 16; a++) { const an = a / 16 * Math.PI * 2; kit.rect(c, 36 + Math.round(Math.cos(an) * 16), 247 + Math.round(Math.sin(an) * 16), 2, 2, '#e8b848'); }
  // drum sticks lying on the floor
  kit.line(c, 66, 266, 92, 262, '#c8a068'); kit.line(c, 66, 267, 92, 263, '#8a6038');
  // zabuton cushions
  const cushion = (x, y, col, dark) => {
    kit.rect(c, x, y, 38, 9, dark); kit.rect(c, x + 1, y, 36, 7, col); kit.hline(c, x + 2, y, 34, '#ffffff22'); over(c, x + 1, y, 36, 7, '#ffffff', 0.12);
    kit.rect(c, x, y + 8, 38, 1, '#1c0c20'); kit.rect(c, x + 4, y + 2, 2, 2, '#e8b848'); kit.rect(c, x + 32, y + 2, 2, 2, '#e8b848');
    kit.hline(c, x + 1, y + 6, 36, '#e8b848');
  };
  cushion(102, 258, '#6a3c78', '#3e2048');
  cushion(668, 256, '#a02830', '#5a1418');
  // water bucket with ladle
  kit.rect(c, 626, 250, 22, 18, '#8a5a30');
  for (let x = 628; x < 648; x += 4) kit.vline(c, x, 250, 18, '#6a4320');
  kit.vline(c, 626, 250, 18, '#b88850'); kit.vline(c, 647, 250, 18, '#4a2c14');
  kit.rect(c, 626, 254, 22, 2, '#2a190e'); kit.rect(c, 626, 262, 22, 2, '#2a190e');
  kit.ellipse(c, 637, 250, 11, 2, '#3a2414'); kit.ellipse(c, 637, 250, 9, 1, '#6aa8d8'); kit.hline(c, 632, 250, 4, '#b8dcf0');
  kit.line(c, 626, 250, 632, 242, '#5a3a22'); kit.line(c, 648, 250, 642, 242, '#5a3a22'); kit.hline(c, 632, 241, 11, '#5a3a22');
  kit.line(c, 630, 248, 656, 256, '#c8a068'); kit.rect(c, 656, 255, 4, 4, '#c8a068');
  return L;
}

// ------------------------------------------------------------------ stage
export const stage = defineStage({
  id: 'dojo',
  name: { en: 'MOUNTAIN DOJO', es: 'DOJO DE LA MONTAÑA' },
  build(kit) { return [buildFar(kit), buildMid(kit), buildNear(kit)]; },
  overlay(ctx, camX, frame) {
    const mx = Math.round(camX * 0.5);
    // banner sway: redraw the swallow-tail bottom with a horizontal offset
    ctx.fillStyle = '#b02820';
    for (let bi = 0; bi < BANNERS.length; bi++) {
      const b = BANNERS[bi], y0 = 48 + b.len - 6, x = b.x - mx;
      const sw = Math.sin(frame * 0.06 + bi * 2);
      for (let i = 0; i < 5; i++) ctx.fillRect(x + Math.round(sw * (i + 1) * 0.5), y0 + i, 16, 1);
      const d = Math.round(sw * 3);
      ctx.fillRect(x + d, y0 + 5, 6, 1); ctx.fillRect(x + d + 10, y0 + 5, 6, 1);
    }
    // lantern flicker
    for (let i = 0; i < LANTERNS.length; i++) {
      const l = LANTERNS[i], x = l.x - mx;
      const a = 0.14 + 0.1 * Math.sin(frame * 0.23 + i * 1.7) * Math.sin(frame * 0.071 + i);
      ctx.globalAlpha = Math.max(0, a); ctx.fillStyle = '#ffd890';
      ctx.fillRect(x - 6, l.y + 5, 13, 18);
      ctx.globalAlpha = Math.max(0, a * 0.5); ctx.fillStyle = '#ffb860';
      ctx.fillRect(x - 12, l.y + 2, 25, 24);
    }
    ctx.globalAlpha = 1;
    // cherry petals drifting down and to the right
    for (let i = 0; i < 16; i++) {
      const sp = 0.35 + (i % 4) * 0.12;
      const x = ((i * 83 + frame * (0.45 + (i % 3) * 0.2) + Math.sin(frame * 0.04 + i) * 8) % 500 + 500) % 500 - 10;
      const y = (i * 37 + frame * sp * 1.1) % 250;
      ctx.fillStyle = PETAL_COLORS[i % 3];
      if ((i + (frame >> 4)) % 2) ctx.fillRect(Math.round(x), Math.round(y), 2, 1); else ctx.fillRect(Math.round(x), Math.round(y), 1, 2);
    }
  },
});
