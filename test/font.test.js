import test from 'node:test';
import assert from 'node:assert/strict';
import { GLYPHS, GLYPH_W, GLYPH_H, textWidth, glyphFor, UNKNOWN_GLYPH, drawText } from '../js/font.js';

test('every glyph has 7 rows of 5 chars', () => {
  for (const [k, rows] of Object.entries(GLYPHS)) {
    assert.equal(rows.length, GLYPH_H, k);
    for (const r of rows) {
      assert.equal(r.length, GLYPH_W, k);
      assert.match(r, /^[#.]+$/, k);
    }
  }
});

test('textWidth has no trailing spacing', () => {
  assert.equal(textWidth('AB', 2), 22);
  assert.equal(textWidth('', 2), 0);
});

test('lowercase and accented lowercase map to defined glyphs', () => {
  for (const ch of 'abcxyz') assert.equal(glyphFor(ch), GLYPHS[ch.toUpperCase()]);
  for (const [l, u] of [['á', 'Á'], ['é', 'É'], ['í', 'Í'], ['ó', 'Ó'], ['ú', 'Ú'], ['ñ', 'Ñ'], ['ü', 'Ü']]) {
    assert.ok(GLYPHS[u]);
    assert.equal(glyphFor(l), GLYPHS[u]);
  }
  assert.equal(glyphFor('€'), UNKNOWN_GLYPH);
});

test('drawText works in Node with fillRect fallback', () => {
  let n = 0;
  const ctx = { fillRect() { n++; }, set fillStyle(v) {} };
  drawText(ctx, 'Hi', 0, 0, { scale: 2, shadow: '#000', align: 'center' });
  assert.ok(n > 0);
});
