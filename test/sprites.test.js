import { test } from 'node:test';
import assert from 'node:assert';
import { STYLES, ANIM_NAMES, getAnimFrames, renderPose, POSES, ATTACK_TOTAL, handWorld, ramp, createBuffer, drawFloorShadow } from '../js/sprites.js';
import { ATTACKS } from '../js/engine.js';
import { FIGHT_TURN } from '../js/poses.js';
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

test('ramp gives six distinct tones from dark to light', () => {
  for (const c of ['#8040c0', '#d9a066']) {
    const r = ramp(c);
    assert.strictEqual(r.length, 6);
    const lum = (t) => 0.299 * t[0] + 0.587 * t[1] + 0.114 * t[2];
    for (let i = 0; i < 6; i++) {
      assert.strictEqual(r[i][3], 255, c + ' alpha ' + i);
      if (i > 0) assert.ok(lum(r[i]) > lum(r[i - 1]), c + ' luminance at ' + i);
    }
  }
});

function renderJaxIdle() {
  const buf = createBuffer();
  renderPose(FIGHTERS[0].body, POSES.idle[0], 'boxer', buf);
  return buf;
}

test('a rendered frame uses more than three tones of the trouser colour', () => {
  const buf = renderJaxIdle();
  const d = buf.data;
  const all = new Set();
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 255) all.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]);
  }
  const tones = new Set(ramp('#2d4a8a').map((t) => t[0] + ',' + t[1] + ',' + t[2]));
  const hits = [...all].filter((c) => tones.has(c));
  assert.ok(hits.length >= 5, 'trouser tones found: ' + hits.length);
  assert.ok(all.size >= 20, 'distinct colours: ' + all.size);
});

test('overlapping parts get a contour line', () => {
  const buf = renderJaxIdle();
  const { id, data } = buf;
  const w = buf.w ?? buf.width, h = buf.h ?? buf.height;
  assert.ok(w && h, 'buffer size');
  const ids = new Set();
  for (const v of id) if (v) ids.add(v);
  assert.ok(ids.size >= 6, 'distinct ids: ' + ids.size);
  let touch = false;
  for (let y = 0; y < h && !touch; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x, a = id[i];
      if (!a || data[i * 4 + 3] !== 255) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const b = id[ny * w + nx];
        if (b && b !== a) { touch = true; break; }
      }
      if (touch) break;
    }
  }
  assert.ok(touch, 'no touching parts');
});

test('the floor shadow is a dithered oval', () => {
  const pixels = [];
  const ctx = { fillStyle: '', fillRect(x, y, w, h) { pixels.push([x, y]); } };
  drawFloorShadow(ctx, 100, 240, 40, 1);
  assert.ok(pixels.length > 60, 'count ' + pixels.length);
  for (const [x, y] of pixels) {
    assert.ok(y >= 235 && y <= 245, 'y ' + y);
    assert.ok(x >= 70 && x <= 130, 'x ' + x);
  }
  assert.ok(pixels.some(([x, y]) => y === 240 && x === 100), 'centre pixel');
  assert.ok(pixels.length < 61 * 11, 'not a filled rect');
});

test('every style has a turnIn rotation and win starts with a turn', () => {
  for (const st of Object.keys(STYLES)) {
    const t = getAnimFrames(st, 'turnIn');
    assert.strictEqual(t.length, 7, st + ' turnIn length');
    assert.strictEqual(t[0].turn, 1, st + ' turnIn first');
    assert.ok(Math.abs(t[t.length - 1].turn - FIGHT_TURN) < 1e-9, st + ' turnIn last');
    for (let i = 1; i < t.length; i++) assert.ok(t[i].turn <= t[i - 1].turn + 1e-12, st + ' non-increasing');
    const w = getAnimFrames(st, 'win');
    assert.ok(Math.abs(w[0].turn - FIGHT_TURN) < 1e-9, st + ' win first');
    assert.strictEqual(w[w.length - 1].turn, 1, st + ' win last');
  }
});

test('fight poses use the three-quarter view and intro faces the camera', () => {
  for (const st of Object.keys(STYLES)) {
    for (const a of ['idle', 'walk', 'punch', 'kick']) {
      for (const f of getAnimFrames(st, a)) assert.strictEqual(f.turn, FIGHT_TURN, st + '.' + a);
    }
    for (const f of getAnimFrames(st, 'intro')) assert.strictEqual(f.turn, 1, st + '.intro');
  }
});

test('turning to the camera widens the torso', () => {
  const body = FIGHTERS[0].body;
  const width = (pose) => {
    const b = renderPose(body, pose, 'boxer').buf;
    let min = Infinity, max = -1;
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
      if (b.data[(y * b.w + x) * 4 + 3] > 0) { if (x < min) min = x; if (x > max) max = x; }
    }
    return max - min;
  };
  const front = Object.assign({}, POSES.intro[0], { turn: 1 });
  const side = Object.assign({}, POSES.intro[0], { turn: FIGHT_TURN });
  assert.ok(width(front) > width(side), width(front) + ' vs ' + width(side));
});
