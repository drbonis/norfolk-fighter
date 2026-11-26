import { test } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import { FIGHTERS } from '../js/fighters.js';
import { LOOKS, paintHead } from '../js/headart.js';
import { HEAD_W, HEAD_H } from '../js/config.js';
import { headView, headImage, HEAD_FRONT_TURN, getAnimFrames } from '../js/sprites.js';
import { FIGHT_TURN } from '../js/poses.js';
import { pickHead, VIEWS } from '../js/faces.js';

const alpha = (d, x, y) => d[(y * HEAD_W + x) * 4 + 3];
function stats(d) {
  let opaque = 0;
  const colours = new Set();
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] > 0) { opaque++; colours.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]); }
  }
  return { opaque, colours: colours.size };
}

test('every fighter has a look and painted heads of the right size and richness', () => {
  for (const def of FIGHTERS) {
    assert.ok(LOOKS[def.id], def.id + ' has a LOOKS entry');
    for (const view of VIEWS) {
      const d = paintHead(def, view);
      assert.strictEqual(d.length, HEAD_W * HEAD_H * 4, def.id + ' ' + view + ' size');
      const s = stats(d);
      assert.ok(s.opaque > 500, def.id + ' ' + view + ' opaque ' + s.opaque);
      assert.ok(s.colours >= 12, def.id + ' ' + view + ' colours ' + s.colours);
    }
  }
});

test('heads have a neck stub on the bottom row and a clear top-left corner', () => {
  for (const def of FIGHTERS) {
    for (const view of VIEWS) {
      const d = paintHead(def, view);
      let n = 0;
      for (let x = 0; x < HEAD_W; x++) if (alpha(d, x, HEAD_H - 1) > 0) n++;
      assert.ok(n > 0, def.id + ' ' + view + ' bottom row');
    }
    assert.strictEqual(alpha(paintHead(def, 'front'), 0, 0), 0, def.id + ' corner');
  }
});

test('side heads look right (back of the head on the left, mass shifted left of the front view)', () => {
  const extent = (d) => {
    let min = HEAD_W, sum = 0, n = 0;
    for (let y = 0; y < HEAD_H; y++) {
      for (let x = 0; x < HEAD_W; x++) {
        if (alpha(d, x, y)) { min = Math.min(min, x); sum += x; n++; }
      }
    }
    return { min, mean: sum / n };
  };
  for (const def of FIGHTERS) {
    const side = extent(paintHead(def, 'side'));
    const front = extent(paintHead(def, 'front'));
    assert.ok(side.min < front.min, def.id + ' side reaches farther left (hair/back)');
    assert.ok(side.mean < front.mean, def.id + ' side mass is left of the front mass');
  }
});

test('paintHead is deterministic and front differs from side', () => {
  for (const def of FIGHTERS) {
    assert.deepStrictEqual(paintHead(def, 'front'), paintHead(def, 'front'), def.id + ' front');
    assert.deepStrictEqual(paintHead(def, 'side'), paintHead(def, 'side'), def.id + ' side');
    assert.notDeepStrictEqual(paintHead(def, 'front'), paintHead(def, 'side'), def.id + ' views differ');
  }
});

test('PNG files exist with signature and 36x40 size', () => {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const def of FIGHTERS) {
    for (const view of VIEWS) {
      const f = new URL('../assets/faces/' + def.id + '-' + view + '.png', import.meta.url);
      assert.ok(fs.existsSync(f), f.pathname + ' exists');
      const b = fs.readFileSync(f);
      assert.ok(b.subarray(0, 8).equals(sig), def.id + ' ' + view + ' signature');
      assert.strictEqual(b.readUInt32BE(16), HEAD_W, def.id + ' ' + view + ' width');
      assert.strictEqual(b.readUInt32BE(20), HEAD_H, def.id + ' ' + view + ' height');
    }
  }
});

test('headView and animation frame views', () => {
  assert.strictEqual(headView(FIGHT_TURN), 'side');
  assert.strictEqual(headView(1), 'front');
  assert.strictEqual(headView(HEAD_FRONT_TURN), 'front');
  for (const st of ['boxer', 'karate']) {
    for (const f of getAnimFrames(st, 'idle')) assert.strictEqual(headView(f.turn), 'side', st + ' idle');
    for (const f of getAnimFrames(st, 'intro')) assert.strictEqual(headView(f.turn), 'front', st + ' intro');
    const t = getAnimFrames(st, 'turnIn');
    assert.strictEqual(headView(t[0].turn), 'front', st + ' turnIn start');
    assert.strictEqual(headView(t[t.length - 1].turn), 'side', st + ' turnIn end');
  }
});

test('headImage mirror rule', () => {
  const faces = { headFor: (def, view) => ({ view }), mirrored: (h) => ({ ...h, m: true }) };
  const def = FIGHTERS[0];
  const m = (view, facing, flip) => !!headImage(faces, def, { view, flip }, facing).m;
  assert.strictEqual(m('side', 1, false), false);
  assert.strictEqual(m('side', -1, false), false);
  assert.strictEqual(m('front', 1, false), false);
  assert.strictEqual(m('front', -1, false), true);
  assert.strictEqual(m('side', 1, true), true);
  assert.strictEqual(headImage(faces, def, { view: 'side', flip: false }, 1).view, 'side');
});

test('pickHead prefers custom, then other, then fallback', () => {
  assert.strictEqual(pickHead('c', 'o', 'f'), 'c');
  assert.strictEqual(pickHead(null, 'o', 'f'), 'o');
  assert.strictEqual(pickHead(null, null, 'f'), 'f');
});
