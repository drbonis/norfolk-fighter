// NIGHT STREET: rainy night in a rough city neighbourhood (JAX's stage).
import { defineStage } from '../stagekit.js';

const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

// Neon signs on the mid layer (world coords of the mid layer, speed 0.5).
const SIGNS = [
  { id: 'bar', text: 'BAR', x: 206, y: 122, w: 32, h: 17, color: '#ff3d9a', back: '#2a0a24' },
  { id: 'pawn', text: 'LOAN', x: 318, y: 118, w: 42, h: 17, color: '#ffb030', back: '#2a1a08' },
  { id: 'noodle', text: 'NOODLES', x: 410, y: 126, w: 64, h: 17, color: '#38e8ff', back: '#08202a' },
];
const LIGHT_X = 498; // traffic light lens x (mid layer)
const MANHOLE = { x: 360, y: 250 }; // near layer

// 3x5 pixel font for the neon signs
const GLYPH = {
  A: '010101111101101', B: '110101110101110', R: '110101110101101', P: '110101110100100',
  W: '101101101111101', N: '111101101101101', O: '010101101101010', D: '110101101101110',
  L: '100100100100111', E: '111100110100111', S: '011100010001110',
};
function text(ctx, str, x, y, s, color) {
  ctx.fillStyle = color;
  for (let k = 0; k < str.length; k++) {
    const g = GLYPH[str[k]];
    for (let i = 0; i < 15; i++) if (g[i] === '1') ctx.fillRect(x + k * 4 * s + (i % 3) * s, y + Math.floor(i / 3) * s, s, s);
  }
}
function px(ctx, x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
// Dithered translucent light cone (single pixels, no alpha)
function lightCone(ctx, hx, y0, y1, halfW, color, maxLevel) {
  ctx.fillStyle = color;
  for (let y = y0; y <= y1; y++) {
    const t = (y - y0) / (y1 - y0), hw = 3 + Math.round(halfW * t);
    for (let x = hx - hw; x <= hx + hw; x++) {
      const d = Math.abs(x - hx) / hw, lvl = maxLevel * (1 - d * d) * (1 - t * 0.5);
      if (BAYER[y & 3][x & 3] < lvl * 16) ctx.fillRect(x, y, 1, 1);
    }
  }
}
function ditherEllipse(ctx, cx, cy, rx, ry, color, level) {
  ctx.fillStyle = color;
  for (let y = -ry; y <= ry; y++) {
    const w = Math.floor(rx * Math.sqrt(1 - (y * y) / (ry * ry)));
    for (let x = -w; x <= w; x++) if (BAYER[(cy + y) & 3][(cx + x) & 3] < level * 16) ctx.fillRect(cx + x, cy + y, 1, 1);
  }
}

export const stage = defineStage({
  id: 'street',
  name: { en: 'NIGHT STREET', es: 'CALLE NOCTURNA' },
  build(kit) {
    const { rect, hline, vline, disc, ellipse, polygon, line, dither, vgradient, speckle, glow, seeded } = kit;
    const far = kit.layer(0.2), mid = kit.layer(0.5), near = kit.layer(1.0);

    // ================================================== FAR LAYER
    {
      const c = far.ctx, W = far.w, H = far.h, r = seeded(901);
      vgradient(c, 0, 0, W, 215, ['#070b24', '#111846', '#25205e', '#47287a', '#7a3c86'], 0.5);
      rect(c, 0, 215, W, H - 215, '#10142c');
      // stars
      speckle(c, 0, 0, W, 90, '#9aa4d8', 70, 5);
      speckle(c, 0, 0, W, 70, '#ffffff', 28, 6);
      for (let i = 0; i < 6; i++) {
        const sx = Math.floor(r() * W), sy = 6 + Math.floor(r() * 55);
        px(c, sx, sy, '#ffffff'); px(c, sx - 1, sy, '#b8c0f0'); px(c, sx + 1, sy, '#b8c0f0'); px(c, sx, sy - 1, '#b8c0f0'); px(c, sx, sy + 1, '#b8c0f0');
      }
      // moon
      const mx = 392, my = 52, mr = 27;
      glow(c, mx, my, 70, '#9a8ad0', 0.28, 7);
      glow(c, mx, my, 40, '#d8d0f0', 0.18, 4);
      disc(c, mx, my, mr, '#ece8d0');
      c.fillStyle = '#bcb7a0';
      for (let dy = -mr; dy <= mr; dy++) {
        const w = Math.floor(Math.sqrt(mr * mr - dy * dy));
        for (let dx = -w; dx <= w; dx++) {
          const lum = (dx * 0.6 + dy * 0.45) / mr;
          if (lum > 0.1 && BAYER[(my + dy) & 3][(mx + dx) & 3] < (lum - 0.1) * 22) c.fillRect(mx + dx, my + dy, 1, 1);
        }
      }
      for (const [dx, dy, cr] of [[-9, -8, 6], [6, -12, 4], [4, 6, 7], [-12, 8, 3], [13, -2, 3], [-2, 17, 3], [-3, -19, 2]]) {
        disc(c, mx + dx, my + dy, cr, '#b0ab94');
        disc(c, mx + dx - 1, my + dy - 1, Math.max(1, cr - 1), '#d4d0b8');
      }
      // thin clouds across the moon
      ditherEllipse(c, mx + 6, my + 8, 44, 3, '#2a2262', 0.8);
      ditherEllipse(c, mx - 26, my - 14, 30, 2, '#1c1a54', 0.7);
      ditherEllipse(c, 90, 38, 54, 3, '#1c1a54', 0.55);
      ditherEllipse(c, 220, 70, 70, 3, '#2a2262', 0.45);
      // back row of towers (hazy)
      const back = ['#1d2250', '#262a5c'];
      for (let x = -10; x < W;) {
        const w = 22 + Math.floor(r() * 26), top = 36 + Math.floor(r() * 56);
        rect(c, x, top, w, H - top, back[0]);
        rect(c, x + w - 4, top, 4, H - top, back[1]);
        hline(c, x, top, w, '#30346a');
        if (r() < 0.4) { rect(c, x + 5, top - 9, 2, 9, back[0]); px(c, x + 5, top - 10, '#ff3030'); }
        kit.windows(c, x + 3, top + 6, Math.max(1, Math.floor((w - 6) / 6)), 9, { cw: 3, ch: 3, gx: 3, gy: 5, lit: '#c8a860', dim: '#4a4068', dark: '#181c44', litChance: 0.22, seed: 100 + x });
        x += w + Math.floor(r() * 4);
      }
      // elevated train line
      const by = 78;
      rect(c, 0, by, W, 5, '#0a0d20');
      hline(c, 0, by, W, '#34386a');
      hline(c, 0, by + 5, W, '#06081a');
      for (let x = 0; x < W; x += 12) { line(c, x, by + 6, x + 6, by + 15, '#0a0d20'); line(c, x + 12, by + 6, x + 6, by + 15, '#0a0d20'); }
      hline(c, 0, by + 15, W, '#0a0d20');
      for (let x = 20; x < W; x += 72) { rect(c, x, by + 15, 6, 190, '#0a0d20'); rect(c, x - 3, by + 15, 12, 3, '#0a0d20'); vline(c, x + 1, by + 18, 190, '#181c3c'); }
      // train
      for (let k = 0; k < 4; k++) {
        const tx = 120 + k * 46;
        rect(c, tx, by - 16, 44, 15, '#2c3050');
        hline(c, tx, by - 16, 44, '#4a5088');
        rect(c, tx, by - 4, 44, 2, '#7a2030');
        for (let w = 0; w < 6; w++) rect(c, tx + 3 + w * 7, by - 13, 5, 6, w % 4 === 3 ? '#8a7a50' : '#f4d27a');
        rect(c, tx + 40, by - 9, 4, 2, '#0a0d20');
      }
      px(c, 118, by - 8, '#fff2c0'); px(c, 118, by - 7, '#fff2c0'); // headlight
      // front row of towers
      const fr = ['#10142c', '#181c3a'];
      for (let x = -6; x < W;) {
        const w = 26 + Math.floor(r() * 30), top = 74 + Math.floor(r() * 50);
        rect(c, x, top, w, H - top, fr[0]);
        rect(c, x, top, 2, H - top, fr[1]);
        hline(c, x, top, w, '#262c58');
        if (r() < 0.5) { rect(c, x + 4, top - 5, w - 8, 5, fr[0]); }
        if (r() < 0.4) { rect(c, x + w - 8, top - 12, 1, 12, fr[0]); px(c, x + w - 8, top - 13, '#ff3030'); }
        const cols = Math.max(1, Math.floor((w - 6) / 8)), rows = Math.min(10, Math.floor((190 - top) / 9));
        kit.windows(c, x + 4, top + 6, cols, rows, { cw: 4, ch: 5, gx: 4, gy: 4, lit: '#f4d27a', dim: '#7a5a2c', dark: '#171b38', litChance: 0.38, seed: 300 + x });
        x += w + Math.floor(r() * 5);
      }
    }

    // ================================================== MID LAYER
    {
      const c = mid.ctx, FOOT = 214;
      // ---- helpers
      const rWin = seeded(77);
      function upperWindows(x, w, top, bottom, o = {}) {
        const ww = 9, wh = 13, gx = 9, gy = 10, cols = Math.floor((w - 10 + gx) / (ww + gx));
        const startX = x + Math.floor((w - (cols * (ww + gx) - gx)) / 2);
        for (let wy = top + 12; wy + wh < bottom; wy += wh + gy) {
          for (let i = 0; i < cols; i++) {
            const wx = startX + i * (ww + gx), v = rWin();
            rect(c, wx - 1, wy - 1, ww + 2, wh + 2, o.frame || '#1c1a26');
            if (v < 0.4) { vgradient(c, wx, wy, ww, wh, ['#ffd57a', '#d88a40'], 0.3); if (v < 0.15) rect(c, wx, wy, 4, wh, '#a8503a'); rect(c, wx + ww / 2 | 0, wy, 1, wh, '#6a3a20'); }
            else if (v < 0.55) { rect(c, wx, wy, ww, wh, '#31405e'); rect(c, wx + 1, wy + 1, 3, 4, '#46587e'); }
            else rect(c, wx, wy, ww, wh, '#10121e');
            hline(c, wx - 2, wy + wh + 1, ww + 4, o.sill || '#7a6a70');
          }
        }
      }
      function fireEscape(x, y0, floors, w = 28) {
        const dk = '#0e0e18', lt = '#2a2c40', step = 23;
        for (let f = 0; f < floors; f++) {
          const y = y0 + f * step;
          rect(c, x, y, w, 2, dk); hline(c, x, y, w, lt);
          hline(c, x, y - 7, w, dk);
          for (let i = 0; i <= w; i += 4) vline(c, x + i, y - 7, 7, dk);
          if (f < floors - 1) { const sx = f % 2 ? x + w - 6 : x + 3; line(c, sx, y + 2, f % 2 ? x + 3 : x + w - 6, y + step, dk); line(c, sx + 1, y + 2, (f % 2 ? x + 3 : x + w - 6) + 1, y + step, dk); }
        }
        const yb = y0 + (floors - 1) * step;
        for (let i = 0; i < 4; i++) hline(c, x + 5, yb + 6 + i * 5, 6, dk);
        vline(c, x + 5, yb + 2, 24, dk); vline(c, x + 10, yb + 2, 24, dk);
      }
      function cornice(x, w, top, col) {
        rect(c, x - 2, top - 4, w + 4, 5, col); hline(c, x - 2, top - 4, w + 4, '#6a5a70'); hline(c, x - 2, top + 1, w + 4, '#14101a');
      }
      function shutter(x, y, w, h) {
        rect(c, x - 1, y - 1, w + 2, h + 1, '#1c1e2a');
        for (let yy = y; yy < y + h; yy += 3) { hline(c, x, yy, w, '#6a7088'); hline(c, x, yy + 1, w, '#4a5068'); hline(c, x, yy + 2, w, '#343850'); }
        rect(c, x + w / 2 - 3 | 0, y + h - 4, 6, 3, '#20222e');
      }
      function awning(x, y, w, c1, c2, h = 10) {
        for (let i = 0; i < w; i += 6) {
          const col = (i / 6) % 2 ? c2 : c1;
          polygon(c, [[x + i, y], [x + i + 6, y], [x + i + 6 + 2, y + h], [x + i + 2, y + h]], col);
        }
        hline(c, x, y, w, '#10101a');
        for (let i = 0; i < w; i += 6) px(c, x + i + 3, y + h + 1, '#10101a');
        hline(c, x + 2, y + h + 1, w, 'rgba(0,0,0,0.4)');
      }
      function tag(x, y, col, seed) {
        const r = seeded(seed); let px0 = x, py0 = y;
        for (let i = 0; i < 9; i++) {
          const nx = x + i * 5 + Math.floor(r() * 3), ny = y + Math.floor(r() * 14) - (i % 2 ? 0 : 6);
          line(c, px0, py0, nx, ny, col); line(c, px0, py0 + 1, nx, ny + 1, col); line(c, px0 + 1, py0, nx + 1, ny, col);
          px0 = nx; py0 = ny;
        }
        line(c, x - 2, y + 10, x + 46, y + 12, col);
        for (let i = 0; i < 3; i++) vline(c, x + 8 + i * 14, y + 12, 3 + i * 2, col);
      }
      function trashCan(x, y) {
        rect(c, x, y - 17, 13, 17, '#4a4e60'); rect(c, x, y - 17, 3, 17, '#6a6e84'); rect(c, x + 10, y - 17, 3, 17, '#343848');
        for (let i = 0; i < 3; i++) vline(c, x + 4 + i * 2, y - 14, 12, '#343848');
        rect(c, x - 1, y - 20, 15, 3, '#6a6e84'); hline(c, x - 1, y - 20, 15, '#8a8ea4'); rect(c, x + 5, y - 22, 3, 2, '#343848');
        px(c, x + 2, y - 8, '#2a2c3c'); px(c, x + 3, y - 9, '#2a2c3c');
        ellipse(c, x + 7, y + 1, 8, 2, '#12121c');
      }

      // ---- buildings
      const B = [
        { x: 0, w: 122, top: 96, t: 'brick', col: ['#5a2e34', '#3a1e26', '#47242c', '#74404a'] },
        { x: 175, w: 115, top: 112, t: 'conc', col: ['#3a3d5c', '#2c2e48'] },
        { x: 290, w: 110, top: 86, t: 'brick', col: ['#4a3a30', '#2e231e', '#3a2c26', '#64503e'] },
        { x: 400, w: 100, top: 108, t: 'conc', col: ['#2c4650', '#203540'] },
        { x: 500, w: 100, top: 94, t: 'brick', col: ['#5a2e34', '#3a1e26', '#47242c', '#74404a'] },
      ];
      B.forEach((b, i) => {
        if (b.t === 'brick') {
          kit.brickWall(c, b.x, b.top, b.w, FOOT - b.top, { bw: 10, bh: 5, brick: b.col[0], mortar: b.col[1], dark: b.col[2], light: b.col[3], seed: 40 + i });
        } else {
          rect(c, b.x, b.top, b.w, FOOT - b.top, b.col[0]);
          for (let x = b.x + 8; x < b.x + b.w; x += 26) { vline(c, x, b.top, FOOT - b.top, b.col[1]); vline(c, x + 1, b.top, FOOT - b.top, '#ffffff10'); }
          for (let y = b.top + 20; y < FOOT; y += 40) hline(c, b.x, y, b.w, b.col[1]);
          speckle(c, b.x, b.top, b.w, FOOT - b.top, b.col[1], 90, 61 + i);
          // rain stains
          for (let k = 0; k < 6; k++) vline(c, b.x + 6 + k * 19 + (k * 7) % 5, b.top + 4, 20 + (k * 13) % 30, b.col[1]);
        }
        // top shading
        for (let k = 0; k < 3; k++) dither(c, b.x, b.top + k * 3, b.w, 3, b.col[0], b.col[1], 0.7 - k * 0.3);
        // dark edge
        vline(c, b.x, b.top, FOOT - b.top, '#120e18'); vline(c, b.x + b.w - 1, b.top, FOOT - b.top, '#120e18');
        cornice(b.x, b.w, b.top, b.t === 'brick' ? '#34262e' : '#262a40');
        // upper floor windows; shop floor starts at 150
        upperWindows(b.x, b.w, b.top, 148);
        // shop-front base trim
        rect(c, b.x, 146, b.w, 3, '#1a1622'); hline(c, b.x, 146, b.w, '#4a3e4a');
        rect(c, b.x, 206, b.w, 8, '#1e1a26'); hline(c, b.x, 206, b.w, '#3a3244');
      });
      // rooftop details
      // water tower on B3
      rect(c, 300, 62, 2, 22, '#1a1620'); rect(c, 328, 62, 2, 22, '#1a1620'); line(c, 302, 66, 328, 80, '#1a1620'); line(c, 328, 66, 302, 80, '#1a1620');
      rect(c, 296, 40, 38, 24, '#3a2a24'); for (let i = 0; i < 6; i++) vline(c, 300 + i * 6, 40, 24, '#2a1c18');
      hline(c, 296, 40, 38, '#6a4a3a'); hline(c, 296, 48, 38, '#1c120e'); hline(c, 296, 56, 38, '#1c120e');
      polygon(c, [[294, 40], [336, 40], [315, 28]], '#2a1c18'); hline(c, 296, 41, 38, '#5a3a2e');
      // AC units, antenna, chimney
      rect(c, 14, 84, 18, 12, '#2e3040'); hline(c, 14, 84, 18, '#50546c'); for (let i = 0; i < 4; i++) hline(c, 16, 87 + i * 2, 14, '#1c1e2c');
      rect(c, 70, 76, 2, 20, '#14101a'); hline(c, 62, 80, 18, '#14101a'); hline(c, 65, 85, 12, '#14101a'); px(c, 71, 75, '#ff3030');
      rect(c, 206, 100, 14, 12, '#1c2038'); rect(c, 240, 98, 8, 14, '#2a2c44');
      rect(c, 450, 96, 18, 12, '#1c3038'); for (let i = 0; i < 4; i++) hline(c, 452, 99 + i * 2, 14, '#10222a');
      rect(c, 556, 80, 10, 14, '#34202a'); hline(c, 555, 80, 12, '#5a3a44');
      for (let x = 505; x < 598; x += 16) { px(c, x, 91, '#e8e8f0'); } // pigeons/ lights
      // dividing alleys: dark side walls between buildings (122-175 lot, shadows)
      rect(c, 122, 120, 3, FOOT - 120, '#120e18');
      rect(c, 172, 120, 3, FOOT - 120, '#120e18');
      // fire escapes
      fireEscape(18, 106, 2); // B1 (floors 2)
      fireEscape(560, 102, 2);
      fireEscape(95, 106, 2, 24);

      // ---- shop fronts
      // B1: steel door + shuttered shop + graffiti
      rect(c, 10, 166, 24, 40, '#14161e'); rect(c, 12, 168, 20, 38, '#383c50'); hline(c, 12, 168, 20, '#5a5f78'); rect(c, 28, 188, 2, 5, '#a8a8b0');
      rect(c, 12, 168, 20, 6, '#202432'); for (let i = 0; i < 5; i++) vline(c, 14 + i * 4, 169, 4, '#6a7088');
      shutter(46, 158, 66, 48);
      tag(50, 172, '#6aff4a', 11); tag(8, 130, '#ff3d9a', 15);
      // graffiti blob star on B1 wall
      polygon(c, [[96, 130], [100, 138], [108, 138], [102, 143], [104, 151], [96, 146], [88, 151], [90, 143], [84, 138], [92, 138]], '#38e8ff');
      polygon(c, [[96, 135], [98, 139], [102, 139], [99, 142], [100, 146], [96, 144], [92, 146], [93, 142], [90, 139], [94, 139]], '#082a38');

      // B2: bar
      rect(c, 183, 158, 22, 48, '#10101a'); vgradient(c, 185, 160, 18, 44, ['#ffb060', '#7a2c30'], 0.4);
      rect(c, 185, 160, 18, 2, '#10101a'); rect(c, 193, 160, 1, 44, '#10101a'); rect(c, 198, 184, 3, 2, '#e8d8a0');
      rect(c, 212, 164, 66, 34, '#10101a'); vgradient(c, 214, 166, 62, 30, ['#ffc070', '#a04830', '#5a2030'], 0.5);
      for (let i = 0; i < 6; i++) hline(c, 214, 168 + i * 5, 62, '#7a3828'); // blinds
      for (let i = 0; i < 3; i++) { rect(c, 222 + i * 18, 186, 8, 10, '#1a0e14'); disc(c, 226 + i * 18, 184, 3, '#1a0e14'); } // patrons silhouettes
      rect(c, 212, 198, 66, 3, '#2a2230'); hline(c, 212, 198, 66, '#4a4058');
      awning(180, 150, 100, '#a82a3a', '#e8d8c8', 9);
      // wall posters
      rect(c, 262, 122, 14, 20, '#d8d0b0'); rect(c, 264, 125, 10, 6, '#a82a3a'); hline(c, 264, 134, 10, '#555'); hline(c, 264, 137, 8, '#555');
      rect(c, 252, 128, 8, 12, '#a8c0d8'); hline(c, 253, 132, 6, '#556');

      // B3: pawn shop
      rect(c, 302, 160, 56, 44, '#10101a'); vgradient(c, 304, 162, 52, 40, ['#4a4458', '#2a2838'], 0.4);
      // goods: guitar, tv, watch rack
      polygon(c, [[312, 196], [318, 190], [322, 192], [320, 198], [316, 200]], '#a0522d'); rect(c, 319, 168, 2, 22, '#6a4a30'); rect(c, 318, 166, 4, 4, '#3a2a20');
      rect(c, 330, 176, 18, 14, '#1a1a22'); rect(c, 331, 177, 16, 11, '#3a6a90'); dither(c, 331, 177, 16, 11, '#3a6a90', '#7ab0d0', 0.4);
      for (let i = 0; i < 3; i++) disc(c, 308 + i * 5, 172, 1, '#ffd040');
      hline(c, 304, 192, 52, '#6a6a7a');
      for (let x = 306; x < 358; x += 5) vline(c, x, 162, 40, '#0c0c14'); // bars
      hline(c, 304, 175, 52, '#0c0c14');
      rect(c, 366, 162, 26, 44, '#10101a'); rect(c, 368, 164, 22, 40, '#2e3a50'); rect(c, 370, 166, 8, 22, '#4a5a78'); rect(c, 380, 166, 8, 22, '#4a5a78'); rect(c, 372, 190, 14, 3, '#c83a3a');
      awning(300, 150, 60, '#3a2a58', '#6a5a88', 8);
      tag(375, 128, '#ffe040', 23);

      // B4: noodle shop
      rect(c, 408, 160, 54, 44, '#10101a'); vgradient(c, 410, 162, 50, 40, ['#ffe0a0', '#e89048'], 0.4);
      rect(c, 410, 162, 50, 3, '#a02020');
      for (let i = 0; i < 4; i++) { rect(c, 414 + i * 12, 186, 8, 4, '#f0f0e0'); disc(c, 418 + i * 12, 180, 4, '#2a1a1a'); }
      rect(c, 410, 194, 50, 10, '#4a2a1a'); hline(c, 410, 194, 50, '#8a5a3a');
      // steam in window
      ditherEllipse(c, 430, 174, 8, 5, '#fff4d8', 0.5); ditherEllipse(c, 448, 172, 6, 4, '#fff4d8', 0.4);
      rect(c, 470, 162, 22, 42, '#10101a'); rect(c, 472, 164, 18, 40, '#a02a20'); rect(c, 476, 170, 10, 10, '#f0e0b0'); rect(c, 478, 172, 6, 6, '#a02a20');
      awning(404, 150, 92, '#e8742a', '#f0e8d8', 8);
      for (let i = 0; i < 4; i++) { const lx = 416 + i * 22; vline(c, lx, 143, 6, '#10101a'); }
      // lanterns
      for (let i = 0; i < 3; i++) { const lx = 420 + i * 28; glow(c, lx, 156, 12, '#ff4030', 0.3, 3); ellipse(c, lx, 156, 3, 4, '#d82a20'); hline(c, lx - 2, 153, 5, '#ffd0a0'); }

      // B5: shutter + graffiti + poster wall
      shutter(508, 160, 40, 46);
      rect(c, 552, 160, 40, 46, '#18141e'); rect(c, 554, 162, 36, 42, '#3a3050');
      tag(512, 136, '#ff7a30', 31); tag(512, 176, '#38e8ff', 37);
      // wheat-paste posters
      for (let i = 0; i < 4; i++) { rect(c, 556 + (i % 2) * 18, 120 + (i >> 1) * 0, 14, 20, i % 2 ? '#c8c0a0' : '#8aa0b8'); }

      // ---- chain-link fence in the lot (x 124..172)
      rect(c, 124, 176, 48, 2, '#6a7088');
      const fy0 = 160, fy1 = 214;
      for (let y = fy0; y < fy1; y++) for (let x = 124; x < 172; x++) if (((x + y) & 3) === 0 || ((x - y) & 3) === 0 && (x + y) % 2 === 0) { if (((x * 7 + y * 3) & 3) !== 1) px(c, x, y, '#5a607a'); }
      hline(c, 124, fy0, 48, '#8a90aa'); hline(c, 124, fy0 + 1, 48, '#3a3e54');
      for (let x = 124; x <= 172; x += 16) { rect(c, x, fy0 - 3, 2, fy1 - fy0 + 3, '#3a3e54'); px(c, x, fy0 - 3, '#8a90aa'); }
      // barbed wire
      for (let x = 124; x < 172; x += 3) { px(c, x, fy0 - 5 + (x % 2), '#8a90aa'); }
      // junk behind fence
      rect(c, 130, 200, 22, 14, '#2a2c3c'); rect(c, 134, 194, 14, 6, '#3a3c50'); disc(c, 160, 208, 5, '#1c1e2c');

      // ---- sidewalk
      rect(c, 0, FOOT, 600, 22, '#3a3c54');
      dither(c, 0, FOOT, 600, 12, '#32344c', '#44465e', 0.5);
      hline(c, 0, FOOT, 600, '#14121c'); hline(c, 0, FOOT + 1, 600, '#262838');
      for (let x = 10; x < 600; x += 30) { line(c, x, FOOT + 2, x + 4, 236, '#262838'); }
      hline(c, 0, 224, 600, '#2a2c42');
      speckle(c, 0, FOOT + 2, 600, 20, '#5a5c76', 90, 71);
      speckle(c, 0, FOOT + 2, 600, 20, '#24263a', 60, 72);

      // ---- street lamp light cones on the wall
      lightCone(c, 196, 114, 212, 58, '#c8b068', 0.38);
      lightCone(c, 382, 114, 212, 62, '#c8b068', 0.38);
      lightCone(c, 576, 114, 212, 58, '#c8b068', 0.34);

      // ---- parked car
      {
        const cx = 98, cy = 234, cw = 88;
        ellipse(c, cx + cw / 2, cy, cw / 2 + 2, 3, '#0a0a12');
        rect(c, cx, cy - 16, cw, 12, '#6a2038'); // body
        polygon(c, [[cx + 18, cy - 16], [cx + 28, cy - 28], [cx + 62, cy - 28], [cx + 74, cy - 16]], '#5a1a30'); // cabin
        polygon(c, [[cx + 22, cy - 17], [cx + 30, cy - 26], [cx + 44, cy - 26], [cx + 44, cy - 17]], '#34486a');
        polygon(c, [[cx + 47, cy - 17], [cx + 47, cy - 26], [cx + 61, cy - 26], [cx + 70, cy - 17]], '#34486a');
        dither(c, cx + 22, cy - 26, 40, 9, '#34486a', '#7aa0d0', 0.3);
        hline(c, cx, cy - 16, cw, '#a04a60'); hline(c, cx + 28, cy - 28, 34, '#a04a60');
        // reflections: neon pink and cyan on the body
        dither(c, cx + 4, cy - 14, 40, 3, '#6a2038', '#ff3d9a', 0.5);
        dither(c, cx + 50, cy - 14, 30, 3, '#6a2038', '#38e8ff', 0.4);
        hline(c, cx, cy - 8, cw, '#3a1020'); vline(c, cx + 44, cy - 15, 9, '#3a1020');
        rect(c, cx + 6, cy - 12, 6, 2, '#ffe0a0'); rect(c, cx + cw - 5, cy - 12, 5, 3, '#c83030'); // lights
        rect(c, cx + cw - 3, cy - 11, 3, 6, '#2a0a14'); rect(c, cx - 1, cy - 6, cw + 2, 3, '#1a0a12');
        for (const wx of [cx + 14, cx + 70]) { disc(c, wx, cy - 4, 6, '#0c0c14'); disc(c, wx, cy - 4, 3, '#5a5e74'); px(c, wx, cy - 4, '#10101a'); }
        // wet reflection underneath
        for (let i = 0; i < 8; i++) hline(c, cx + 4 + i, cy + 2 + (i % 2), 18 - i, '#2a1a36');
      }

      // ---- bus stop
      {
        const bx = 512;
        rect(c, bx, 168, 66, 3, '#10101a'); hline(c, bx, 168, 66, '#4a8a7a');
        rect(c, bx, 171, 2, 56, '#1a1e2c'); rect(c, bx + 64, 171, 2, 56, '#1a1e2c');
        dither(c, bx + 2, 171, 62, 38, '#1c2a40', '#3a5a7a', 0.25);
        for (let i = 0; i < 6; i++) vline(c, bx + 8 + i * 10, 172, 36, '#5a82a0');
        // lit ad panel
        rect(c, bx + 40, 176, 22, 32, '#0c0c14'); vgradient(c, bx + 41, 177, 20, 30, ['#6ac0ff', '#e04a9a'], 0.5);
        disc(c, bx + 51, 190, 5, '#f4f0e0'); rect(c, bx + 46, 197, 10, 8, '#f4f0e0');
        // bench
        rect(c, bx + 6, 208, 28, 3, '#6a4a30'); hline(c, bx + 6, 208, 28, '#9a7a50'); rect(c, bx + 8, 211, 2, 10, '#1a1e2c'); rect(c, bx + 30, 211, 2, 10, '#1a1e2c');
        // pole + sign
        rect(c, bx - 10, 150, 2, 78, '#2a2e40'); disc(c, bx - 9, 148, 7, '#1850a0'); disc(c, bx - 9, 148, 5, '#f4f0e0'); rect(c, bx - 11, 145, 4, 6, '#1850a0');
        rect(c, bx + 6, 226, 54, 3, '#10101a');
      }

      // ---- trash cans
      trashCan(76, 232); trashCan(298, 232); trashCan(494, 232);
      ellipse(c, 94, 230, 6, 3, '#2a2c3a'); ellipse(c, 96, 228, 4, 3, '#3a3c50'); // bag
      ellipse(c, 316, 231, 5, 2, '#2a2c3a');
      rect(c, 420, 228, 7, 3, '#c8c0a0'); rect(c, 432, 230, 5, 2, '#a85040'); // litter

      // ---- street lamps
      function lamp(px0, dir) {
        rect(c, px0, 120, 3, 112, '#1c2030'); vline(c, px0, 120, 112, '#3a4060');
        rect(c, px0 - 2, 224, 7, 8, '#161a28'); rect(c, px0 - 1, 214, 5, 4, '#161a28');
        const hx = px0 + dir * 16;
        hline(c, Math.min(px0, hx), 118, 16, '#1c2030'); hline(c, Math.min(px0, hx), 119, 16, '#1c2030');
        rect(c, hx - 5, 117, 11, 4, '#2a2e44'); hline(c, hx - 5, 117, 11, '#5a6080');
        rect(c, hx - 4, 121, 9, 2, '#fff4c0');
        glow(c, hx, 122, 26, '#ffe8a0', 0.35, 6); rect(c, hx - 3, 121, 7, 2, '#ffffff');
      }
      lamp(180, 1); lamp(400, -1); lamp(590, -1);

      // ---- traffic light pole
      rect(c, 499, 140, 3, 92, '#1a1e2c'); vline(c, 499, 140, 92, '#3a4060');
      rect(c, 494, 112, 13, 29, '#0e0e16'); hline(c, 494, 112, 13, '#4a4e68');
      for (let i = 0; i < 3; i++) { rect(c, LIGHT_X, 116 + i * 8, 4, 4, '#241818'); }
      rect(c, 492, 116, 2, 5, '#0e0e16'); rect(c, 507, 116, 2, 5, '#0e0e16');

      // ---- neon signs (last: glow over walls)
      for (const s of SIGNS) {
        glow(c, s.x + s.w / 2 | 0, s.y + s.h / 2 | 0, 46, s.color, 0.3, 6);
        rect(c, s.x - 1, s.y - 1, s.w + 2, s.h + 2, '#0c0a14');
        rect(c, s.x, s.y, s.w, s.h, s.back);
        // tube frame
        hline(c, s.x + 1, s.y + 1, s.w - 2, s.color); hline(c, s.x + 1, s.y + s.h - 2, s.w - 2, s.color);
        vline(c, s.x + 1, s.y + 1, s.h - 2, s.color); vline(c, s.x + s.w - 2, s.y + 1, s.h - 2, s.color);
        const tw = s.text.length * 8 - 2;
        const tx = s.x + ((s.w - tw) >> 1) + 0;
        text(c, s.text, tx, s.y + 4, 2, s.color);
        // wall brackets
        vline(c, s.x + 3, s.y - 4, 3, '#14101a'); vline(c, s.x + s.w - 4, s.y - 4, 3, '#14101a');
      }
      // pawn symbol (three balls) and cocktail glass for the bar
      for (let i = 0; i < 3; i++) { disc(c, 372 + (i - 1) * 6 + 0, 122 + (i === 1 ? 0 : 5), 2, '#ffb030'); }
      line(c, 372, 126, 372, 132, '#ffb030');
      polygon(c, [[190, 124], [200, 124], [195, 131]], '#ff3d9a'); vline(c, 195, 131, 4, '#ff3d9a'); hline(c, 192, 135, 7, '#ff3d9a');
    }

    // ================================================== NEAR LAYER
    {
      const c = near.ctx, W = near.w, r = seeded(555);
      // floor
      kit.perspectiveFloor(c, 0, 240, W, 270, { near: '#3a3e56', far: '#1c1e2c', line: '#12141e', light: '#3c4058', rows: 5, cols: 14, converge: 0.25 });
      // wet sheen bands
      for (let i = 0; i < 26; i++) {
        const y = 242 + Math.floor(r() * 27), x = Math.floor(r() * W), l = 20 + Math.floor(r() * 60);
        ctx_hline(c, x, y, l, r() < 0.5 ? '#3a4058' : '#232637');
      }
      speckle(c, 0, 241, W, 29, '#3e4258', 160, 8);
      speckle(c, 0, 241, W, 29, '#0e1018', 140, 9);
      // cracks and patches
      line(c, 150, 244, 158, 250, '#0c0e16'); line(c, 158, 250, 156, 256, '#0c0e16'); line(c, 158, 250, 166, 253, '#0c0e16');
      line(c, 470, 262, 480, 258, '#0c0e16'); line(c, 480, 258, 490, 262, '#0c0e16');
      dither(c, 250, 262, 30, 6, '#232637', '#2e3144', 0.5);
      // lane markings
      for (let x = 6; x < 540; x += 48) { rect(c, x, 255, 26, 2, '#c8a830'); hline(c, x, 255, 26, '#e8d060'); dither(c, x, 255, 26, 2, '#c8a830', '#3a3a30', 0.25); }
      // crosswalk
      for (let i = 0; i < 6; i++) {
        const x0 = 584 + i * 22;
        for (let y = 242; y < 270; y++) {
          const sk = Math.floor((y - 242) * 0.18), wdt = 12 + Math.floor((y - 242) / 6);
          for (let x = 0; x < wdt; x++) if (BAYER[y & 3][(x0 + x - sk) & 3] < 14) kit.rect(c, x0 + x - sk, y, 1, 1, y > 262 ? '#aab0c0' : '#8e94a8');
        }
      }
      // puddles reflecting neon
      const puddle = (cx, cy, rx, ry, col, col2) => {
        ellipse(c, cx, cy, rx, ry, '#171a2c');
        ditherEllipse(c, cx, cy, rx, ry, col, 0.4);
        ditherEllipse(c, cx - (rx >> 2), cy, rx >> 1, Math.max(1, ry - 1), col2 || col, 0.3);
        for (let k = -2; k <= 2; k++) { const px0 = cx + k * (rx / 3 | 0); line(c, px0, cy - ry + 1, px0 + 1, cy + ry - 1, col); }
        hline(c, cx - rx + 2, cy - ry, rx * 2 - 3, '#3a3e58');
        ctx_hline(c, cx - (rx >> 1), cy + 1, rx, '#c8d0f0');
      };
      puddle(70, 255, 28, 4, '#ff3d9a', '#ffb030');
      puddle(214, 263, 38, 5, '#38e8ff', '#ff3d9a');
      puddle(304, 247, 18, 2, '#ffb030');
      puddle(448, 259, 30, 4, '#ff3d9a', '#38e8ff');
      puddle(540, 250, 22, 3, '#38e8ff');
      puddle(668, 267, 20, 3, '#ffb030');
      // manhole
      const m = MANHOLE;
      ellipse(c, m.x, m.y, 15, 4, '#12141e'); ellipse(c, m.x, m.y, 13, 3, '#3a3d52'); ellipse(c, m.x, m.y, 11, 2, '#272a3c');
      hline(c, m.x - 9, m.y, 19, '#444860'); for (let i = -2; i <= 2; i++) { vline(c, m.x + i * 4, m.y - 1, 3, '#444860'); }
      hline(c, m.x - 12, m.y - 3, 25, '#4a4e68');
      // storm drain at curb
      for (let k = 0; k < 2; k++) { const gx = 120 + k * 380; rect(c, gx, 238, 22, 2, '#06070c'); for (let i = 0; i < 6; i++) vline(c, gx + 2 + i * 4, 238, 2, '#444860'); }
      // curb y 236..240
      rect(c, 0, 236, W, 4, '#5a5e74');
      hline(c, 0, 236, W, '#9498ae'); hline(c, 0, 237, W, '#7a7e96'); hline(c, 0, 239, W, '#1a1c28');
      for (let x = 30; x < W; x += 60) vline(c, x, 237, 2, '#3a3e54');
      speckle(c, 0, 237, W, 2, '#aab0c8', 40, 3);
      // grime and chewing gum on the sidewalk strip right above curb
      // fire hydrant
      {
        const hx = 36, hy = 238;
        ellipse(c, hx + 6, hy + 1, 9, 2, '#0a0a12');
        rect(c, hx, hy - 4, 12, 4, '#8a1818'); rect(c, hx + 1, hy - 20, 10, 16, '#c02a2a'); rect(c, hx + 1, hy - 20, 3, 16, '#e04a4a'); rect(c, hx + 9, hy - 20, 2, 16, '#801818');
        rect(c, hx - 1, hy - 23, 14, 4, '#c02a2a'); hline(c, hx - 1, hy - 23, 14, '#e86a6a'); rect(c, hx + 2, hy - 27, 8, 5, '#c02a2a'); rect(c, hx + 4, hy - 29, 4, 2, '#e04a4a');
        rect(c, hx - 4, hy - 16, 5, 6, '#a02020'); rect(c, hx + 11, hy - 16, 5, 6, '#a02020'); px(c, hx - 4, hy - 16, '#e04a4a'); rect(c, hx + 5, hy - 12, 2, 2, '#e8c040');
        hline(c, hx + 1, hy - 8, 10, '#801818');
      }
      // newspaper box
      {
        const nx = 628, ny = 238;
        ellipse(c, nx + 9, ny + 1, 12, 2, '#0a0a12');
        rect(c, nx, ny - 26, 18, 26, '#1850a0'); rect(c, nx, ny - 26, 3, 26, '#3a78d0'); rect(c, nx + 15, ny - 26, 3, 26, '#0e3070');
        rect(c, nx + 2, ny - 24, 14, 10, '#0c1c30'); rect(c, nx + 3, ny - 23, 12, 8, '#a8c8e0'); hline(c, nx + 4, ny - 20, 9, '#40586a'); hline(c, nx + 4, ny - 18, 7, '#40586a');
        rect(c, nx + 3, ny - 11, 12, 3, '#0e2850'); rect(c, nx + 6, ny - 7, 6, 2, '#c8c8d0'); rect(c, nx - 1, ny - 28, 20, 3, '#2a68b8'); hline(c, nx - 1, ny - 28, 20, '#6aa0e8');
        rect(c, nx + 2, ny - 4, 3, 4, '#0e2850'); rect(c, nx + 13, ny - 4, 3, 4, '#0e2850');
      }
      // litter on the gutter
      rect(c, 270, 243, 6, 2, '#c8c0a0'); rect(c, 392, 246, 4, 2, '#a85040'); px(c, 500, 244, '#e8e0c0');
    }
    function ctx_hline(c, x, y, w, col) { c.fillStyle = col; c.fillRect(x, y, w, 1); }

    return [far, mid, near];
  },

  overlay(ctx, camX, frame) {
    const mx = Math.round(camX * 0.5);
    // neon flicker: draw the sign backing when the sign is "off"
    const off = {
      bar: (frame % 97) < 4 || ((frame % 97) >= 8 && (frame % 97) < 10),
      noodle: (frame % 160) >= 80 && (frame % 160) < 92 && (frame % 4) < 2,
      pawn: (frame % 211) < 3,
    };
    for (const s of SIGNS) {
      if (!off[s.id]) continue;
      const sx = s.x - mx;
      if (sx > 480 || sx + s.w < 0) continue;
      ctx.fillStyle = '#16101c'; ctx.fillRect(sx, s.y, s.w, s.h);
      ctx.fillStyle = '#3a2a40'; ctx.fillRect(sx + 1, s.y + 1, s.w - 2, 1);
    }
    // traffic light: red -> green -> yellow, with a small glow
    const lx = LIGHT_X - mx;
    if (lx > -10 && lx < 490) {
      const ph = frame % 300, k = ph < 130 ? 0 : ph < 250 ? 2 : 1;
      const col = ['#ff3030', '#ffc030', '#40ff70'][k];
      ctx.fillStyle = col; ctx.fillRect(lx, 116 + k * 8, 4, 4);
      ctx.globalAlpha = 0.25; ctx.fillRect(lx - 2, 114 + k * 8, 8, 8); ctx.globalAlpha = 1;
    }
    // manhole steam
    const sx0 = MANHOLE.x - Math.round(camX);
    if (sx0 > -30 && sx0 < 510) {
      ctx.fillStyle = '#b4bcd4';
      for (let k = 0; k < 5; k++) {
        const t = (frame * 0.7 + k * 14) % 70, a = 0.4 * (1 - t / 70);
        ctx.globalAlpha = a;
        const sz = 3 + Math.floor(t / 14);
        ctx.fillRect(sx0 + Math.round(Math.sin(t / 9 + k * 2) * (2 + t / 14)) - (sz >> 1), MANHOLE.y - 2 - Math.floor(t * 0.7), sz, sz - 1);
      }
      ctx.globalAlpha = 1;
    }
    // rain
    ctx.fillStyle = '#7a90c4';
    for (let i = 0; i < 25; i++) {
      const y = (i * 61 + frame * 7) % 290 - 10;
      const x = ((i * 113 + 17) % 480 - (y >> 2) + 480) % 480;
      ctx.fillRect(x, y, 1, 3);
    }
  },
});
