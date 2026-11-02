// Grand Arena: Lili's stage. A packed gymnastics hall during a championship final.
import {
  defineStage, rect, hline, vline, disc, ellipse, polygon, line, dither, vgradient, speckle, seeded, VH, FLOOR_Y,
} from '../stagekit.js';

const C = {
  ink: '#06081a', navy0: '#0b1030', navy1: '#141b45', navy2: '#1f2a63', steel: '#2c3556', steel2: '#46507a', steelHi: '#7783b4',
  lampW: '#fff6c8', lampY: '#ffd86a', blue: '#2456b8', blueD: '#1a3f92', blueM: '#2f6bd6', blueL: '#4f8cf0',
  white: '#f4f6ff', red: '#d63a3a', redD: '#8e2230', gold: '#f0b830', goldD: '#a8801c', green: '#2fa05a',
  wood: '#7a4a28', black: '#10101a', gray: '#8a90a8', gray2: '#5b6180', pink: '#e0508c', orange: '#ee8a30',
  teal: '#25b3b3', purple: '#7a46c0', skin1: '#e8b48a', skin2: '#c58a5c', skin3: '#8d5a3c',
};
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const FY = 228; // feet line of pit items

// Paint only some pixels (no base fill): Bayer-dithered shade or light.
function shade(ctx, x, y, w, h, color, level) {
  ctx.fillStyle = color; const th = level * 16;
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) if (BAYER[(y + yy) & 3][(x + xx) & 3] < th) ctx.fillRect(x + xx, y + yy, 1, 1);
}
// Elliptic dithered glow
function dglow(ctx, cx, cy, rx, ry, color, max) {
  ctx.fillStyle = color;
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
    const d = Math.sqrt((x * x) / (rx * rx) + (y * y) / (ry * ry));
    if (d < 1 && BAYER[(cy + y) & 3][(cx + x) & 3] < (1 - d) * max * 16) ctx.fillRect(cx + x, cy + y, 1, 1);
  }
}
function ring(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2; ctx.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 2, 2); }
}
// Tiny 3x5 digit font
const FONT = {
  0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001',
  5: '111100111001111', 6: '111100111101111', 7: '111001001001001', 8: '111101111101111', 9: '111101111001111',
};
function text(ctx, str, x, y, color, s = 1) {
  ctx.fillStyle = color;
  for (const ch of str) {
    if (ch === '.') { ctx.fillRect(x, y + 4 * s, s, s); x += 2 * s; continue; }
    const g = FONT[ch]; if (!g) { x += 4 * s; continue; }
    for (let i = 0; i < 15; i++) if (g[i] === '1') ctx.fillRect(x + (i % 3) * s, y + Math.floor(i / 3) * s, s, s);
    x += 4 * s;
  }
}
function flagPixel(type, c, i, j, w, h) {
  const [a, b, d] = c;
  switch (type) {
    case 0: return j < h / 3 ? a : j < 2 * h / 3 ? b : d;
    case 1: return i < w / 3 ? a : i < 2 * w / 3 ? b : d;
    case 2: return (Math.abs(i - w * 0.35) < 2 || Math.abs(j - h / 2) < 2) ? b : a;
    case 3: return ((i - w / 2) ** 2 + (j - h / 2) ** 2 < (h / 3) ** 2) ? a : b;
    default: return (i + j) % 12 < 6 ? a : b;
  }
}
function flag(ctx, x, y, w, h, type, cols) {
  for (let i = 0; i < w; i++) {
    const off = Math.round(Math.sin(i / 3) * 1.5);
    for (let j = 0; j < h; j++) rect(ctx, x + i, y + j + off, 1, 1, flagPixel(type, cols, i, j, w, h));
  }
}
function head(ctx, x, y, skin, hair) {
  rect(ctx, x, y, 6, 6, skin); rect(ctx, x, y - 1, 6, 2, hair); rect(ctx, x + 1, y + 3, 1, 1, C.black); rect(ctx, x + 4, y + 3, 1, 1, C.black);
}
function logo(ctx, type, x, y, w, h, fg, bg) {
  const cx = x + (w >> 1), cy = y + (h >> 1);
  switch (type) {
    case 0: disc(ctx, x + 8, cy, Math.min(5, (h >> 1) - 2), fg); rect(ctx, x + 16, cy - 1, w - 22, 3, fg); break;
    case 1: polygon(ctx, [[cx, y + 3], [cx + 9, y + h - 3], [cx - 9, y + h - 3]], fg); rect(ctx, cx - 2, cy, 4, 4, bg); break;
    case 2: for (let i = 0; i < 4; i++) rect(ctx, x + 6, y + 3 + i * 4, w - 12 - i * 3, 2, fg); break;
    case 3: polygon(ctx, [[cx, y + 2], [cx + 12, cy], [cx, y + h - 2], [cx - 12, cy]], fg); disc(ctx, cx, cy, 3, bg); break;
    case 4: rect(ctx, x + 5, y + 4, 12, h - 8, fg); rect(ctx, x + 20, y + 4, w - 26, 5, fg); rect(ctx, x + 20, y + h - 9, w - 30, 5, fg); break;
    default: ring(ctx, cx, cy, 5, fg); rect(ctx, x + 4, y + h - 5, w - 8, 2, fg);
  }
}
function tier(ctx, kit, yy, x0, w, seed, o = {}) {
  kit.crowd(ctx, x0, yy, w, 1, { seed, rowH: 12, spacing: 7, ...o });
}

