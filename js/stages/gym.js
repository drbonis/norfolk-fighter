// IRON GYM: NOVA's stage. A big bodybuilding gym by day, 16-bit style.
import {
  defineStage, rect as R, hline as H, vline as V, disc, ellipse, polygon, line,
  dither, vgradient, speckle, seeded,
} from '../stagekit.js';

// ----------------------------------------------------------- palette
const K0 = '#14161b', K1 = '#1d2128', K2 = '#2a303c', K3 = '#3b4658', K4 = '#586174';
const K5 = '#8d98aa', K6 = '#c8cdd6', K7 = '#e8ecf2', WH = '#ffffff';
const S1 = '#5b6577', S2 = '#8f9bab', S3 = '#c3ccd8';
const P1 = '#d4d0c4', P2 = '#b9b8b0', SUN = '#f6efd0';
const B1 = '#4a9ae0', B2 = '#8cc6f0', B3 = '#bfe6ff', CITY = '#7fa0c0';
const RED = '#c03030', DRED = '#7a1c1c', ORG = '#e8782a', YEL = '#e8c040';
const GOLD = '#f0c030', GOLDH = '#fff0a0', GOLDS = '#b08818';
const SKIN = '#d8935f', SKINS = '#a8643a', BLUE = '#2a5ab0', TEAL = '#20a090';
const WOOD = '#8b5a2b', WOODD = '#4a2f1e', LCD = '#7fe0a0';

// ----------------------------------------------------------- layout (shared with overlay)
const FAN_X = [220, 440], FAN_Y = 20;           // mid layer
const BAG_X = 584, BAG_TOP = 150;                // mid layer
const TM_B0 = 418, TM_B1 = 462, TM_Y = 221;      // treadmill belt (mid layer)
const CLK_X = 483, CLK_Y = 150;                  // clock centre (mid layer)

// ----------------------------------------------------------- helpers
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
// Paint only the Bayer pixels of one color (no background fill).
function sparse(ctx, x, y, w, h, color, level) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const th = level * 16; ctx.fillStyle = color;
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
    if (BAYER[(y + yy) & 3][(x + xx) & 3] < th) ctx.fillRect(x + xx, y + yy, 1, 1);
  }
}
// Diagonal dithered light shaft that fades with distance.
function shaft(ctx, x0, y0, y1, w, slope, color, level) {
  for (let y = y0; y < y1; y++) {
    const f = 1 - ((y - y0) / (y1 - y0)) * 0.55;
    sparse(ctx, x0 + (y - y0) * slope, y, w, 1, color, level * f);
  }
}
const GL = {
  A: [2, 5, 7, 5, 5], B: [6, 5, 6, 5, 6], C: [3, 4, 4, 4, 3], D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7],
  F: [7, 4, 6, 4, 4], G: [3, 4, 5, 5, 3], H: [5, 5, 7, 5, 5], I: [7, 2, 2, 2, 7], J: [1, 1, 1, 5, 2],
  K: [5, 5, 6, 5, 5], L: [4, 4, 4, 4, 7], M: [5, 7, 7, 5, 5], N: [6, 5, 5, 5, 5], O: [2, 5, 5, 5, 2],
  P: [6, 5, 6, 4, 4], Q: [2, 5, 5, 3, 1], R: [6, 5, 6, 5, 5], S: [3, 4, 2, 1, 6], T: [7, 2, 2, 2, 2],
  U: [5, 5, 5, 5, 7], V: [5, 5, 5, 5, 2], W: [5, 5, 7, 7, 5], X: [5, 5, 2, 5, 5], Y: [5, 5, 2, 2, 2],
  Z: [7, 1, 2, 4, 7], 0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [6, 1, 2, 4, 7], 3: [6, 1, 2, 1, 6],
  4: [5, 5, 7, 1, 1], 5: [7, 4, 6, 1, 6], 6: [3, 4, 7, 5, 7], 7: [7, 1, 2, 2, 2], 8: [7, 5, 7, 5, 7],
  9: [7, 5, 7, 1, 6], '-': [0, 0, 7, 0, 0], '.': [0, 0, 0, 0, 2], ':': [0, 2, 0, 2, 0], ' ': [0, 0, 0, 0, 0],
};
function text(ctx, s, x, y, color, sc = 1) {
  for (let i = 0; i < s.length; i++) {
    const g = GL[s[i]]; if (!g) continue;
    for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) {
      if ((g[r] >> (2 - c)) & 1) R(ctx, x + (i * 4 + c) * sc, y + r * sc, sc, sc, color);
    }
  }
}
const textW = (s, sc = 1) => s.length * 4 * sc - sc;

