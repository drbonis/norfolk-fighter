import { test } from 'node:test';
import assert from 'node:assert';
import { STYLES, ANIM_NAMES, getAnimFrames, renderPose, POSES, ATTACK_TOTAL, handWorld } from '../js/sprites.js';
import { ATTACKS } from '../js/engine.js';
import { FIGHTERS } from '../js/fighters.js';

test('every style expands every animation and attack totals match the engine', () => {
  for (const st of Object.keys(STYLES)) {
    for (const a of ANIM_NAMES) {
      const frames = getAnimFrames(st, a);
      assert.ok(frames.length > 0, st + '.' + a);
      const total = frames.reduce((s, f) => s + f.dur, 0);
      if (ATTACK_TOTAL[a]) assert.strictEqual(total, ATTACK_TOTAL[a], st + '.' + a + ' total');
    }
  }
  for (const [name, a] of Object.entries(ATTACKS)) {
    assert.strictEqual(a.startup + a.active + a.recovery, ATTACK_TOTAL[a.anim], name + ' engine timing');
  }
});

test('flipped poses mirror the head and hand anchors', () => {
  const body = FIGHTERS[0].body;
  const key = POSES.kickB.find((k) => k.flip);
  const flipped = renderPose(body, key, 'boxer');
  const plain = renderPose(body, Object.assign({}, key, { flip: false }), 'boxer');
  assert.ok(flipped.flip && !plain.flip);
  assert.strictEqual(flipped.hand.x, -plain.hand.x);
  assert.strictEqual(flipped.hand.a, -plain.hand.a);
  assert.strictEqual(flipped.head.x, -(plain.head.x + 36));
  const w = handWorld({ hand: plain.hand }, 100, 200, -1);
  assert.strictEqual(w.x, 100 - plain.hand.x);
  assert.strictEqual(w.y, 200 + plain.hand.y);
});

test('the gymnast stands on tiptoe in idle and walk', () => {
  for (const a of ['idle', 'walk']) for (const f of getAnimFrames('gymnast', a)) {
    assert.ok(f.bFoot >= 50 && f.fFoot >= 50, a + ' pointed feet');
  }
});
