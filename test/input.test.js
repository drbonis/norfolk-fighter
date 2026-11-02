import { test } from 'node:test';
import assert from 'node:assert';
import { matchSequenceIn } from '../js/input.js';

const E = (t, dir, btn = null) => ({ dir, btn, t });
const fireball = ['2', '3', '6', 'P'];

test('quarter circle forward + P facing right matches', () => {
  const h = [E(10, 2), E(12, 3), E(14, 6), E(16, 6, 'P')];
  assert.strictEqual(matchSequenceIn(h, fireball, 1, 16), true);
});

test('facing left needs mirrored directions', () => {
  const h = [E(10, 2), E(12, 1), E(14, 4), E(16, 4, 'P')];
  assert.strictEqual(matchSequenceIn(h, fireball, -1, 16), true);
  assert.strictEqual(matchSequenceIn(h, fireball, 1, 16), false);
  const h2 = [E(10, 2), E(12, 3), E(14, 6), E(16, 6, 'P')];
  assert.strictEqual(matchSequenceIn(h2, fireball, -1, 16), false);
});

test('outside the time window fails', () => {
  const h = [E(10, 2), E(12, 3), E(14, 6), E(16, 6, 'P')];
  assert.strictEqual(matchSequenceIn(h, fireball, 1, 16, 5), false);
  assert.strictEqual(matchSequenceIn(h, fireball, 1, 16, 6), true);
});

test('extra inputs in between are allowed', () => {
  const h = [E(8, 8), E(10, 2), E(11, 5), E(12, 3), E(13, 9), E(14, 6), E(15, 5, 'K'), E(16, 6, 'P')];
  assert.strictEqual(matchSequenceIn(h, fireball, 1, 16), true);
});

test('wrong button fails, exact match only', () => {
  const h = [E(10, 2), E(12, 3), E(14, 6), E(16, 6, 'K')];
  assert.strictEqual(matchSequenceIn(h, fireball, 1, 16), false);
  const hs = [E(10, 2), E(12, 3), E(14, 6), E(16, 6, 'S')];
  assert.strictEqual(matchSequenceIn(hs, fireball, 1, 16), false);
});

test('newest entry t !== now fails', () => {
  const h = [E(10, 2), E(12, 3), E(14, 6), E(16, 6, 'P')];
  assert.strictEqual(matchSequenceIn(h, fireball, 1, 17), false);
});

test('button entry dir can satisfy last direction', () => {
  const h = [E(10, 4), E(12, 6, 'K')];
  assert.strictEqual(matchSequenceIn(h, ['4', '6', 'K'], 1, 12), true);
});

test('order matters', () => {
  const h = [E(10, 6), E(12, 3), E(14, 2), E(16, 2, 'P')];
  assert.strictEqual(matchSequenceIn(h, fireball, 1, 16), false);
});

test('holding down and pressing K is a single "down", not "down, down"', () => {
  const h = [{ dir: 5, btn: null, t: 1 }, { dir: 2, btn: null, t: 250 }, { dir: 2, btn: 'K', t: 262 }];
  assert.strictEqual(matchSequenceIn(h, ['2', '2', 'K'], 1, 262, 30), false);
  const h2 = [{ dir: 2, btn: null, t: 250 }, { dir: 5, btn: null, t: 254 }, { dir: 2, btn: null, t: 258 }, { dir: 2, btn: 'K', t: 262 }];
  assert.strictEqual(matchSequenceIn(h2, ['2', '2', 'K'], 1, 262, 30), true);
});