function cup(ctx, x, base, s) { // gold cup, x = centre, base = bottom y, s = size 1..3
  const w = 4 + s * 3, h = 4 + s * 3;
  R(ctx, x - 4, base - 3, 9, 3, WOODD); H(ctx, x - 4, base - 3, 9, WOOD);
  R(ctx, x - 1, base - 3 - s - 1, 3, s + 1, GOLDS);
  R(ctx, x - 3, base - 4 - s, 7, 1, GOLD);
  const top = base - 4 - s - h;
  for (let i = 0; i < h; i++) {
    const hw = Math.round(w / 2 - (i / h) * (w / 2 - 2));
    R(ctx, x - hw, top + i, hw * 2 + 1, 1, GOLD);
    R(ctx, x - hw, top + i, 1, 1, GOLDH);
    R(ctx, x + hw, top + i, 1, 1, GOLDS);
  }
  R(ctx, x - Math.round(w / 2) - 1, top + 1, 1, 3, GOLDS); R(ctx, x + Math.round(w / 2) + 1, top + 1, 1, 3, GOLDS);
  R(ctx, x - 1, top + 2, 1, h - 5, GOLDH);
}
function dumbbell(ctx, x, base, h, c) {
  R(ctx, x + 3, base - (h >> 1) - 1, 8, 2, S3);
  R(ctx, x, base - h, 4, h, c); R(ctx, x + 10, base - h, 4, h, c);
  R(ctx, x, base - h, 1, h, K4); R(ctx, x + 1, base - h + 1, 1, h - 2, S1);
  R(ctx, x + 10, base - h, 1, h, K4); R(ctx, x + 11, base - h + 1, 1, h - 2, S1);
  R(ctx, x + 4, base - h + 1, 1, h - 2, K0); R(ctx, x + 9, base - h + 1, 1, h - 2, K0);
}
function kettlebell(ctx, x, base, r, c) {
  disc(ctx, x, base - r, r, c);
  R(ctx, x - r + 1, base - r - 2, 2, 2, WH === c ? K5 : S2);
  R(ctx, x - 2, base - 2 * r - 4, 5, 1, c); V(ctx, x - 2, base - 2 * r - 3, 3, c); V(ctx, x + 2, base - 2 * r - 3, 3, c);
  H(ctx, x - 2, base - 2 * r - 5, 5, K4);
}
function plate(ctx, x, y, w, h, c) { // vertical plate seen from side
  R(ctx, x, y, w, h, c); V(ctx, x, y, h, K5); V(ctx, x + w - 1, y, h, K0);
}
// Small background gym member, 56 px tall. o: top, shorts, hair, skin
function person(ctx, x, fy, o) {
  const skin = o.skin || SKIN, sh = o.skin === '#8d5a3c' ? '#5e3a24' : SKINS;
  R(ctx, x - 7, fy - 28, 6, 25, skin); R(ctx, x + 1, fy - 28, 6, 25, skin);       // legs
  R(ctx, x - 7, fy - 12, 1, 8, sh); R(ctx, x + 6, fy - 12, 1, 8, sh);
  R(ctx, x - 8, fy - 29, 16, 12, o.shorts); R(ctx, x, fy - 29, 1, 12, K1);
  R(ctx, x - 8, fy - 3, 7, 3, WH); R(ctx, x + 1, fy - 3, 7, 3, WH);              // shoes
  R(ctx, x - 8, fy - 49, 16, 21, o.top); R(ctx, x - 10, fy - 49, 20, 4, o.top);  // torso
  R(ctx, x - 3, fy - 52, 6, 3, sh);                                               // neck
  R(ctx, x - 4, fy - 61, 8, 9, skin); R(ctx, x - 5, fy - 62, 10, 4, o.hair);      // head
  R(ctx, x + 1, fy - 58, 1, 1, K1); R(ctx, x - 2, fy - 58, 1, 1, K1);
  R(ctx, x - 13, fy - 48, 4, 15, skin);                                           // left arm
  R(ctx, x - 13, fy - 36, 4, 3, sh);
}

