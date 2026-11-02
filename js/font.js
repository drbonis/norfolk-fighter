// 5x7 bitmap font. '#' = pixel, '.' = empty.
export const GLYPH_W = 5;
export const GLYPH_H = 7;

const E = '.....';
const g = (...rows) => rows;

export const GLYPHS = {
  ' ': g(E, E, E, E, E, E, E),
  A: g('.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'),
  B: g('####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'),
  C: g('.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'),
  D: g('####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'),
  E: g('#####', '#....', '#....', '####.', '#....', '#....', '#####'),
  F: g('#####', '#....', '#....', '####.', '#....', '#....', '#....'),
  G: g('.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.###.'),
  H: g('#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'),
  I: g('.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'),
  J: g('..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'),
  K: g('#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'),
  L: g('#....', '#....', '#....', '#....', '#....', '#....', '#####'),
  M: g('#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'),
  N: g('#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'),
  O: g('.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'),
  P: g('####.', '#...#', '#...#', '####.', '#....', '#....', '#....'),
  Q: g('.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'),
  R: g('####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'),
  S: g('.####', '#....', '#....', '.###.', '....#', '....#', '####.'),
  T: g('#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'),
  U: g('#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'),
  V: g('#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'),
  W: g('#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'),
  X: g('#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'),
  Y: g('#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'),
  Z: g('#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'),
  0: g('.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'),
  1: g('..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'),
  2: g('.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'),
  3: g('####.', '....#', '....#', '.###.', '....#', '....#', '####.'),
  4: g('...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'),
  5: g('#####', '#....', '####.', '....#', '....#', '#...#', '.###.'),
  6: g('.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'),
  7: g('#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'),
  8: g('.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'),
  9: g('.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.'),
  '.': g(E, E, E, E, E, E, '..#..'),
  ',': g(E, E, E, E, E, '..#..', '.#...'),
  ':': g(E, E, '..#..', E, E, '..#..', E),
  ';': g(E, E, '..#..', E, E, '..#..', '.#...'),
  '!': g('..#..', '..#..', '..#..', '..#..', '..#..', E, '..#..'),
  '?': g('.###.', '#...#', '....#', '...#.', '..#..', E, '..#..'),
  "'": g('..#..', '..#..', '.#...', E, E, E, E),
  '"': g('.#.#.', '.#.#.', E, E, E, E, E),
  '-': g(E, E, E, '.###.', E, E, E),
  '+': g(E, '..#..', '..#..', '#####', '..#..', '..#..', E),
  '/': g('....#', '....#', '...#.', '..#..', '.#...', '#....', '#....'),
  '(': g('...#.', '..#..', '.#...', '.#...', '.#...', '..#..', '...#.'),
  ')': g('.#...', '..#..', '...#.', '...#.', '...#.', '..#..', '.#...'),
  '%': g('##..#', '##..#', '...#.', '..#..', '.#...', '#..##', '#..##'),
  '<': g('...#.', '..#..', '.#...', '#....', '.#...', '..#..', '...#.'),
  '>': g('.#...', '..#..', '...#.', '....#', '...#.', '..#..', '.#...'),
  '=': g(E, E, '#####', E, '#####', E, E),
  _: g(E, E, E, E, E, E, '#####'),
  '*': g(E, '#.#.#', '.###.', '#####', '.###.', '#.#.#', E),
  '&': g('.##..', '#..#.', '#.#..', '.#...', '#.#.#', '#..#.', '.##.#'),
  '#': g('.#.#.', '.#.#.', '#####', '.#.#.', '#####', '.#.#.', '.#.#.'),
  '¡': g('..#..', E, '..#..', '..#..', '..#..', '..#..', '..#..'),
  '¿': g('..#..', E, '..#..', '...#.', '....#', '#...#', '.###.'),
};

