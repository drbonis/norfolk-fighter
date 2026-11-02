// MORGANA's stage: a ruined gothic temple under a full moon.
import { defineStage } from '../stagekit.js';

const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const bay = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

// Positions shared between build() and overlay() (mid layer coordinates).
const MOON = { x: 470, y: 62 };
const CANDLES = [
  [279, 188], [288, 190], [312, 190], [321, 188],
  [230, 172], [236, 170], [242, 172], [358, 172], [364, 170], [370, 172],
];
const MOTES = [];
for (let i = 0; i < 12; i++) MOTES.push({ x: (i * 97 + 31) % 480, ph: (i * 53) % 200, sp: 0.25 + (i % 4) * 0.08, sw: 3 + (i % 3) * 2, a: i % 2 });

export const stage = defineStage({
  id: 'temple',
  name: { en: 'RUINED TEMPLE', es: 'TEMPLO EN RUINAS' },
  build(kit) {
    const { rect, hline, vline, disc, ellipse, polygon, line, dither, vgradient, speckle, glow, brickWall, perspectiveFloor, seeded } = kit;
    const px = (c, x, y, col) => rect(c, x, y, 1, 1, col);
    // Dithered overlay of one color with a vertical level ramp.
    const shade = (c, x, y, w, h, col, l0, l1) => {
      c.fillStyle = col;
      for (let yy = 0; yy < h; yy++) {
        const lv = l0 + (l1 - l0) * (yy / Math.max(1, h - 1));
        if (lv <= 0) continue;
        for (let xx = 0; xx < w; xx++) if (bay(x + xx, y + yy) < lv) c.fillRect(x + xx, y + yy, 1, 1);
      }
    };
    const hshade = (c, x, y, w, h, col, l0, l1) => {
      c.fillStyle = col;
      for (let xx = 0; xx < w; xx++) {
        const lv = l0 + (l1 - l0) * (xx / Math.max(1, w - 1));
        if (lv <= 0) continue;
        for (let yy = 0; yy < h; yy++) if (bay(x + xx, y + yy) < lv) c.fillRect(x + xx, y + yy, 1, 1);
      }
    };

    // =============================================================== FAR
    const far = kit.layer(0.2), f = far.ctx, FW = far.w;
    vgradient(f, 0, 0, FW, 200, ['#04020a', '#0b0618', '#1a0e34', '#2e1a52', '#4a2a6e'], 0.5);
    rect(f, 0, 200, FW, 70, '#4a2a6e');
    speckle(f, 0, 0, FW, 150, '#7a68c0', 110, 3);
    speckle(f, 0, 0, FW, 120, '#b9a8ff', 60, 4);
    speckle(f, 0, 0, FW, 100, '#ffffff', 40, 5);
    const sr = seeded(9);
    for (let i = 0; i < 9; i++) { // bigger twinkling stars
      const x = Math.round(sr() * FW), y = Math.round(sr() * 110);
      px(f, x, y, '#ffffff'); px(f, x - 1, y, '#8a78d8'); px(f, x + 1, y, '#8a78d8'); px(f, x, y - 1, '#8a78d8'); px(f, x, y + 1, '#8a78d8');
    }
    // moon with halo
    const mx = 410, my = MOON.y; // far x; screen x = 410 - camX*0.2
    glow(f, mx, my, 110, '#5a3aa8', 0.22, 8);
    glow(f, mx, my, 74, '#9a80f0', 0.28, 7);
    glow(f, mx, my, 48, '#d6c8ff', 0.3, 5);
    for (let y = -32; y <= 32; y++) for (let x = -32; x <= 32; x++) {
      const d = Math.sqrt(x * x + y * y);
      if (d > 32) continue;
      const lit = (-x * 0.6 - y * 0.8) / 32; // light from upper left
      let col = '#f2eef8';
      if (lit < 0.35) col = bay(mx + x, my + y) < (0.35 - lit) * 1.1 ? '#cfc9e0' : '#f2eef8';
      if (lit < -0.2) col = bay(mx + x, my + y) < (-0.2 - lit) * 1.6 ? '#a49fc0' : '#cfc9e0';
      if (d > 30) col = '#b8b2d0';
      px(f, mx + x, my + y, col);
    }
    for (const [cx, cy, r] of [[-10, -8, 8], [10, 6, 10], [-6, 16, 5], [14, -14, 4], [-20, 4, 4], [2, -2, 3], [22, 18, 3]]) {
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
        const d = Math.sqrt(x * x + y * y);
        if (d > r) continue;
        const rim = d > r - 1.2;
        px(f, mx + cx + x, my + cy + y, rim ? ((x + y) < 0 ? '#9892b4' : '#ffffff') : ((x + y) < 0 ? '#aaa4c4' : '#c9c3dc'));
      }
    }
    speckle(f, mx - 28, my - 28, 56, 56, '#d4cee6', 30, 17);

    // mountains
    const ridge = (base, amp, seed, col, edge) => {
      const r = seeded(seed); const pts = [[0, 270]]; let up = true;
      for (let x = -6; x < FW + 14; x += 9 + Math.floor(r() * 12)) {
        pts.push([x, base - (up ? amp * (0.5 + r() * 0.5) : amp * r() * 0.35)]); up = !up;
      }
      pts.push([FW, 270]);
      polygon(f, pts, col);
      if (edge) for (let i = 1; i < pts.length - 2; i++) line(f, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], edge);
    };
    ridge(150, 60, 21, '#24164a', '#4a3a8a');
    ridge(168, 48, 33, '#170d33', '#32226a');
    f.globalAlpha = 0.6; shade(f, 0, 120, FW, 70, '#5a3a8e', 0, 0.9); f.globalAlpha = 1; // mist
    ridge(186, 26, 44, '#0e0820', null);

    // dead forest
    const tree = (x, y, h, col, seed, w0) => {
      const r = seeded(seed);
      const br = (bx, by, a, len, w, d) => {
        for (let i = 0; i < len; i++) {
          a += (r() - 0.5) * 0.45; bx += Math.cos(a); by += Math.sin(a);
          rect(f, bx, by, w, w, col);
          if (d < 4 && i > len * 0.3 && r() < 0.12) br(bx, by, a + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.7), len * (0.35 + r() * 0.3) + 4, Math.max(1, w - 1), d + 1);
        }
      };
      br(x, y, -Math.PI / 2, h, w0, 0);
      rect(f, x - 3, y - 2, w0 + 6, 8, col); // trunk root flare
    };
    rect(f, 0, 196, FW, 74, '#0e0820');
    for (let x = 4; x < FW; x += 21 + (x % 7)) tree(x, 200, 44 + (x * 7) % 30, '#150c2c', x + 1, 3);
    rect(f, 0, 208, FW, 62, '#07040e');
    for (let x = 10; x < FW; x += 33 + (x % 5)) tree(x, 214, 60 + (x * 11) % 44, '#07040e', x + 77, 4);
    speckle(f, 0, 208, FW, 62, '#150c2c', 80, 8);
    // bats on the sky
    for (const [x, y] of [[190, 40], [214, 54], [160, 90], [330, 30], [350, 100], [372, 118], [60, 70], [100, 40], [250, 66]]) {
      px(f, x, y, '#05030a'); px(f, x, y + 1, '#05030a'); px(f, x - 1, y - 1, '#05030a'); px(f, x + 1, y - 1, '#05030a');
      px(f, x - 2, y, '#05030a'); px(f, x + 2, y, '#05030a'); px(f, x - 3, y - 1, '#05030a'); px(f, x + 3, y - 1, '#05030a');
    }

    // =============================================================== MID
    const mid = kit.layer(0.5), m = mid.ctx, MW = mid.w;
    const STONE = '#5b5f6b', STONE_D = '#484b57', STONE_L = '#737885', MORTAR = '#2c2e38', HI = '#8a90a0', DK = '#1a1824';
    brickWall(m, 0, 0, MW, 250, { bw: 22, bh: 11, brick: STONE, mortar: MORTAR, dark: STONE_D, light: STONE_L, seed: 12 });
    // roof profile (broken top edge)
    const top = [];
    const prof = [[0, 118], [26, 112], [34, 126], [58, 130], [70, 108], [96, 84], [120, 62], [150, 50], [158, 60], [190, 34], [230, 26], [250, 16], [300, 6], [350, 16], [372, 40], [392, 80], [410, 120], [430, 150], [444, 172], [470, 178], [500, 162], [520, 178], [560, 166], [600, 174]];
    const jr = seeded(5);
    for (let x = 0; x < MW; x++) {
      let i = 0; while (i < prof.length - 2 && prof[i + 1][0] <= x) i++;
      const [x0, y0] = prof[i], [x1, y1] = prof[i + 1];
      top[x] = Math.round(y0 + (y1 - y0) * (x - x0) / (x1 - x0));
    }
    for (let x = 0; x < MW; x += 3) { const j = Math.round((jr() - 0.5) * 5); for (let k = 0; k < 3 && x + k < MW; k++) top[x + k] += j; }
    for (let x = 0; x < MW; x++) m.clearRect(x, 0, 1, Math.max(0, top[x]));
    // vertical wall lighting
    shade(m, 0, 0, MW, 120, '#8a90a0', 0.0, 0.0);
    shade(m, 0, 170, MW, 80, '#0b0816', 0.0, 0.7);
    hshade(m, 0, 20, 70, 220, '#0b0816', 0.45, 0);
    hshade(m, MW - 70, 20, 70, 220, '#0b0816', 0, 0.45);
    for (let x = 0; x < MW; x++) {
      if (top[x] >= 0) { px(m, x, top[x], HI); px(m, x, top[x] + 1, STONE_L); if ((x & 3) === 0) px(m, x, top[x] + 2, MORTAR); }
    }
    // cornice band
    hline(m, 0, 228, MW, MORTAR); rect(m, 0, 229, MW, 11, '#3c3f4c'); shade(m, 0, 229, MW, 11, MORTAR, 0.2, 0.8);
    for (let x = 0; x < MW; x += 30) vline(m, x, 229, 11, MORTAR);

    // moss
    const moss = (x, y, rx, ry, seed) => {
      const r = seeded(seed);
      for (let yy = -ry; yy <= ry; yy++) for (let xx = -rx; xx <= rx; xx++) {
        const d = (xx * xx) / (rx * rx) + (yy * yy) / (ry * ry);
        if (d > 1) continue;
        const v = bay(x + xx, y + yy) + r() * 0.3;
        if (v < 0.8 - d * 0.5) px(m, x + xx, y + yy, d < 0.4 ? '#4e8a42' : '#2f5a34');
      }
    };
    // cracks
    const crack = (x, y, len, seed) => {
      const r = seeded(seed);
      for (let i = 0; i < len; i++) {
        px(m, x, y, DK);
        if (r() < 0.5) x += r() < 0.5 ? -1 : 1;
        y++;
        if (r() < 0.06) crack(x + (r() < 0.5 ? -1 : 1), y, Math.floor(len * 0.3), seed + i);
      }
    };
    [[60, 112, 50], [220, 40, 40], [262, 120, 55], [345, 110, 60], [395, 60, 40], [520, 96, 50], [20, 108, 40], [575, 112, 36]].forEach(([x, y, l], i) => crack(x, y, l, 40 + i));
    // missing bricks
    const mr = seeded(77);
    for (let i = 0; i < 22; i++) { const x = Math.round(mr() * (MW - 20)), y = 60 + Math.round(mr() * 150); if (y > top[x] + 6) { rect(m, x, y, 10, 5, DK); hline(m, x, y, 10, '#0a0910'); hline(m, x, y + 5, 10, STONE_L); } }
    moss(30, 218, 26, 10, 1); moss(130, 224, 30, 8, 2); moss(250, 222, 16, 6, 3); moss(350, 224, 20, 7, 4); moss(470, 220, 28, 9, 5); moss(570, 222, 26, 9, 6);
    moss(90, 118, 10, 6, 7);

    // pointed arch windows showing the sky
    const archW = (cx, yTop, ySpring, yBot, hw) => {
      const span = ySpring - yTop;
      const wAt = (y, pad) => Math.round((hw + pad) * Math.pow(Math.max(0, 1 - (ySpring - y) / (span + pad)), 0.6));
      for (let y = yTop - 4; y <= ySpring; y++) { const w = wAt(y, 4); rect(m, cx - w, y, w * 2 + 1, 1, y < yTop - 1 ? HI : STONE_L); }
      rect(m, cx - hw - 4, ySpring, hw * 2 + 9, yBot - ySpring + 3, STONE_L);
      rect(m, cx - hw - 4, ySpring, 2, yBot - ySpring + 3, HI);
      rect(m, cx + hw + 3, ySpring, 2, yBot - ySpring + 3, STONE_D);
      m.globalCompositeOperation = 'destination-out';
      for (let y = yTop; y <= ySpring; y++) { const w = wAt(y, 0); m.fillRect(cx - w, y, w * 2 + 1, 1); }
      m.fillRect(cx - hw, ySpring, hw * 2 + 1, yBot - ySpring);
      m.globalCompositeOperation = 'source-over';
      // tracery
      rect(m, cx, yTop + 10, 1, yBot - yTop - 10, STONE_L); rect(m, cx - 1, yTop + 10, 3, yBot - yTop - 10, STONE);
      vline(m, cx + 1, yTop + 10, yBot - yTop - 10, STONE_D);
      rect(m, cx - hw, ySpring + 14, hw * 2 + 1, 2, STONE); rect(m, cx - hw, ySpring + 15, hw * 2 + 1, 1, STONE_D);
      disc(m, cx, ySpring - 8, 4, STONE); disc(m, cx, ySpring - 8, 2, '#3a2466'); px(m, cx, ySpring - 8, '#9a80f0');
      rect(m, cx - hw - 6, yBot + 3, hw * 2 + 13, 3, HI); hline(m, cx - hw - 6, yBot + 6, hw * 2 + 13, MORTAR); // sill
    };
    archW(110, 76, 116, 176, 17);
    // bars that survive
    for (const cx of [110]) { vline(m, cx - 9, 130, 46, STONE_D); vline(m, cx + 9, 130, 46, STONE_D); }

    // rose window with dithered stained glass
    const RX = 300, RY = 66, RR = 30;
    disc(m, RX, RY, RR + 5, HI); disc(m, RX, RY, RR + 3, STONE_L); disc(m, RX, RY, RR + 1, STONE_D);
    for (let a = 0; a < 24; a++) { const an = a / 24 * Math.PI * 2; px(m, RX + Math.round(Math.cos(an) * (RR + 4)), RY + Math.round(Math.sin(an) * (RR + 4)), MORTAR); }
    const GL = [['#a8243a', '#e0505a'], ['#2a40b0', '#5a78e8'], ['#6a2aa8', '#a266e0'], ['#d08a1c', '#ffd060'], ['#1f7a52', '#5acf8a'], ['#a8243a', '#e0505a'], ['#2a40b0', '#5a78e8'], ['#d08a1c', '#ffd060']];
    for (let y = -RR; y <= RR; y++) for (let x = -RR; x <= RR; x++) {
      const d = Math.sqrt(x * x + y * y);
      if (d > RR) continue;
      const N = d < 13 ? 8 : 12;
      const ang = (Math.atan2(y, x) + Math.PI) / (Math.PI * 2) * N;
      const fr = ang - Math.floor(ang), edge = Math.min(fr, 1 - fr) * d * Math.PI * 2 / N;
      if (edge < 0.8 || Math.abs(d - 13) < 0.9 || d > RR - 1.4 || Math.abs(d - 6.5) < 0.8) {
        px(m, RX + x, RY + y, d > RR - 1.4 ? STONE_L : (x + y) & 1 ? STONE_L : STONE);
        continue;
      }
      if (d < 6) { px(m, RX + x, RY + y, bay(x, y) < 0.5 ? '#ffd060' : '#d08a1c'); continue; }
      const si = (Math.floor(ang) + (d < 13 ? 3 : 0) + (d > 21 ? 1 : 0)) % GL.length;
      const lv = 0.15 + 0.7 * (1 - d / RR) + (y < 0 ? 0.15 : -0.1);
      px(m, RX + x, RY + y, bay(RX + x, RY + y) < lv ? GL[si][1] : GL[si][0]);
    }
    // scalloped outer petals dots
    for (let a = 0; a < 12; a++) { const an = (a + 0.5) / 12 * Math.PI * 2; disc(m, RX + Math.round(Math.cos(an) * 24), RY + Math.round(Math.sin(an) * 24), 1, '#fff0b0'); }
    // glass light spilling down

    // columns
    const column = (cx, topY, brokenAt, seed) => {
      const r = seeded(seed), hw = 8;
      const sTop = brokenAt || topY + 16;
      if (!brokenAt) { // capital
        rect(m, cx - 14, topY, 29, 5, STONE_L); hline(m, cx - 14, topY, 29, HI); hline(m, cx - 14, topY + 4, 29, STONE_D);
        for (let y = 0; y < 11; y++) { const w = 13 - Math.floor(y * 0.5); rect(m, cx - w, topY + 5 + y, w * 2 + 1, 1, y % 3 === 0 ? STONE_L : STONE); px(m, cx + w, topY + 5 + y, STONE_D); px(m, cx - w, topY + 5 + y, HI); }
        for (let i = -1; i <= 1; i++) disc(m, cx + i * 8, topY + 9, 1, DK); // volutes
        rect(m, cx - 9, topY + 15, 19, 2, MORTAR);
      }
      // shaft
      rect(m, cx - hw, sTop, hw * 2 + 1, 232 - sTop, STONE);
      rect(m, cx - hw, sTop, 2, 232 - sTop, HI); rect(m, cx - hw + 2, sTop, 2, 232 - sTop, STONE_L);
      rect(m, cx + 3, sTop, 3, 232 - sTop, STONE_D); rect(m, cx + 6, sTop, 3, 232 - sTop, '#33364a');
      for (const o of [-4, 0, 4]) { vline(m, cx + o, sTop, 232 - sTop, STONE_D); }
      for (let y = sTop + 14; y < 232; y += 28) { hline(m, cx - hw, y, hw * 2 + 1, MORTAR); hline(m, cx - hw, y + 1, 5, HI); }
      shade(m, cx - hw, sTop, hw * 2 + 1, 232 - sTop, '#0b0816', 0, 0.4);
      if (brokenAt) { // jagged break
        for (let x = -hw; x <= hw; x++) { const j = Math.floor(r() * 6); rect(m, cx + x, sTop - j, 1, j + 1, x < 0 ? STONE_L : STONE); px(m, cx + x, sTop - j, HI); }
        for (let x = -hw; x <= hw; x += 3) { px(m, cx + x, sTop + 2, DK); }
      }
      // base
      rect(m, cx - 12, 228, 25, 4, STONE_L); hline(m, cx - 12, 228, 25, HI); rect(m, cx - 14, 232, 29, 8, STONE); hline(m, cx - 14, 232, 29, HI); shade(m, cx - 14, 232, 29, 8, '#0b0816', 0.1, 0.5);
      // shadow on wall
      hshade(m, cx + 9, topY, 12, 232 - topY, '#0b0816', 0.5, 0);
    };
    column(40, 100, 122, 1);
    column(150, 74, 0, 2);
    column(450, 74, 0, 3);
    moss(300, 130, 10, 6, 70); moss(200, 90, 12, 6, 71); moss(300, 40, 16, 6, 73); moss(70, 150, 14, 8, 74); moss(520, 205, 10, 5, 75);
    column(560, 100, 142, 4);
    // fallen blocks at the broken columns
    for (const [x, y, w, h] of [[58, 224, 12, 8], [66, 230, 10, 6], [545, 222, 12, 9], [575, 228, 10, 6], [20, 230, 8, 6]]) {
      rect(m, x, y, w, h, STONE_L); hline(m, x, y, w, HI); rect(m, x + w - 3, y + 1, 3, h - 1, STONE_D); hline(m, x, y + h - 1, w, MORTAR);
    }
    // arch ribs spanning between columns (gothic arches over the dais)
    const rib = (cx0, cx1, y0) => {
      const hw = (cx1 - cx0) / 2, cx = (cx0 + cx1) / 2, rise = 30;
      for (let x = cx0; x <= cx1; x++) {
        const t = (x - cx) / hw; const y = y0 - Math.round(rise * (1 - Math.pow(Math.abs(t), 1.7)) * 0.9);
        rect(m, x, y, 1, 4, STONE_L); px(m, x, y, HI); px(m, x, y + 3, STONE_D);
      }
    };
    // torn purple banners
    for (const bx of [232, 368]) {
      rect(m, bx - 9, 92, 19, 2, '#2c2e38');
      for (let y = 94; y < 150; y++) { const w = 8 - Math.max(0, y - 136) / 2 | 0; rect(m, bx - w, y, w * 2 + 1, 1, y % 9 === 0 ? '#3a1a52' : '#4a2060'); px(m, bx - w, y, '#6a2aa8'); px(m, bx + w, y, '#2a1040'); }
      for (let y = 118; y < 124; y++) rect(m, bx - 2, y, 5, 1, '#a266e0'); px(m, bx, 120, '#ffd060'); rect(m, bx - 1, 126, 3, 1, '#a266e0');
      for (let x = -7; x <= 7; x += 4) { rect(m, bx + x, 136 + (x & 4), 2, 14 - (x & 4), '#2a1040'); }
    }
    // stone frieze band
    rect(m, 0, 176, MW, 3, STONE_L); hline(m, 0, 176, MW, HI); hline(m, 0, 178, MW, MORTAR);
    for (let x = 4; x < MW; x += 8) { rect(m, x, 180, 4, 4, STONE_D); px(m, x + 1, 181, DK); px(m, x + 2, 182, DK); }
    hline(m, 0, 185, MW, MORTAR);

    // ivy
    const ivy = (x, y, len, seed) => {
      const r = seeded(seed);
      for (let i = 0; i < len; i++) {
        px(m, x, y, '#1d3a24'); if (r() < 0.55) px(m, x + 1, y, '#2f5a34');
        if (r() < 0.25) { const s = r() < 0.5 ? -1 : 1; px(m, x + s * 2, y, '#4e8a42'); px(m, x + s * 3, y + 1, '#2f5a34'); px(m, x + s * 2, y + 1, '#4e8a42'); }
        if (r() < 0.4) x += r() < 0.5 ? -1 : 1;
        y++;
      }
    };
    for (const [x, l, s] of [[14, 40, 1], [50, 30, 2], [96, 24, 3], [136, 34, 4], [163, 50, 5], [190, 28, 6], [236, 20, 7], [265, 16, 8], [348, 20, 9], [388, 26, 10], [433, 40, 11], [462, 36, 12], [520, 30, 13], [552, 36, 14], [588, 28, 15]]) {
      ivy(x, top[Math.min(MW - 1, x)] + 2, l, s * 11);
    }
    for (const x of [150, 450]) { ivy(x - 12, 94, 70, x); ivy(x + 11, 94, 56, x + 5); } // on columns
    moss(150, 100, 14, 6, 21); moss(450, 98, 14, 6, 22);

    // statue of a hooded figure
    const SX = 300, SB = 196;
    rect(m, SX - 15, SB - 8, 31, 8, STONE_L); hline(m, SX - 15, SB - 8, 31, HI); rect(m, SX - 15, SB - 3, 31, 3, STONE_D);
    polygon(m, [[SX - 8, 126], [SX + 8, 126], [SX + 13, 142], [SX + 20, SB - 8], [SX - 20, SB - 8], [SX - 13, 142]], '#6b7080');
    polygon(m, [[SX + 1, 126], [SX + 8, 126], [SX + 13, 142], [SX + 20, SB - 8], [SX + 1, SB - 8]], '#454957');
    polygon(m, [[SX - 8, 126], [SX - 4, 126], [SX - 9, 142], [SX - 16, SB - 8], [SX - 20, SB - 8], [SX - 13, 142]], '#8a90a0');
    polygon(m, [[SX, 106], [SX + 9, 118], [SX + 10, 132], [SX - 10, 132], [SX - 9, 118]], '#6b7080'); // hood
    polygon(m, [[SX, 106], [SX + 9, 118], [SX + 10, 132], [SX + 2, 132], [SX + 2, 112]], '#454957');
    polygon(m, [[SX - 1, 106], [SX - 9, 118], [SX - 10, 132], [SX - 7, 132], [SX - 6, 118]], '#8a90a0');
    ellipse(m, SX, 122, 5, 7, '#12101a'); // dark face
    px(m, SX - 2, 120, '#7a68c0'); px(m, SX + 2, 120, '#7a68c0'); // faint glowing eyes
    // folded arms and hands
    polygon(m, [[SX - 14, 150], [SX + 14, 150], [SX + 12, 166], [SX - 12, 166]], '#5b5f6b');
    hline(m, SX - 14, 150, 28, '#8a90a0'); hline(m, SX - 12, 166, 24, MORTAR);
    rect(m, SX - 5, 160, 11, 5, '#8a90a0'); hline(m, SX - 5, 164, 11, STONE_D);
    for (const o of [-12, -7, -3, 3, 8, 13]) line(m, SX + o, 168, SX + o * 1.5, SB - 9, o < 0 ? STONE_D : MORTAR);
    shade(m, SX - 20, 168, 41, 20, '#0b0816', 0, 0.35);
    moss(SX + 12, SB - 10, 8, 4, 31); moss(SX - 14, 140, 4, 4, 32);
    // halo ring (stone) behind head
    for (let a = 0; a < 40; a++) { const an = a / 40 * Math.PI * 2; px(m, SX + Math.round(Math.cos(an) * 20), 120 + Math.round(Math.sin(an) * 20), a % 2 ? STONE_L : STONE_D); }

    // dais, stairs and altar
    const step = (x0, x1, y0, y1) => {
      rect(m, x0, y0, x1 - x0, y1 - y0, '#5c6070'); hline(m, x0, y0, x1 - x0, HI); hline(m, x0, y0 + 1, x1 - x0, STONE_L);
      hline(m, x0, y1 - 1, x1 - x0, MORTAR); shade(m, x0, y0 + 2, x1 - x0, y1 - y0 - 2, '#0b0816', 0.0, 0.45);
      for (let x = x0 + 16; x < x1 - 4; x += 22) vline(m, x, y0 + 2, y1 - y0 - 3, MORTAR);
    };
    rect(m, 200, 196, 200, 18, '#3c3f4c'); shade(m, 200, 196, 200, 18, DK, 0.2, 0.8);
    step(190, 410, 214, 220); step(178, 422, 220, 227); step(166, 434, 227, 234);
    for (let i = 0; i < 6; i++) px(m, 190 + Math.floor(i * 40 + (i * 13) % 7), 216 + (i % 3) * 7, DK);
    // altar
    rect(m, 272, 199, 56, 15, STONE); rect(m, 272, 199, 3, 15, STONE_L); rect(m, 325, 199, 3, 15, STONE_D);
    for (let y = 202; y < 213; y += 4) hline(m, 276, y, 48, STONE_D);
    rect(m, 292, 201, 16, 10, '#2c2e38'); rect(m, 294, 203, 12, 6, '#4a2060'); px(m, 300, 205, '#a266e0'); px(m, 299, 206, '#a266e0'); px(m, 301, 206, '#a266e0'); px(m, 300, 207, '#a266e0');
    rect(m, 267, 194, 66, 5, STONE_L); hline(m, 267, 194, 66, HI); hline(m, 267, 198, 66, MORTAR);
    rect(m, 285, 195, 30, 3, '#5a1a70'); // altar cloth
    hline(m, 285, 195, 30, '#8a3aa8');
    hline(m, 268, 214, 64, MORTAR);
    // candles (wax); flames are in the overlay
    const candle = (x, y, h) => { rect(m, x - 1, y, 3, h, '#e8dcc0'); vline(m, x + 1, y, h, '#b8a888'); px(m, x - 1, y + h, '#8a7858'); px(m, x, y - 1, '#2a1a10'); };
    const pool = (x, y) => { rect(m, x - 2, y, 5, 2, '#d8cca8'); };
    candle(279, 190, 5); candle(288, 192, 3); candle(312, 192, 3); candle(321, 190, 5);
    pool(279, 194); pool(321, 194);
    // candelabra
    for (const cx of [236, 364]) {
      vline(m, cx, 178, 36, DK); vline(m, cx + 1, 178, 36, '#3c3f4c');
      rect(m, cx - 4, 210, 9, 4, DK); rect(m, cx - 3, 206, 7, 2, '#3c3f4c');
      line(m, cx, 182, cx - 6, 178, DK); line(m, cx, 182, cx + 6, 178, DK); line(m, cx - 6, 178, cx - 6, 176, DK); line(m, cx + 6, 178, cx + 6, 176, DK);
      rect(m, cx - 8, 176, 5, 2, '#5b5f6b'); rect(m, cx + 4, 176, 5, 2, '#5b5f6b'); rect(m, cx - 2, 174, 5, 2, '#5b5f6b');
      candle(cx - 6, 172, 4); candle(cx, 174 - 2, 3); candle(cx + 6, 172, 4);
    }
    // warm glow from the candles
    for (const [gx, gy, r] of [[300, 188, 34], [236, 172, 30], [364, 172, 30]]) { glow(m, gx, gy, r, '#ff9a30', 0.2, 6); glow(m, gx, gy, Math.round(r * 0.5), '#ffd070', 0.15, 4); }
    shade(m, 200, 120, 200, 100, '#ff9a30', 0.0, 0.0);

    // cobwebs
    const web = (x, y, sx, sy) => {
      m.globalAlpha = 0.6;
      const L = 16, rays = [[L, 0], [L - 2, 7], [L - 6, 12], [L - 11, L - 4], [5, L - 1], [0, L]];
      const col = '#c8c4d8';
      for (const [dx, dy] of rays) line(m, x, y, x + sx * dx, y + sy * dy, col);
      for (const k of [0.35, 0.65, 0.9]) {
        for (let i = 0; i < rays.length - 1; i++) {
          const ax = x + sx * rays[i][0] * k, ay = y + sy * rays[i][1] * k, bx = x + sx * rays[i + 1][0] * k, by = y + sy * rays[i + 1][1] * k;
          line(m, ax, ay + (i % 2), bx, by, col);
        }
      }
      m.globalAlpha = 1;
    };
    web(159, 78, 1, 1); web(441, 78, -1, 1); web(0, top[0] + 3, 1, 1); web(MW - 1, top[MW - 1] + 3, -1, 1); web(128, 120, 1, 1); web(200, 196, 1, 1);
    // bats hanging from the cornice of the rib
    for (const [x, y] of [[250, 128], [262, 131], [338, 129]]) { rect(m, x, y, 3, 4, '#15101e'); px(m, x, y + 4, '#15101e'); px(m, x + 2, y + 4, '#15101e'); px(m, x, y - 1, '#15101e'); px(m, x + 2, y - 1, '#15101e'); px(m, x + 1, y + 1, '#a02a3a'); }
    // floor of the mid layer (hidden under the near layer but keep it opaque)
    rect(m, 0, 240, MW, 30, '#2c2e38');

    // =============================================================== NEAR
    const near = kit.layer(1.0), n = near.ctx, NW = near.w;
    perspectiveFloor(n, 0, 240, NW, 270, { near: '#646879', far: '#3a3d4a', line: '#1a1b26', rows: 4, cols: 16, vanishX: NW / 2, converge: 0.55, light: '#6f7486' });
    // lighter tile faces by dithering
    const nr = seeded(101);
    for (let i = 0; i < 70; i++) { // mossy tiles
      if (nr() < 0.5) { const x = Math.round(nr() * NW), y = 244 + Math.round(nr() * 22); for (let k = 0; k < 14; k++) if (bay(x + k, y) < 0.6) px(n, x + k, y + (k & 1), nr() < 0.5 ? '#2f5a34' : '#4e8a42'); }
    }
    for (let i = 0; i < 16; i++) { // floor cracks
      let x = Math.round(nr() * NW), y = 241 + Math.round(nr() * 24);
      const dir = nr() < 0.5 ? -1 : 1;
      for (let k = 0, L = 8 + Math.floor(nr() * 20); k < L; k++) { px(n, x, y, '#14151e'); x += dir; if (nr() < 0.5) y += nr() < 0.5 ? -1 : 1; y = Math.max(241, Math.min(269, y)); }
    }
    speckle(n, 0, 241, NW, 29, '#868b9c', 140, 55);
    speckle(n, 0, 241, NW, 29, '#1a1b26', 160, 56);
    speckle(n, 0, 241, NW, 29, '#4d515d', 80, 57);
    // rubble pieces
    for (let i = 0; i < 26; i++) {
      const x = Math.round(nr() * NW), y = 243 + Math.round(nr() * 24), w = 1 + Math.floor(nr() * 3);
      rect(n, x, y, w, 1, '#9a9fb0'); rect(n, x, y + 1, w + 1, 1, '#3c3f4c');
    }
    // ledge along the far edge (y 234-240)
    rect(n, 0, 234, NW, 1, '#9096a8'); rect(n, 0, 235, NW, 1, '#737885');
    rect(n, 0, 236, NW, 4, '#4d515d');
    for (let x = 0; x < NW; x += 24) { vline(n, x + (x / 24 % 2) * 6, 236, 4, '#2c2e38'); }
    hline(n, 0, 239, NW, '#2c2e38'); hline(n, 0, 240, NW, '#14151e');
    shade(n, 0, 236, NW, 4, '#0b0816', 0.0, 0.5);
    for (let x = 0; x < NW; x++) if (nr() < 0.07) px(n, x, 235, '#2c2e38');
    for (let i = 0; i < 12; i++) moss && (() => { const x = Math.round(nr() * NW); for (let k = 0; k < 10; k++) { if (bay(x + k, 235) < 0.7) px(n, x + k, 234, '#3d6b3a'); if (bay(x + k, 236) < 0.4) px(n, x + k, 235, '#2f5a34'); } })();
    // chipped gaps in the ledge
    for (const x of [140, 262, 410, 585]) { rect(n, x, 234, 5, 2, '#1a1b26'); px(n, x + 5, 236, '#1a1b26'); }

    // foreground: broken column stump (left)
    const stump = (cx, cy, rx, ry, hgt) => {
      for (let y = 0; y < hgt; y++) { const w = rx + (y > hgt - 6 ? 3 : 0); rect(n, cx - w, cy + y, w * 2 + 1, 1, '#5b5f6b'); }
      rect(n, cx - rx, cy, 3, hgt, '#8a90a0'); rect(n, cx - rx + 3, cy, 3, hgt, '#737885');
      rect(n, cx + rx - 6, cy, 4, hgt, '#3a3d4a'); rect(n, cx + rx - 2, cy, 3, hgt, '#2c2e38');
      for (const o of [-6, 0, 6]) vline(n, cx + o, cy, hgt, '#3a3d4a');
      shade(n, cx - rx - 3, cy + hgt - 8, rx * 2 + 7, 8, '#0b0816', 0, 0.6);
      ellipse(n, cx, cy, rx, ry, '#737885'); ellipse(n, cx, cy + 1, rx - 2, ry - 1, '#8a90a0');
      for (let x = -rx + 3; x < rx - 2; x++) if (bay(x, 3) < 0.5) px(n, cx + x, cy + 1, '#a8adbd');
      ellipse(n, cx + 3, cy + 1, 5, 1, '#3a3d4a');
      line(n, cx - 2, cy + 2, cx + 5, cy, '#14151e');
      moss(0, 0, 0, 0, 1);
    };
    stump(30, 247, 16, 4, 22);
    // moss on the stump top
    for (let k = 0; k < 14; k++) { px(n, 20 + k, 246 + (k % 3 === 0 ? 1 : 0), bay(k, 1) < 0.5 ? '#4e8a42' : '#2f5a34'); }
    // small rubble chunks next to the stump
    rect(n, 52, 262, 9, 5, '#737885'); rect(n, 52, 262, 9, 1, '#9096a8'); rect(n, 58, 263, 3, 4, '#3a3d4a'); hline(n, 52, 266, 9, '#14151e');
    rect(n, 66, 266, 5, 3, '#5b5f6b'); hline(n, 66, 266, 5, '#8a90a0');

    // gargoyle head lying on the ground (right)
    const GX = 666, GY = 244;
    ellipse(n, GX + 3, GY + 25, 28, 3, '#14151e'); // shadow
    polygon(n, [[GX - 22, GY + 22], [GX - 22, GY + 8], [GX - 14, GY], [GX + 14, GY], [GX + 22, GY + 8], [GX + 22, GY + 22]], '#6b7080');
    polygon(n, [[GX + 6, GY], [GX + 14, GY], [GX + 22, GY + 8], [GX + 22, GY + 22], [GX + 8, GY + 22]], '#454957');
    rect(n, GX - 22, GY + 8, 3, 14, '#8a90a0'); hline(n, GX - 14, GY, 28, '#9096a8');
    polygon(n, [[GX - 14, GY], [GX - 20, GY - 12], [GX - 8, GY - 2]], '#737885'); // horns
    polygon(n, [[GX + 14, GY], [GX + 20, GY - 12], [GX + 8, GY - 2]], '#454957');
    hline(n, GX - 20, GY + 10, 14, '#2c2e38'); hline(n, GX + 6, GY + 10, 14, '#1f2029'); // brow
    rect(n, GX - 15, GY + 11, 8, 4, '#12101a'); rect(n, GX + 7, GY + 11, 8, 4, '#12101a');
    px(n, GX - 11, GY + 13, '#a266e0'); px(n, GX + 11, GY + 13, '#a266e0'); // glint in eyes
    rect(n, GX - 2, GY + 12, 5, 5, '#454957'); px(n, GX - 1, GY + 16, '#14151e'); px(n, GX + 1, GY + 16, '#14151e'); // nose
    rect(n, GX - 14, GY + 18, 29, 4, '#12101a'); // mouth
    for (let x = -13; x < 14; x += 4) { polygon(n, [[GX + x, GY + 18], [GX + x + 3, GY + 18], [GX + x + 1, GY + 22]], '#d8d4e4'); }
    for (let x = -11; x < 14; x += 6) polygon(n, [[GX + x, GY + 22], [GX + x + 3, GY + 22], [GX + x + 1, GY + 19]], '#b8b4cc');
    line(n, GX - 6, GY + 2, GX - 3, GY + 8, '#14151e'); line(n, GX + 12, GY + 3, GX + 16, GY + 9, '#14151e'); // cracks
    moss(GX - 12, GY + 3, 8, 3, 61);
    // little fallen stones around it
    rect(n, GX - 40, GY + 20, 7, 4, '#737885'); hline(n, GX - 40, GY + 20, 7, '#9096a8'); rect(n, GX + 28, GY + 17, 6, 5, '#5b5f6b'); hline(n, GX + 28, GY + 17, 6, '#8a90a0');
    // a second smaller stump in the middle-right for rhythm
    rect(n, 430, 255, 12, 9, '#5b5f6b'); rect(n, 430, 255, 12, 2, '#8a90a0'); rect(n, 438, 257, 4, 7, '#3a3d4a'); hline(n, 430, 263, 12, '#14151e');

    return [far, mid, near];
  },

  overlay(ctx, camX, frame) {
    const cm = Math.round(camX * 0.5), cf = Math.round(camX * 0.2);
    // candle flames (2 fills each)
    for (let i = 0; i < CANDLES.length; i++) {
      const x = CANDLES[i][0] - cm, y = CANDLES[i][1];
      if (x < -4 || x > 484) continue;
      const k = ((frame >> 3) + i * 5 + (i & 1)) % 3;
      ctx.fillStyle = '#ff8a2a'; ctx.fillRect(x - 1 + (k === 1 ? 1 : 0), y - 4 + (k === 2 ? 1 : 0), 2 + (k === 0 ? 1 : 0) - (k === 2 ? 1 : 0), 3);
      ctx.fillStyle = '#fff0a0'; ctx.fillRect(x, y - 3, 1, 2 + (k === 0 ? 1 : 0));
    }
    // purple motes drifting upward
    ctx.fillStyle = '#b07cff';
    for (const mo of MOTES) {
      const t = frame * mo.sp + mo.ph;
      const y = 230 - (t % 200);
      const x = (mo.x + Math.round(Math.sin(t * 0.04) * mo.sw) - cm + 960) % 480;
      ctx.globalAlpha = mo.a ? 0.9 : 0.55;
      ctx.fillRect(x, Math.round(y), 1 + (mo.a ? 1 : 0), 1 + (mo.a ? 1 : 0));
    }
    ctx.globalAlpha = 1;
    // bat crossing the moon
    const bx = ((frame * 0.35) % 640) - 80 + 0, by = 74 + Math.round(Math.sin(frame * 0.02) * 6);
    const mxs = 260 - cf; // moon is at far x 260
    const x = Math.round(bx + (mxs - 260));
    const up = (frame >> 3) & 1;
    ctx.fillStyle = '#05030a';
    ctx.fillRect(x - 1, by, 3, 2);
    ctx.fillRect(x - 5, by - (up ? 2 : 0), 4, 1 + (up ? 0 : 1));
    ctx.fillRect(x + 2, by - (up ? 2 : 0), 4, 1 + (up ? 0 : 1));
  },
});