// ----------------------------------------------------------- FAR layer
function buildFar(kit) {
  const L = kit.layer(0.2), c = L.ctx, W = L.w;
  // back wall
  vgradient(c, 0, 0, W, 270, [P1, P1, P2], 0.6);
  for (let x = 0; x < W; x += 24) { V(c, x, 24, 250, P2); V(c, x + 1, 24, 250, '#dcd8cc'); }
  sparse(c, 0, 24, W, 80, '#c9c5b8', 0.12);

  // ceiling steel
  R(c, 0, 0, W, 6, K0); R(c, 0, 6, W, 8, K3); H(c, 0, 6, W, K4); H(c, 0, 13, W, K2);
  for (let x = 4; x < W; x += 12) { R(c, x, 8, 1, 1, K5); R(c, x, 11, 1, 1, K2); }
  // duct
  R(c, 0, 14, W, 11, S2); H(c, 0, 15, W, S3); H(c, 0, 16, W, S3); H(c, 0, 22, W, S1); H(c, 0, 23, W, K4); H(c, 0, 24, W, K2);
  sparse(c, 0, 18, W, 4, S3, 0.2);
  for (let x = 20; x < W; x += 44) { R(c, x, 13, 4, 12, K4); R(c, x, 13, 1, 12, K5); R(c, x + 3, 13, 1, 12, K2); }

  // wall elements ---------------------------------
  const winX = [6, 58, 110, 430, 478];
  // mural: red burst with a flexing champion
  const MX = 190, MY = 28, MW = 140, MH = 52;
  R(c, MX - 4, MY - 4, MW + 8, MH + 8, K2); R(c, MX - 3, MY - 3, MW + 6, MH + 6, K4); R(c, MX - 1, MY - 1, MW + 2, MH + 2, K0);
  c.save(); c.beginPath(); c.rect(MX, MY, MW, MH); c.clip();
  vgradient(c, MX, MY, MW, MH, [ORG, RED, DRED]);
  const cx = MX + 70, cy = MY + 30;
  for (let a = 0; a < 24; a++) {
    const a0 = (a / 24) * Math.PI * 2, a1 = a0 + Math.PI / 24;
    if (a % 2) polygon(c, [[cx, cy], [cx + Math.cos(a0) * 120, cy + Math.sin(a0) * 120], [cx + Math.cos(a1) * 120, cy + Math.sin(a1) * 120]], '#f0a040');
  }
  sparse(c, MX, MY, MW, MH, DRED, 0.2);
  // champion (double biceps)
  const sk = SKIN, sd = SKINS;
  polygon(c, [[cx - 20, MY + 14], [cx + 20, MY + 14], [cx + 12, MY + 40], [cx - 12, MY + 40]], sk);   // torso V
  polygon(c, [[cx - 20, MY + 14], [cx - 4, MY + 14], [cx - 3, MY + 24], [cx - 17, MY + 22]], '#e8a878'); // pec L
  polygon(c, [[cx + 20, MY + 14], [cx + 4, MY + 14], [cx + 3, MY + 24], [cx + 17, MY + 22]], '#e8a878'); // pec R
  R(c, cx, MY + 14, 1, 12, sd); for (let i = 0; i < 3; i++) { H(c, cx - 5, MY + 28 + i * 4, 4, sd); H(c, cx + 2, MY + 28 + i * 4, 4, sd); }
  R(c, cx - 3, MY + 8, 7, 6, sk); R(c, cx - 7, MY + 12, 15, 4, sk);                                      // neck / traps
  R(c, cx - 6, MY - 3, 13, 12, sk); R(c, cx - 7, MY - 4, 15, 5, K1); R(c, cx - 3, MY + 3, 2, 1, K1); R(c, cx + 2, MY + 3, 2, 1, K1);
  R(c, cx - 3, MY + 6, 7, 1, sd);
  for (const s of [-1, 1]) {                                                                              // arms
    R(c, s < 0 ? cx - 38 : cx + 20, MY + 14, 18, 7, sk);
    R(c, s < 0 ? cx - 38 : cx + 33, MY - 4, 6, 20, sk);
    disc(c, cx + s * 30, MY + 11, 6, '#e8a878'); disc(c, cx + s * 36, MY + 22, 5, sd);
    R(c, cx + s * 36 - 2, MY - 8, 5, 5, sk);
  }
  R(c, cx - 14, MY + 38, 29, 10, BLUE); H(c, cx - 14, MY + 38, 29, YEL);                                  // shorts
  R(c, cx - 14, MY + 48, 12, 8, sk); R(c, cx + 3, MY + 48, 12, 8, sk);
  c.restore();
  R(c, MX, MY + MH - 9, MW, 9, K0); H(c, MX, MY + MH - 9, MW, YEL);
  text(c, 'NOVA CHAMPION', MX + Math.round((MW - textW('NOVA CHAMPION')) / 2), MY + MH - 7, YEL);

  // scoreboard of records
  const SX = 346, SY = 28, SW = 74, SH = 48;
  R(c, SX - 2, SY - 2, SW + 4, SH + 4, K4); R(c, SX, SY, SW, SH, K0);
  H(c, SX, SY + 9, SW, K3);
  text(c, 'RECORDS', SX + Math.round((SW - textW('RECORDS')) / 2), SY + 2, YEL);
  const recs = [['BENCH', '220'], ['SQUAT', '310'], ['DEAD', '360'], ['CURL', '090']];
  recs.forEach((r, i) => {
    text(c, r[0], SX + 4, SY + 13 + i * 8, S3); text(c, r[1], SX + 50, SY + 13 + i * 8, i === 1 ? RED : ORG);
    text(c, 'KG', SX + 63, SY + 13 + i * 8, K5);
  });
  for (let i = 0; i < 9; i++) R(c, SX + 4 + i * 8, SY - 1, 2, 1, i % 2 ? YEL : WH);

  // industrial windows
  for (const wx of winX) {
    const wy = 26, ww = 46, wh = 56;
    R(c, wx - 3, wy - 3, ww + 6, wh + 6, K2); R(c, wx - 2, wy - 2, ww + 4, wh + 4, K4);
    vgradient(c, wx, wy, ww, wh, [B1, B2, B3]);
    sparse(c, wx, wy + 24, ww, 30, WH, 0.12);
    // clouds
    const rr = seeded(wx * 7 + 3);
    for (let k = 0; k < 2; k++) { const cxx = wx + 6 + Math.floor(rr() * 26), cyy = wy + 8 + Math.floor(rr() * 24); R(c, cxx, cyy, 12, 2, WH); R(c, cxx + 3, cyy - 2, 7, 2, WH); R(c, cxx - 2, cyy + 2, 15, 1, B3); }
    // skyline
    for (let bx = 0; bx < ww; bx += 5) { const bh = 5 + Math.floor(rr() * 10); R(c, wx + bx, wy + wh - bh, 5, bh, CITY); V(c, wx + bx, wy + wh - bh, bh, '#6b8aa8'); }
    // mullions
    for (let i = 1; i < 3; i++) { V(c, wx + Math.round(ww * i / 3), wy, wh, K2); V(c, wx + Math.round(ww * i / 3) + 1, wy, wh, K4); }
    for (let j = 1; j < 5; j++) { H(c, wx, wy + Math.round(wh * j / 5), ww, K2); H(c, wx, wy + Math.round(wh * j / 5) + 1, ww, K4); }
    R(c, wx - 4, wy + wh + 3, ww + 8, 3, K3); H(c, wx - 4, wy + wh + 3, ww + 8, K5);
  }
  // fire exit sign and vent in the gap
  R(c, 168, 40, 14, 8, '#1a7a3a'); text(c, 'EXIT', 169, 42, WH);
  R(c, 164, 58, 22, 16, K3); for (let i = 0; i < 5; i++) H(c, 166, 60 + i * 3, 18, K1);
  R(c, 164, 58, 22, 1, K5);
  // pipe columns
  for (const px of [170, 337, 424]) {
    R(c, px, 25, 6, 76, S2); V(c, px, 25, 76, S3); V(c, px + 5, 25, 76, S1); V(c, px + 2, 25, 76, '#a7b3c3');
    for (const py of [44, 76]) { R(c, px - 1, py, 8, 3, K4); H(c, px - 1, py, 8, K5); }
  }
  disc(c, 173, 62, 4, RED); disc(c, 173, 62, 2, K0); // valve wheel

  // sun shafts (diagonal dithered light), not over the mural and scoreboard
  c.save(); c.beginPath(); c.rect(0, 0, W, 270); c.rect(MX - 4, MY - 4, MW + 8, MH + 8); c.rect(SX - 2, SY - 2, SW + 4, SH + 4); c.clip('evenodd');
  for (const wx of winX) {
    shaft(c, wx + 2, 27, 106, 20, 0.9, SUN, 0.34);
    shaft(c, wx + 24, 27, 106, 8, 0.9, WH, 0.34);
  }
  shaft(c, 150, 24, 106, 16, 0.9, SUN, 0.2);
  shaft(c, 380, 24, 106, 16, 0.9, SUN, 0.2);
  c.restore();

  // hanging lamps with light cones
  for (let lx = 38; lx < W; lx += 88) {
    if (lx > 176 && lx < 432) continue;
    V(c, lx, 25, 8, K2);
    polygon(c, [[lx - 9, 41], [lx + 9, 41], [lx + 5, 32], [lx - 5, 32]], K2);
    H(c, lx - 5, 32, 10, K4); R(c, lx - 7, 41, 15, 1, '#fff6c0'); R(c, lx - 4, 42, 9, 1, SUN);
    for (let y = 43; y < 76; y++) { const hw = 7 + Math.round((y - 43) * 0.55); sparse(c, lx - hw, y, hw * 2, 1, '#fff6c0', 0.26 * (1 - (y - 43) / 33)); }
  }

  // mezzanine: slab, railing, people
  R(c, 0, 100, W, 6, K2); H(c, 0, 100, W, K4); H(c, 0, 105, W, K0);
  for (let x = 0; x < W; x += 40) R(c, x + 18, 106, 4, 4, K3);
  const people = [[64, SKIN, TEAL], [250, '#8d5a3c', RED], [402, '#f0cfa8', BLUE], [488, SKIN, ORG]];
  for (const [px, sk2, sh] of people) {
    R(c, px - 3, 90, 6, 6, sh); R(c, px - 2, 85, 4, 5, sk2); R(c, px - 2, 84, 4, 2, K1); R(c, px - 3, 96, 2, 4, K3); R(c, px + 1, 96, 2, 4, K3);
  }
  R(c, 0, 90, W, 2, S3); H(c, 0, 92, W, K4); H(c, 0, 84, W, S3); H(c, 0, 85, W, K4);
  for (let x = 2; x < W; x += 8) { V(c, x, 85, 15, S2); }
  for (let x = 0; x < W; x += 40) { R(c, x, 83, 3, 17, K4); V(c, x, 83, 17, K5); }
  H(c, 0, 99, W, K2);
  return L;
}