export const stage = defineStage({
  id: 'arena',
  name: { en: 'GRAND ARENA', es: 'GRAN ARENA' },
  build(kit) {
    // =================================================== FAR (hall roof)
    const far = kit.layer(0.2), f = far.ctx, FW = far.w;
    vgradient(f, 0, 0, FW, 110, [C.ink, C.navy0, C.navy1], 0.5);
    rect(f, 0, 110, FW, VH - 110, C.navy1);
    // roof truss: top and bottom chords with zigzag bracing
    rect(f, 0, 0, FW, 3, C.steel); rect(f, 0, 3, FW, 1, C.steel2);
    rect(f, 0, 15, FW, 3, C.steel); hline(f, 0, 18, FW, C.ink);
    for (let x = 0; x < FW; x += 16) { line(f, x, 3, x + 8, 15, C.steel); line(f, x + 8, 15, x + 16, 3, C.steel); }
    rect(f, 0, 24, FW, 2, C.steel); hline(f, 0, 26, FW, C.ink);
    for (let x = 0; x < FW; x += 44) { rect(f, x, 18, 3, 8, C.steel2); }
    // columns / hangers
    for (let x = 30; x < FW; x += 88) { rect(f, x, 26, 3, 50, C.navy2); vline(f, x, 26, 50, C.steel); }
    // lamp banks with dithered glow
    const bankX = [24, 150, 372, 500];
    for (const bx of bankX) {
      dglow(f, bx + 14, 52, 34, 26, C.lampY, 0.55);
      dglow(f, bx + 14, 38, 20, 10, C.lampW, 0.5);
      rect(f, bx, 28, 28, 10, C.steel); hline(f, bx, 28, 28, C.steel2); hline(f, bx, 37, 28, C.ink);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { rect(f, bx + 2 + i * 7, 30 + j * 4, 5, 3, C.lampW); hline(f, bx + 2 + i * 7, 32 + j * 4, 5, C.lampY); }
      vline(f, bx + 4, 26, 2, C.steel2); vline(f, bx + 23, 26, 2, C.steel2);
    }
    // video screen
    const sx = 204, sy = 24, sw = 120, sh = 48;
    dglow(f, sx + 60, sy + 24, 84, 40, C.blueM, 0.4);
    for (const cx of [sx + 6, sx + sw - 8]) { vline(f, cx, 18, 6, C.steel2); vline(f, cx + 1, 18, 6, C.steel); }
    rect(f, sx - 3, sy - 3, sw + 6, sh + 6, C.steel2); rect(f, sx - 2, sy - 2, sw + 4, sh + 4, C.steel); hline(f, sx - 3, sy - 3, sw + 6, C.steelHi);
    vgradient(f, sx, sy, sw, sh, ['#0f2a6e', '#0a1a48', '#08143a'], 0.4);
    rect(f, sx + 3, sy + 3, 64, 5, C.gold); rect(f, sx + 5, sy + 4, 24, 3, C.goldD); rect(f, sx + 32, sy + 4, 30, 1, C.white);
    const names = [C.red, C.green, C.pink, C.teal, C.orange], scores = ['9.9', '9.8', '9.7', '9.6', '9.5'];
    for (let i = 0; i < 5; i++) {
      const ry = sy + 11 + i * 7;
      if (i % 2 === 0) rect(f, sx + 3, ry - 1, 66, 7, '#12307e');
      text(f, String(i + 1), sx + 5, ry, i === 0 ? C.gold : C.white);
      rect(f, sx + 12, ry + 1, 6, 3, names[i]); rect(f, sx + 20, ry + 1, 20 - i * 2, 3, C.steelHi);
      text(f, scores[i], sx + 50, ry, i === 0 ? C.lampY : C.white);
    }
    vline(f, sx + 72, sy + 3, sh - 6, C.steel2);
    flag(f, sx + 78, sy + 10, 36, 24, 0, [C.green, C.white, C.red]);
    disc(f, sx + 96, sy + 22, 4, C.gold); rect(f, sx + 78, sy + 38, 36, 5, C.gold); rect(f, sx + 82, sy + 40, 28, 1, C.goldD);
    // hanging championship banners
    const banners = [[64, C.redD, C.gold], [100, C.blueD, C.white], [418, C.green, C.gold], [456, C.purple, C.lampY], [172, C.goldD, C.ink]];
    for (const [bx, bc, ec] of banners) {
      vline(f, bx + 2, 18, 8, C.steelHi); vline(f, bx + 19, 18, 8, C.steelHi);
      rect(f, bx, 26, 22, 32, bc); polygon(f, [[bx, 58], [bx + 22, 58], [bx + 11, 66]], bc);
      rect(f, bx, 26, 22, 2, ec); rect(f, bx + 2, 30, 1, 28, ec); rect(f, bx + 19, 30, 1, 28, ec);
      disc(f, bx + 11, 42, 5, ec); disc(f, bx + 11, 42, 2, bc); rect(f, bx + 5, 52, 12, 2, ec);
    }
    // top tiers of the crowd, in shadow
    const darkShirts = ['#2a3560', '#3a2a55', '#2a4050', '#503040', '#35385a', '#262a4c'];
    const darkSkin = ['#4a3a48', '#3a2e44', '#2e2840', '#52404a'];
    rect(f, 0, 74, FW, 36, C.navy0);
    for (let t = 0; t < 3; t++) {
      const yy = 76 + t * 11;
      kit.crowd(f, 3 * (t % 2), yy, FW, 1, { seed: 50 + t, rowH: 11, spacing: 7, skin: darkSkin, shirts: darkShirts });
      rect(f, 0, yy + 10, FW, 2, C.navy1); hline(f, 0, yy + 10, FW, C.navy2);
    }
    shade(f, 0, 72, FW, 40, C.ink, 0.35);
    shade(f, 0, 72, FW, 8, C.ink, 0.5);

    // =================================================== MID (main stands + pit)
    const mid = kit.layer(0.5), m = mid.ctx, MW = mid.w;
    // national flag poles behind the crowd
    const fl = [[40, 1, [C.red, C.white, C.blue]], [150, 0, [C.green, C.white, C.red]], [236, 2, [C.blue, C.gold, C.blue]],
      [322, 3, [C.red, C.white, C.red]], [408, 1, [C.gold, C.red, C.green]], [492, 4, [C.blue, C.white, C.blue]], [570, 0, [C.orange, C.white, C.green]]];
    for (const [px, type, cols] of fl) {
      vline(m, px, 62, 60, C.steelHi); disc(m, px, 61, 1, C.gold);
      flag(m, px + 1, 64, 22, 13, type, cols);
    }
    rect(m, 0, 98, MW, 52, C.navy1); // stands wall
    const riser = [C.navy2, C.navy0];
    for (let t = 0; t < 4; t++) {
      const yy = 98 + t * 12;
      tier(m, kit, yy, 3 * (t % 2), MW, 20 + t * 7);
      rect(m, 0, yy + 10, MW, 2, t % 2 ? riser[1] : riser[0]); hline(m, 0, yy + 10, MW, C.steel2);
      // shadow cast by the tier above
      if (t > 0) shade(m, 0, yy + 3, MW, 3, C.ink, 0.25);
    }
    // signs and flags held by fans
    const r = seeded(77);
    const signCols = [C.red, C.gold, C.green, C.pink, C.teal, C.white, C.orange];
    for (let i = 0; i < 20; i++) {
      const t = Math.floor(r() * 4), x = 6 + Math.floor(r() * 580), yy = 98 + t * 12, c = signCols[Math.floor(r() * signCols.length)];
      if (i % 3 === 0) { // waving flag
        vline(m, x + 2, yy - 12, 14, C.gray); flag(m, x + 3, yy - 12, 11, 7, i % 2, [c, C.white, signCols[(i + 2) % 7]]);
      } else { // sign board
        vline(m, x + 5, yy - 2, 4, C.wood);
        rect(m, x, yy - 10, 12, 8, c); rect(m, x, yy - 10, 12, 1, C.white); rect(m, x + 2, yy - 7, 8, 2, i % 2 ? C.ink : C.white);
        if (i % 2) disc(m, x + 6, yy - 6, 1, C.red);
      }
    }
    // rail between stands and pit
    rect(m, 0, 148, MW, 3, C.steel2); hline(m, 0, 148, MW, C.steelHi); hline(m, 0, 150, MW, C.ink);
    // pit back wall
    vgradient(m, 0, 151, MW, 55, [C.navy0, C.navy2, C.navy1], 0.5);
    for (let x = 0; x < MW; x += 30) { vline(m, x, 151, 55, C.ink); vline(m, x + 1, 151, 55, C.navy2); }
    rect(m, 0, 160, MW, 6, C.blueD); hline(m, 0, 160, MW, C.blueL); hline(m, 0, 165, MW, C.ink);
    for (let x = 4; x < MW; x += 16) polygon(m, [[x + 4, 161], [x + 7, 163], [x + 4, 165], [x + 1, 163]], C.gold);
    // tunnel exit
    rect(m, 500, 168, 36, 38, C.black); rect(m, 498, 166, 40, 3, C.steel2); rect(m, 509, 171, 18, 6, C.green); rect(m, 511, 173, 14, 2, C.white);
    shade(m, 502, 180, 32, 26, C.navy1, 0.3);
    // coach with a towel (behind the boards)
    {
      const cx = 238; head(m, cx, 172, C.skin2, C.black);
      rect(m, cx - 3, 179, 12, 22, C.red); rect(m, cx - 3, 179, 12, 2, C.white); vline(m, cx + 2, 181, 20, C.white);
      rect(m, cx - 6, 181, 3, 14, C.red); rect(m, cx + 9, 181, 3, 14, C.red); rect(m, cx - 6, 195, 3, 3, C.skin2); rect(m, cx + 9, 195, 3, 3, C.skin2);
      rect(m, cx - 4, 178, 9, 4, C.white); rect(m, cx - 4, 182, 4, 12, C.white); rect(m, cx - 4, 186, 4, 2, C.blueM);
      rect(m, cx - 1, 201, 4, 6, C.navy0); rect(m, cx + 4, 201, 4, 6, C.navy0);
    }
    // photographers with cameras and flash units
    for (const px of [196, 442, 566]) {
      head(m, px, 190, px === 442 ? C.skin3 : C.skin1, px === 196 ? '#6a4a2a' : C.black);
      rect(m, px - 2, 196, 10, 12, C.gray2); rect(m, px - 5, 197, 3, 6, C.gray2);
      rect(m, px - 2, 187, 12, 6, C.black); rect(m, px + 7, 188, 4, 4, C.gray); rect(m, px - 1, 184, 6, 3, C.steelHi);
      rect(m, px + 1, 183, 2, 1, C.lampW);
    }
    // sponsor advertising boards along the barrier
    rect(m, 0, 202, MW, 4, C.steel2); hline(m, 0, 202, MW, C.steelHi);
    const boardBg = [C.red, C.white, C.blueM, C.black, C.gold, C.green, C.purple, C.orange, C.teal, C.pink];
    const boardFg = [C.white, C.blueD, C.white, C.lampY, C.ink, C.white, C.lampY, C.ink, C.ink, C.white];
    for (let i = 0; i * 48 < MW; i++) {
      const bx = i * 48, k = (i * 7 + 3) % 10;
      rect(m, bx, 206, 48, 22, boardBg[k]); dither(m, bx, 206, 48, 4, boardBg[k], C.white, 0.25);
      logo(m, i % 6, bx + 2, 207, 44, 18, boardFg[k], boardBg[k]);
      vline(m, bx, 206, 22, C.ink); hline(m, bx, 227, 48, C.ink); hline(m, bx, 226, 48, C.steel);
    }
    // pit floor
    vgradient(m, 0, 228, MW, VH - 228, ['#3a4470', '#26305a', '#1c2548'], 0.5);
    hline(m, 0, 229, MW, C.steel);
    for (let x = 0; x < MW; x += 40) vline(m, x, 230, VH - 230, '#202a50');
    // podium 1-2-3
    {
      const steps = [[24, 22, 26, '2'], [46, 24, 38, '1'], [70, 22, 18, '3']];
      for (const [px, pw, ph, n] of steps) {
        rect(m, px, FY - ph, pw, ph, C.white); rect(m, px, FY - ph, pw, 2, C.lampW); rect(m, px + pw - 3, FY - ph + 2, 3, ph - 2, C.steelHi);
        rect(m, px + 2, FY - ph + 4, pw - 7, ph - 6, C.blueM); text(m, n, px + (pw >> 1) - 3, FY - ph + 7, C.white, 2);
      }
      hline(m, 24, FY, 68, C.ink);
      // small trophy on the first step
      rect(m, 57, FY - 46, 3, 4, C.goldD); rect(m, 54, FY - 48, 9, 3, C.gold); rect(m, 55, FY - 52, 7, 5, C.gold); rect(m, 56, FY - 51, 1, 3, C.lampW);
      vline(m, 20, FY - 40, 40, C.steelHi); disc(m, 20, FY - 42, 2, C.gold); // pole beside podium
      flag(m, 21, FY - 44, 14, 8, 1, [C.red, C.white, C.blue]);
      vline(m, 94, FY - 36, 36, C.steelHi); disc(m, 94, FY - 38, 2, C.gold);
    }
    // rhythmic gymnastics equipment: ball on a stand, hoop, ribbon stick
    {
      rect(m, 110, FY - 4, 14, 4, C.steel); vline(m, 116, FY - 28, 24, C.steelHi);
      disc(m, 116, FY - 34, 7, C.red); disc(m, 114, FY - 36, 2, C.pink); rect(m, 109, FY - 34, 14, 2, C.white); hline(m, 110, FY - 33, 12, C.redD);
      ring(m, 140, FY - 24, 13, C.pink); ring(m, 140, FY - 24, 12, C.pink); rect(m, 133, FY - 14, 2, 2, C.lampW);
      line(m, 160, FY - 2, 164, FY - 38, C.wood); line(m, 161, FY - 2, 165, FY - 38, C.goldD);
      for (let i = 0; i < 24; i++) rect(m, 165 + Math.round(Math.sin(i / 3) * 4) + (i >> 1), FY - 38 + i, 2, 2, i % 6 < 3 ? C.teal : C.lampW);
    }
    // TV cameras on tripods
    const cam = (cx, base, flip) => {
      line(m, cx, base - 28, cx - 9, base, C.steelHi); line(m, cx, base - 28, cx + 9, base, C.steelHi); line(m, cx, base - 28, cx, base, C.steel2);
      rect(m, cx - 14, base - 22, 4, 4, C.steel);
      rect(m, cx - 12, base - 46, 24, 16, C.black); hline(m, cx - 12, base - 46, 24, C.steel2);
      rect(m, cx + (flip ? -20 : 12), base - 44, 8, 10, '#0c0c12'); rect(m, cx + (flip ? -19 : 18), base - 42, 2, 3, C.blueL);
      rect(m, cx - 10, base - 52, 16, 6, C.gray2); rect(m, cx - 10, base - 52, 16, 1, C.gray); rect(m, cx - 10, base - 40, 2, 2, C.red);
      head(m, cx + (flip ? 10 : -20), base - 56, C.skin2, C.black); rect(m, cx + (flip ? 9 : -21), base - 59, 8, 2, C.steelHi);
      rect(m, cx + (flip ? 9 : -22), base - 50, 12, 20, C.navy0);
    };
    cam(212, FY, false);
    // judges' table: three judges, cards, scoreboard
    {
      const tx = 276, tw = 150;
      const judges = [[tx + 22, C.skin1, '#6a4a2a', C.red], [tx + 72, C.skin3, C.black, C.blueM], [tx + 122, C.skin2, '#cfcfcf', C.green]];
      for (const [jx, sk, hr, sh] of judges) {
        head(m, jx, FY - 54, sk, hr); rect(m, jx - 2, FY - 48, 10, 20, sh); rect(m, jx + 1, FY - 48, 4, 4, C.white);
      }
      rect(m, tx, FY - 28, tw, 28, '#1d3f9a'); rect(m, tx, FY - 28, tw, 3, '#cfd6ee'); hline(m, tx, FY - 25, tw, C.ink);
      rect(m, tx, FY - 8, tw, 2, C.gold);
      dither(m, tx, FY - 22, tw, 14, '#1d3f9a', C.blueM, 0.2);
      for (let i = 0; i < 3; i++) { disc(m, tx + 25 + i * 50, FY - 14, 5, C.white); disc(m, tx + 25 + i * 50, FY - 14, 2, '#1d3f9a'); }
      for (const [jx] of judges) {
        rect(m, jx - 3, FY - 38, 12, 10, C.white); rect(m, jx - 3, FY - 38, 12, 1, C.gray); text(m, '9', jx + 2, FY - 36, C.red);
        rect(m, jx + 11, FY - 33, 8, 5, C.gray2); rect(m, jx + 12, FY - 32, 6, 3, C.blueL);
      }
      vline(m, tx - 1, FY - 28, 28, C.ink); vline(m, tx + tw, FY - 28, 28, C.ink);
      // scoreboard 9.9
      const bx = 444;
      vline(m, bx + 6, FY - 34, 34, C.steel2); vline(m, bx + 38, FY - 34, 34, C.steel2); rect(m, bx + 1, FY - 3, 10, 3, C.steel); rect(m, bx + 33, FY - 3, 10, 3, C.steel);
      rect(m, bx - 2, FY - 62, 48, 32, C.steel2); rect(m, bx, FY - 60, 44, 28, C.black); rect(m, bx, FY - 60, 44, 4, C.gold);
      rect(m, bx + 2, FY - 59, 12, 2, C.goldD); rect(m, bx + 30, FY - 59, 12, 2, C.goldD);
      dglow(m, bx + 22, FY - 44, 20, 12, C.red, 0.35);
      text(m, '9.9', bx + 8, FY - 52, C.red, 3);
    }
    rect(m, 516, FY - 16, 44, 16, C.steel); rect(m, 516, FY - 16, 44, 2, C.steelHi); rect(m, 518, FY - 6, 40, 2, C.ink);
    cam(536, FY - 16, true);
    // extra light shading on the far stands edge
    shade(m, 0, 98, MW, 6, C.ink, 0.3);

    // =================================================== NEAR (competition carpet)
    const near = kit.layer(1.0), n = near.ctx, NW = near.w;
    // padded barrier edge y 234-240
    rect(n, 0, 234, NW, 6, C.blueD);
    rect(n, 0, 234, NW, 1, C.blueL); rect(n, 0, 235, NW, 2, C.blueM); rect(n, 0, 238, NW, 2, C.ink);
    for (let x = 0; x < NW; x += 36) { vline(n, x, 235, 3, C.blueD); vline(n, x + 1, 235, 3, C.blueL); }
    for (let x = 18; x < NW; x += 36) rect(n, x, 236, 2, 1, C.ink);
    // carpet
    kit.perspectiveFloor(n, 0, FLOOR_Y, NW, VH, { rows: 4, cols: 12, near: '#2c5ec8', far: '#1d43a2', line: '#18378a', converge: 0.4 });
    speckle(n, 0, 241, NW, 29, '#3a72dc', 160, 4);
    speckle(n, 0, 241, NW, 29, '#183c90', 120, 5);
    // lighter center square (trapezoid in perspective)
    polygon(n, [[200, 246], [520, 246], [570, 270], [150, 270]], C.blueM);
    shade(n, 150, 246, 420, 24, C.blueL, 0.35);
    for (const x of [270, 360, 450]) line(n, 360 + (x - 360) * 0.8, 246, x + (x - 360) * 0.3, 270, '#2a60c4');
    // white boundary lines
    line(n, 28, 244, 692, 244, C.white); line(n, 28, 245, 692, 245, '#c8d2f0');
    line(n, 28, 244, 4, 270, C.white); line(n, 692, 244, 716, 270, C.white);
    line(n, 200, 246, 520, 246, C.white); line(n, 200, 246, 150, 270, C.white); line(n, 520, 246, 570, 270, C.white);
    // sponsor logo blocks in the corners
    rect(n, 590, 254, 96, 12, C.gold); rect(n, 590, 254, 96, 1, C.lampW); rect(n, 590, 265, 96, 1, C.goldD);
    disc(n, 602, 260, 4, C.red); disc(n, 602, 260, 1, C.gold); rect(n, 612, 257, 40, 2, C.blueD); rect(n, 612, 261, 28, 2, C.blueD);
    polygon(n, [[664, 257], [672, 263], [656, 263]], C.red); rect(n, 676, 257, 4, 6, C.blueD);
    rect(n, 36, 255, 54, 10, C.white); disc(n, 46, 260, 3, C.red); rect(n, 54, 257, 30, 2, C.blueD); rect(n, 54, 261, 20, 2, C.blueD);
    // foreground items: rolled mat (left), chalk bowl (right)
    rect(n, 8, 212, 18, 28, C.pink); rect(n, 8, 212, 3, 28, '#f07aa8'); rect(n, 22, 212, 4, 28, '#a02a5c');
    ellipse(n, 17, 212, 9, 3, '#f07aa8'); ellipse(n, 17, 212, 6, 2, C.pink); ellipse(n, 17, 212, 3, 1, '#a02a5c'); hline(n, 15, 212, 5, C.ink);
    rect(n, 8, 224, 18, 2, '#a02a5c'); rect(n, 8, 232, 18, 2, '#a02a5c'); ellipse(n, 17, 240, 9, 2, C.ink);
    rect(n, 30, 226, 5, 14, C.blueM); rect(n, 30, 226, 5, 3, C.white); rect(n, 31, 223, 3, 3, C.white);
    rect(n, 686, 222, 4, 14, C.steel); rect(n, 680, 236, 16, 3, C.steel2);
    ellipse(n, 688, 220, 12, 4, C.gray); ellipse(n, 688, 218, 11, 3, C.gray2); ellipse(n, 688, 216, 9, 3, C.white); ellipse(n, 688, 214, 6, 2, C.lampW);
    speckle(n, 676, 208, 24, 12, C.white, 14, 9); speckle(n, 672, 236, 32, 4, C.white, 10, 2);
    rect(n, 700, 226, 10, 12, C.white); rect(n, 700, 230, 10, 2, C.red); rect(n, 700, 226, 10, 1, C.gray);
    return [far, mid, near];
  },

  overlay(ctx, camX, frame) {
    const offMid = -Math.round(camX * 0.5), offFar = -Math.round(camX * 0.2);
    // spotlight sweep (two slow dithered-looking beams)
    ctx.globalAlpha = 0.12; ctx.fillStyle = '#fff2b0';
    const s1 = Math.round(Math.sin(frame / 110) * 70), s2 = Math.round(Math.sin(frame / 90 + 2) * 70);
    const l1 = 38 + offFar, l2 = 386 + offFar;
    ctx.beginPath(); ctx.moveTo(l1 + 6, 36); ctx.lineTo(l1 + 24, 36); ctx.lineTo(l1 + 90 + s1 + 50, 236); ctx.lineTo(l1 + s1 - 20, 236); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(l2 + 6, 36); ctx.lineTo(l2 + 24, 36); ctx.lineTo(l2 - 40 + s2 + 90, 236); ctx.lineTo(l2 - 140 + s2, 236); ctx.closePath(); ctx.fill();
    // video screen scanline shimmer
    const sx = 204 + offFar;
    ctx.globalAlpha = 0.2; ctx.fillStyle = '#ffffff';
    ctx.fillRect(sx, 24 + (frame % 48), 120, 1);
    ctx.fillRect(sx, 24 + ((frame + 24) % 48), 120, 1);
    ctx.globalAlpha = 0.14; ctx.fillStyle = '#000000';
    ctx.fillRect(sx, 24 + ((frame * 2) % 48), 120, 2);
    ctx.globalAlpha = 1;
    // bouncing fans: fixed jumping figures on the crowd grid
    const bob = (frame >> 4) & 1;
    for (let t = 1; t <= 2; t++) {
      const yy = 98 + t * 12 - 1 + ((frame >> 3) + t & 1);
      const first = Math.ceil((-offMid - 7) / 98) * 98 + 7 * (t === 2 ? 3 : 0) + (t % 2) * 3;
      for (let xm = first; xm + offMid < 480; xm += 98) {
        if (xm + offMid < -6) continue;
        const x = xm + offMid;
        ctx.fillStyle = t === 1 ? '#f1c40f' : '#2980b9'; ctx.fillRect(x, yy + 4, 5, 6);
        ctx.fillStyle = '#e8b48a'; ctx.fillRect(x + 1, yy, 3, 4);
      }
    }
    // camera flashes in the crowd
    for (let i = 0; i < 5; i++) {
      const ph = frame + i * 13, k = Math.floor(ph / 9);
      let h = (k * 2654435761 + i * 40503) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0;
      if (h % 3 !== 0 || ph % 9 > 2) continue;
      const x = (h >>> 4) % 600 + offMid, y = 100 + ((h >>> 12) % 44);
      if (x < 0 || x > 477) continue;
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, 3, 3);
      ctx.globalAlpha = 0.5; ctx.fillRect(x - 1, y + 1, 5, 1); ctx.fillRect(x + 1, y - 1, 1, 5); ctx.globalAlpha = 1;
    }
  },
});