// Accented glyphs: mark row on top, base letter with one row removed.
function accent(base, mark, drop = 2) {
  const rows = GLYPHS[base].filter((_, i) => i !== drop);
  return [mark, ...rows];
}
Object.assign(GLYPHS, {
  'Á': accent('A', '...#.'),
  'É': accent('E', '...#.'),
  'Í': accent('I', '...#.'),
  'Ó': accent('O', '...#.'),
  'Ú': accent('U', '...#.'),
  'Ñ': accent('N', '.##.#', 6),
  'Ü': accent('U', '.#.#.'),
});

export const UNKNOWN_GLYPH = g('#####', '#...#', '#...#', '#...#', '#...#', '#...#', '#####');

const LOWER_MAP = { 'á': 'Á', 'é': 'É', 'í': 'Í', 'ó': 'Ó', 'ú': 'Ú', 'ñ': 'Ñ', 'ü': 'Ü' };

export function glyphFor(ch) {
  if (GLYPHS[ch]) return GLYPHS[ch];
  if (LOWER_MAP[ch]) return GLYPHS[LOWER_MAP[ch]];
  const up = ch.toUpperCase();
  if (up.length === 1 && GLYPHS[up]) return GLYPHS[up];
  return UNKNOWN_GLYPH;
}

export function textWidth(text, scale = 1, spacing = 1) {
  const n = [...String(text)].length;
  if (n === 0) return 0;
  return (n * GLYPH_W + (n - 1) * spacing) * scale;
}

const cache = new Map();

function glyphCanvas(ch, color, scale) {
  if (typeof document === 'undefined') return null;
  const key = ch + '|' + color + '|' + scale;
  let c = cache.get(key);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = GLYPH_W * scale;
  c.height = GLYPH_H * scale;
  const cx = c.getContext('2d');
  cx.fillStyle = color;
  const rows = glyphFor(ch);
  for (let r = 0; r < GLYPH_H; r++) {
    for (let col = 0; col < GLYPH_W; col++) {
      if (rows[r][col] === '#') cx.fillRect(col * scale, r * scale, scale, scale);
    }
  }
  cache.set(key, c);
  return c;
}

function drawRaw(ctx, text, x, y, scale, color, spacing) {
  const step = (GLYPH_W + spacing) * scale;
  let px = x;
  for (const ch of String(text)) {
    const img = glyphCanvas(ch, color, scale);
    if (img) {
      ctx.drawImage(img, px, y);
    } else {
      ctx.fillStyle = color;
      const rows = glyphFor(ch);
      for (let r = 0; r < GLYPH_H; r++) {
        for (let c = 0; c < GLYPH_W; c++) {
          if (rows[r][c] === '#') ctx.fillRect(px + c * scale, y + r * scale, scale, scale);
        }
      }
    }
    px += step;
  }
}

export function drawText(ctx, text, x, y, opts = {}) {
  const scale = opts.scale || 1;
  const color = opts.color || '#fff';
  const spacing = opts.spacing ?? 1;
  const w = textWidth(text, scale, spacing);
  let sx = x;
  if (opts.align === 'center') sx = x - w / 2;
  else if (opts.align === 'right') sx = x - w;
  sx = Math.round(sx);
  y = Math.round(y);
  if (opts.shadow) drawRaw(ctx, text, sx + scale, y + scale, scale, opts.shadow, spacing);
  drawRaw(ctx, text, sx, y, scale, color, spacing);
}

export function drawTextBox(ctx, text, x, y, opts = {}) {
  const scale = opts.scale || 1;
  const spacing = opts.spacing ?? 1;
  const pad = 2 * scale;
  const w = textWidth(text, scale, spacing);
  let bx = x;
  if (opts.align === 'center') bx = x - w / 2;
  else if (opts.align === 'right') bx = x - w;
  bx = Math.round(bx);
  ctx.fillStyle = opts.background || 'rgba(0,0,0,0.6)';
  ctx.fillRect(bx - pad, Math.round(y) - pad, w + pad * 2, GLYPH_H * scale + pad * 2);
  drawText(ctx, text, bx, y, { ...opts, align: 'left' });
}