// ----------------------------------------------------------- MID layer
function mirrorPanel(c, x, y, w, h, seed) {
  const r = seeded(seed);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  vgradient(c, x, y, w, h, ['#b8d6ea', '#9bbdd8', '#6f93b3']);
  sparse(c, x, y, w, 14, K3, 0.5);                                            // reflected ceiling
  H(c, x, y + 14, w, '#43587a');
  for (let k = 0; k < 2; k++) {                                               // reflected windows
    const bx = x + 8 + k * 48 + Math.floor(r() * 6);
    dither(c, bx, y + 18, 34, 26, '#cde8f8', '#f4fbff', 0.5);
    V(c, bx + 11, y + 18, 26, '#6f93b3'); V(c, bx + 22, y + 18, 26, '#6f93b3'); H(c, bx, y + 31, 34, '#6f93b3');
  }
  sparse(c, x, y + 46, w, 22, '#f4fbff', 0.18);
  // reflected equipment
  for (let k = 0; k < 3; k++) {
    const bx = x + 6 + Math.floor(r() * (w - 30)), bh = 20 + Math.floor(r() * 26);
    sparse(c, bx, y + h - 16 - bh, 5, bh, '#43587a', 0.55); sparse(c, bx + 12, y + h - 16 - bh + 6, 5, bh - 6, '#43587a', 0.55);
    sparse(c, bx - 3, y + h - 16 - bh, 22, 4, '#43587a', 0.6);
  }
  for (let k = 0; k < 4; k++) { const bx = x + 8 + k * 24; sparse(c, bx, y + h - 24, 8, 6, K2, 0.5); }
  dither(c, x, y + h - 16, w, 16, '#4c6784', K2, 0.55);                       // reflected floor
  H(c, x, y + h - 17, w, '#2a3a54');
  // highlight streaks
  for (const sx of [x + w * 0.62, x + w * 0.2]) {
    for (let i = 0; i < h; i++) {
      const xs = Math.round(sx + (h - i) * 0.55);
      sparse(c, xs - 3, y + i, 10, 1, '#f4fbff', 0.5);
      R(c, xs, y + i, 3, 1, WH);
    }
  }
  c.restore();
  R(c, x - 2, y - 2, w + 4, 2, K1); R(c, x - 2, y + h, w + 4, 2, K1); R(c, x - 2, y, 2, h, K1); R(c, x + w, y, 2, h, K1);
  H(c, x - 2, y - 2, w + 4, S3); V(c, x - 2, y - 2, h + 4, S2);
}

function buildMid(kit) {
  const L = kit.layer(0.5), c = L.ctx, W = L.w;
  const FY = 240;
  // wall (opaque from the soffit down)
  vgradient(c, 0, 104, W, 106, [K6, K6, '#aab3c2'], 0.6);
  for (let x = 0; x < W; x += 34) { V(c, x, 112, 96, '#b0b8c6'); V(c, x + 1, 112, 96, K7); }
  // wainscot
  R(c, 0, 208, W, FY - 208, K3); H(c, 0, 208, W, K5); H(c, 0, 209, W, K4); R(c, 0, 210, W, 2, '#2a3550');
  for (let x = 0; x < W; x += 20) { V(c, x, 212, 28, K2); V(c, x + 1, 212, 28, K4); }
  R(c, 0, 228, W, 12, K2); H(c, 0, 228, W, K4); sparse(c, 0, 212, W, 16, K2, 0.18);
  // brand stripe
  R(c, 0, 204, W, 4, RED); H(c, 0, 204, W, ORG); H(c, 0, 207, W, DRED);
  // soffit (underside of the mezzanine)
  R(c, 0, 104, W, 6, K2); H(c, 0, 104, W, K4); H(c, 0, 109, W, K0);
  for (let x = 6; x < W; x += 16) R(c, x, 106, 1, 1, K5);
  for (let y = 110; y < 126; y++) sparse(c, 0, y, W, 1, '#8d98aa', 0.6 * (1 - (y - 110) / 16));

  // mirror wall
  for (const [x, s] of [[8, 11], [116, 23], [224, 37]]) mirrorPanel(c, x, 114, 102, 90, s);
  R(c, 2, 112, 4, 94, K3); V(c, 2, 112, 94, K5);
  R(c, 330, 112, 4, 94, K3); V(c, 333, 112, 94, K2); V(c, 330, 112, 94, K5);

  // ceiling fans (hub + rod only; blades are drawn by the overlay)
  for (const fx of FAN_X) {
    V(c, fx, 0, FAN_Y - 2, K2); R(c, fx - 3, 0, 7, 2, K4);
    R(c, fx - 4, FAN_Y - 2, 9, 5, K2); H(c, fx - 4, FAN_Y - 2, 9, K5); R(c, fx - 2, FAN_Y + 3, 5, 2, K0);
  }
  // climbing rope
  V(c, 338, 0, 176, '#b8975a'); V(c, 339, 0, 176, '#8b6f3c');
  for (let y = 4; y < 176; y += 4) H(c, 338, y, 2, '#6b5430');
  R(c, 336, 168, 6, 8, '#a58648'); H(c, 336, 170, 6, '#6b5430'); H(c, 336, 173, 6, '#6b5430');
  // punching bag chain (bag itself is in the overlay)
  for (let y = 0; y < BAG_TOP - 8; y += 3) { R(c, BAG_X - 1, y, 3, 2, y % 6 ? S2 : K4); }
  R(c, BAG_X - 7, 0, 15, 3, K3); H(c, BAG_X - 7, 0, 15, K5);

  // --- dumbbell rack (x 4..90)
  R(c, 6, 178, 4, 62, K1); R(c, 84, 178, 4, 62, K1); V(c, 6, 178, 62, K4); V(c, 84, 178, 62, K4);
  R(c, 4, 199, 86, 3, S1); H(c, 4, 199, 86, S3); H(c, 4, 201, 86, K0);
  R(c, 4, 228, 86, 3, S1); H(c, 4, 228, 86, S3); H(c, 4, 230, 86, K0);
  const nums1 = ['10', '15', '20', '25', '30'], nums2 = ['35', '40', '45', '50', '55'];
  const dcol = ['#2a303c', '#2a3a54', '#3a2a2a', '#2a303c', '#2a3a54'];
  for (let i = 0; i < 5; i++) {
    const dx = 12 + i * 15;
    dumbbell(c, dx, 199, 6 + i * 2, dcol[i]);
    R(c, dx + 1, 202, 12, 7, YEL); H(c, dx + 1, 202, 12, GOLDH); H(c, dx + 1, 208, 12, GOLDS);
    text(c, nums1[i], dx + 3, 203, K0);
    dumbbell(c, dx, 227, 9 + i * 2, dcol[(i + 2) % 5]);
    R(c, dx + 1, 231, 12, 6, ORG); H(c, dx + 1, 231, 12, YEL);
    text(c, nums2[i], dx + 3, 232, K0);
  }
  // --- squat rack with loaded barbell (uprights x 98..157)
  for (const ux of [98, 153]) {
    R(c, ux, 132, 6, 108, S1); V(c, ux, 132, 108, S3); V(c, ux + 5, 132, 108, K2);
    for (let y = 140; y < 232; y += 8) R(c, ux + 2, y, 2, 2, K0);
    R(c, ux - 4, 236, 14, 4, K2);
  }
  R(c, 98, 132, 61, 5, S1); H(c, 98, 132, 61, S3); H(c, 98, 136, 61, K2);
  R(c, 98, 124, 61, 3, K4); V(c, 98, 124, 8, K5); V(c, 158, 124, 8, K5);                // pull-up bar
  R(c, 104, 163, 6, 3, K1); R(c, 147, 163, 6, 3, K1);                                   // J-hooks
  R(c, 104, 204, 48, 2, K2); R(c, 98, 200, 3, 6, K4); R(c, 156, 200, 3, 6, K4);         // safety bar
  R(c, 78, 159, 102, 3, S3); H(c, 78, 161, 102, K4);                                    // barbell
  for (const side of [0, 1]) {
    const px = side ? 160 : 76 + 0;
    const spec = [[RED, 38], [BLUE, 32], [K1, 26], [K1, 20]];
    spec.forEach(([col, h], i) => {
      const xx = side ? 162 + i * 3 : 93 - i * 3;
      plate(c, xx, 160 - (h >> 1), 3, h, col);
    });
  }
  // --- kettlebells and stacked rubber plates
  kettlebell(c, 186, 238, 7, K1); kettlebell(c, 202, 238, 5, RED); kettlebell(c, 216, 238, 6, BLUE);
  for (let i = 0; i < 6; i++) {
    const py = 238 - (i + 1) * 5, pw = 26 - (i % 2) * 2;
    R(c, 226 - 0, py, pw, 5, i % 3 === 0 ? RED : K1); H(c, 226, py, pw, i % 3 === 0 ? ORG : K3); H(c, 226, py + 4, pw, K0);
  }
  R(c, 236, 238 - 6 * 5 - 4, 3, 4, S2); // horn
  // --- member curling
  person(c, 258, 238, { top: TEAL, shorts: K2, hair: K1 });
  R(c, 271, 188, 3, 11, SKIN);               // forearm up
  R(c, 267, 184, 11, 3, K1); R(c, 266, 182, 3, 7, K3); R(c, 277, 182, 3, 7, K3);
  // --- bench press station (bar at y 192)
  for (const ux of [284, 332]) { R(c, ux, 190, 4, 24, S1); V(c, ux, 190, 24, S3); R(c, ux - 3, 189, 10, 3, K1); }
  R(c, 280, 215, 58, 6, RED); H(c, 280, 215, 58, '#e05050'); H(c, 280, 220, 58, DRED);
  R(c, 288, 221, 4, 19, S1); R(c, 328, 221, 4, 19, S1); R(c, 282, 236, 14, 4, K2); R(c, 324, 236, 14, 4, K2);
  R(c, 282, 205, 9, 9, SKIN); R(c, 282, 203, 9, 4, '#8d5a3c'); R(c, 283, 207, 1, 1, K1);          // head
  R(c, 291, 205, 24, 10, '#2a5ab0'); H(c, 291, 205, 24, '#4a7ad0');                                 // shirt
  R(c, 315, 207, 10, 8, K2); R(c, 325, 207, 5, 5, SKIN); R(c, 329, 211, 4, 22, SKIN); R(c, 328, 232, 7, 4, WH);
  R(c, 297, 192, 4, 14, SKIN); R(c, 304, 192, 4, 14, SKIN);                                         // arms up
  R(c, 268, 190, 78, 3, S3); H(c, 268, 192, 78, K4);
  for (const side of [0, 1]) [[K1, 30], [RED, 24]].forEach(([col, h], i) => {
    const xx = side ? 347 + i * 3 : 262 + (1 - i) * 3 + 0;
    plate(c, side ? 346 + i * 3 : 264 - i * 3, 191 - (h >> 1), 3, h, col);
  });

  // --- cable machine (x 352..408)
  R(c, 352, 120, 6, 120, K4); V(c, 352, 120, 120, K5); V(c, 357, 120, 120, K2);
  R(c, 402, 120, 6, 120, K4); V(c, 402, 120, 120, K5); V(c, 407, 120, 120, K2);
  R(c, 352, 118, 56, 6, S1); H(c, 352, 118, 56, S3); H(c, 352, 123, 56, K2);
  V(c, 366, 124, 108, S3); V(c, 394, 124, 108, S3);                                     // guide rods
  for (let y = 134; y < 232; y += 4) {
    R(c, 360, y, 40, 3, S1); H(c, 360, y, 40, S2); H(c, 360, y + 2, 40, K2);
    R(c, 373, y + 1, 14, 1, K3);
  }
  R(c, 360, 170, 40, 3, YEL); R(c, 356, 171, 8, 1, K0); R(c, 398, 171, 6, 1, K0);          // selector pin
  R(c, 360, 134 - 1, 40, 1, K0);
  disc(c, 362, 126, 4, K1); disc(c, 362, 126, 2, S2); disc(c, 398, 126, 4, K1); disc(c, 398, 126, 2, S2);
  line(c, 357, 126, 355, 174, S3); line(c, 403, 126, 405, 168, S3);
  R(c, 352, 174, 7, 2, K1); R(c, 402, 168, 7, 2, K1);                                      // handles
  R(c, 372, 218, 24, 5, K1); H(c, 372, 218, 24, K4); R(c, 380, 223, 6, 17, K2);            // seat
  text(c, 'KG', 378, 128, K0);
  // --- motivational posters
  const poster = (x, y, w, h, bg, lines, fg) => {
    R(c, x - 2, y - 2, w + 4, h + 4, WH); R(c, x - 1, y - 1, w + 2, h + 2, K2); R(c, x, y, w, h, bg);
    lines.forEach((t, i) => text(c, t, x + Math.round((w - textW(t)) / 2), y + 5 + i * 8, fg));
  };
  poster(418, 128, 26, 36, K0, ['NO', 'PAIN', 'NO', 'GAIN'], YEL);
  H(c, 420, 134, 22, RED);
  poster(450, 126, 26, 38, RED, ['LIFT', 'MORE', 'EVERY', 'DAY'], WH);
  // --- treadmill (x 410..470)
  R(c, 410, 214, 58, 2, K1);                                                           // deck rail
  R(c, 412, 226, 56, 8, S3); H(c, 412, 226, 56, WH); H(c, 412, 233, 56, S1); R(c, 412, 234, 56, 2, K2);
  R(c, 408, 212, 12, 22, K3); H(c, 408, 212, 12, K5); V(c, 408, 212, 22, K4);           // motor housing
  R(c, TM_B0 - 2, TM_Y - 2, TM_B1 - TM_B0 + 4, 7, K0);                                  // belt frame
  R(c, TM_B0, TM_Y, TM_B1 - TM_B0, 3, K1);                                              // belt (stripes: overlay)
  R(c, 414, 236, 4, 4, K2); R(c, 460, 236, 4, 4, K2);
  R(c, 414, 178, 4, 38, S3); V(c, 414, 178, 38, WH); V(c, 417, 178, 38, S1);            // mast
  R(c, 408, 168, 18, 12, K1); H(c, 408, 168, 18, K5); R(c, 410, 170, 14, 6, K0); R(c, 411, 171, 12, 4, LCD);
  text(c, '8.5', 412, 171, K1);
  line(c, 418, 184, 456, 190, S2); line(c, 418, 186, 456, 192, S1);                      // handrail
  R(c, 454, 188, 4, 28, S3); V(c, 454, 188, 28, WH); V(c, 457, 188, 28, S1);            // rear rail post
  // --- water cooler
  R(c, 472, 206, 16, 34, K7); V(c, 472, 206, 34, WH); V(c, 487, 206, 34, S2); H(c, 472, 206, 16, S3);
  R(c, 474, 214, 12, 5, BLUE); R(c, 479, 219, 3, 3, RED);
  R(c, 474, 224, 12, 12, S3); H(c, 474, 224, 12, K5);
  R(c, 474, 178, 12, 28, '#7cc4ef'); R(c, 475, 180, 2, 22, '#bfe6ff'); R(c, 474, 192, 12, 14, '#4a9ae0');
  sparse(c, 474, 186, 12, 8, '#4a9ae0', 0.4); R(c, 477, 174, 6, 4, '#7cc4ef'); R(c, 476, 172, 8, 2, K4);
  // --- wall clock
  disc(c, CLK_X, CLK_Y, 12, K1); disc(c, CLK_X, CLK_Y, 10, WH); disc(c, CLK_X, CLK_Y, 11, K3); disc(c, CLK_X, CLK_Y, 9, K7);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    R(c, CLK_X + Math.round(Math.sin(a) * 8), CLK_Y - Math.round(Math.cos(a) * 8), 1, 1, K1);
  }
  line(c, CLK_X, CLK_Y, CLK_X - 4, CLK_Y - 3, K0); line(c, CLK_X, CLK_Y, CLK_X + 5, CLK_Y - 6, K0);
  // --- trophy shelf (x 498..576)
  R(c, 496, 116, 82, 64, WOODD); R(c, 498, 118, 78, 60, '#2a1a10'); sparse(c, 498, 118, 78, 60, WOODD, 0.25);
  R(c, 496, 116, 82, 2, WOOD); R(c, 496, 178, 82, 2, WOOD); V(c, 496, 116, 64, WOOD); V(c, 577, 116, 64, K0);
  R(c, 496, 146, 82, 3, WOOD); H(c, 496, 146, 82, '#a46d38'); R(c, 496, 149, 82, 1, K0);
  R(c, 496, 176, 82, 3, WOOD); H(c, 496, 176, 82, '#a46d38');
  cup(c, 512, 146, 3); cup(c, 534, 146, 2); cup(c, 552, 146, 3); cup(c, 568, 146, 1);
  cup(c, 508, 176, 1); cup(c, 524, 176, 2); cup(c, 560, 176, 3);
  R(c, 536, 156, 14, 18, WOOD); R(c, 537, 157, 12, 16, K0); R(c, 538, 159, 10, 3, GOLD);
  text(c, '1ST', 538, 164, GOLD); text(c, 'NOVA', 536 - 0, 169, S3);
  // medals hanging
  for (let i = 0; i < 3; i++) { V(c, 502 + i * 5, 150, 6, i === 1 ? BLUE : RED); disc(c, 502 + i * 5, 158, 2, GOLD); }
  return L;
}

// ----------------------------------------------------------- NEAR layer
function buildNear(kit) {
  const L = kit.layer(1.0), c = L.ctx, W = L.w, VH = kit.VH, FY = kit.FLOOR_Y;
  // rubber floor
  kit.perspectiveFloor(c, 0, FY, W, VH, { near: '#3d4048', far: '#25272d', line: '#2a2c32', rows: 4, cols: 24, converge: 0.2 });
  speckle(c, 0, FY, W, VH - FY, '#5a5e69', 700, 5);
  speckle(c, 0, FY, W, VH - FY, K0, 600, 6);
  speckle(c, 0, FY, W, VH - FY, ORG, 36, 7);
  speckle(c, 0, FY, W, VH - FY, '#4a6a9a', 30, 8);
  speckle(c, 0, FY, W, VH - FY, K6, 40, 9);
  // sun patches on the floor
  for (let i = 0; i < 6; i++) shaft(c, 40 + i * 130, FY + 1, VH, 34, 1.3, '#a8aab4', 0.22);
  // yellow boundary stripe
  R(c, 0, 249, W, 3, '#e8c020'); H(c, 0, 249, W, '#fff080'); H(c, 0, 252, W, '#a88a10');
  for (let x = 6; x < W; x += 28) R(c, x, 249, 8, 3, '#ffe060');
  // competition platform edge
  R(c, 120, 258, 480, 6, '#4a4e59'); H(c, 120, 258, 480, K5); sparse(c, 120, 259, 480, 5, K6, 0.1);
  R(c, 120, 264, 480, VH - 264, WOOD); H(c, 120, 264, 480, '#a46d38'); H(c, 120, 265, 480, YEL);
  for (let x = 120; x < 600; x += 16) V(c, x, 266, VH - 266, WOODD);
  H(c, 120, VH - 1, 480, WOODD);
  R(c, 116, 258, 4, VH - 258, K1); R(c, 600, 258, 4, VH - 258, K1); V(c, 116, 258, VH - 258, K4);
  // kick plate / ledge at the far edge of the floor (y 236..239)
  R(c, 0, 236, W, 4, K4); H(c, 0, 236, W, S3); H(c, 0, 237, W, K5); H(c, 0, 239, W, K1);
  for (let x = 8; x < W; x += 32) { R(c, x, 237, 2, 2, K2); }
  sparse(c, 0, 238, W, 2, K0, 0.35);
  H(c, 0, 240, W, K0);

  // --- left foreground: plate stand
  R(c, 4, 262, 44, 8, K1); H(c, 4, 262, 44, K4);
  R(c, 24, 226, 6, 36, S1); V(c, 24, 226, 36, S3); V(c, 29, 226, 36, K2);
  for (const [py, cols] of [[238, [RED, K1]], [254, [BLUE, RED]]]) {
    R(c, 10, py, 34, 3, S2); H(c, 10, py, 34, S3);
    cols.forEach((col, i) => { plate(c, 32 + i * 4, py - 7 + i, 4, 16 - 2 * i, col); });
    cols.forEach((col, i) => { plate(c, 16 - i * 4, py - 7 + i, 4, 16 - 2 * i, col); });
  }
  R(c, 22, 222, 10, 4, K4);
  // --- right foreground: bench, towel, shaker
  R(c, 662, 246, 54, 8, K1); H(c, 662, 246, 54, K3); R(c, 662, 247, 54, 2, '#802020');
  R(c, 668, 254, 5, 16, K3); R(c, 704, 254, 5, 16, K3); R(c, 664, 266, 14, 4, K1); R(c, 700, 266, 14, 4, K1);
  R(c, 676, 238, 22, 9, WH); H(c, 676, 238, 22, K7); R(c, 676, 243, 22, 4, B3);
  for (let i = 0; i < 5; i++) V(c, 678 + i * 4, 238, 9, K7);
  R(c, 696, 246, 4, 7, K7); R(c, 678, 247, 4, 8, B3);
  R(c, 703, 224, 9, 22, '#6ab8e8'); R(c, 704, 226, 2, 18, '#bfe6ff'); R(c, 703, 236, 9, 10, '#d04070');
  R(c, 702, 220, 11, 4, K1); R(c, 705, 217, 5, 3, K2); H(c, 703, 235, 9, WH);
  return L;
}

// ----------------------------------------------------------- stage
export const stage = defineStage({
  id: 'gym',
  name: { en: 'IRON GYM', es: 'GIMNASIO DE HIERRO' },
  build(kit) { return [buildFar(kit), buildMid(kit), buildNear(kit)]; },
  overlay(ctx, camX, frame) {
    const o5 = Math.round(camX * 0.5);
    // ceiling fans: 3 blade poses
    const pose = Math.floor(frame / 5) % 3;
    for (const fx of FAN_X) {
      const x = fx - o5, y = FAN_Y + 1;
      if (pose === 0) { R(ctx, x - 30, y, 24, 2, WOOD); R(ctx, x + 6, y, 24, 2, WOOD); R(ctx, x - 5, y + 4, 10, 2, WOODD); }
      else if (pose === 1) { R(ctx, x - 26, y - 1, 20, 2, WOOD); R(ctx, x + 8, y + 3, 18, 2, WOODD); R(ctx, x - 10, y + 6, 14, 2, WOOD); }
      else { R(ctx, x - 24, y + 3, 18, 2, WOODD); R(ctx, x + 6, y - 1, 20, 2, WOOD); R(ctx, x + 3, y + 5, 12, 2, WOODD); }
    }
    // treadmill belt stripes
    const tx = TM_B0 - o5, sh = Math.floor(frame / 2);
    for (let k = 0; k < 4; k++) R(ctx, tx + ((k * 11 + sh) % 44), TM_Y, 2, 3, K4);
    // clock second hand
    const a = (frame / 60) * (Math.PI / 30), cx = CLK_X - o5;
    line(ctx, cx, CLK_Y, cx + Math.round(Math.sin(a) * 8), CLK_Y - Math.round(Math.cos(a) * 8), RED);
    // punching bag swinging
    const sw = Math.round(Math.sin(frame * 0.04) * 4), bx = BAG_X - o5;
    const seg = [[0, 150, 18, 0], [1, 168, 18, 0], [2, 186, 17, 0]];
    R(ctx, bx - 1 + Math.round(sw * 0.15), BAG_TOP - 8, 3, 8, S2);
    seg.forEach(([i, y, h]) => {
      const dx = Math.round(sw * (i + 1) / 3);
      R(ctx, bx - 10 + dx, y, 21, h, '#9a2020');
      R(ctx, bx - 10 + dx, y, 4, h, '#6a1414');
      R(ctx, bx - 4 + dx, y, 3, h, '#e05050');
    });
    R(ctx, bx - 11 + Math.round(sw / 3), BAG_TOP, 23, 3, K1);
    R(ctx, bx - 10 + sw, 202, 21, 2, K1);
    R(ctx, bx - 11 + Math.round(sw * 2 / 3), 178, 23, 2, K1);
  },
});
