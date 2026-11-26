import { test } from 'node:test';
import assert from 'node:assert';
import { createMatch, step } from '../js/engine.js';
import { getFighter, FIGHTERS } from '../js/fighters.js';

const N = { x: 0, y: 0, punch: false, kick: false, special: false };
const cmd = (o) => Object.assign({}, N, o);

function startFight(p1 = 'jax', p2 = 'kenji') {
  const m = createMatch({ p1Def: getFighter(p1), p2Def: getFighter(p2) });
  while (m.phase === 'intro') m.step(N, N);
  return m;
}
function approach(m) {
  // walk p1 toward p2 until close
  for (let i = 0; i < 200 && m.fighters[1].x - m.fighters[0].x > 45; i++) m.step(cmd({ x: 1 }), N);
}
const run = (m, c1, c2, n) => { for (let i = 0; i < n; i++) m.step(c1, c2); };

test('intro leads to fight phase and a fight event', () => {
  const m = createMatch({ p1Def: getFighter('jax'), p2Def: getFighter('kenji') });
  let sawFight = false;
  while (m.phase === 'intro') { m.step(N, N); if (m.events.some((e) => e.type === 'fight')) sawFight = true; }
  assert.strictEqual(m.phase, 'fight');
  assert.ok(sawFight);
});

test('a punch in range damages the opponent and emits a hit event', () => {
  const m = startFight();
  approach(m);
  const hp = m.fighters[1].hp;
  let hit = false;
  m.step(cmd({ punch: true }), N);
  run(m, N, N, 10);
  // events are per step; scan by re-running
  const m2 = startFight(); approach(m2);
  m2.step(cmd({ punch: true }), N);
  for (let i = 0; i < 12; i++) { m2.step(N, N); if (m2.events.some((e) => e.type === 'hit')) hit = true; }
  assert.ok(m.fighters[1].hp < hp, 'hp should drop');
  assert.ok(hit, 'hit event expected');
});

test('holding back blocks a punch (no damage, block event)', () => {
  const m = startFight();
  approach(m);
  const hp = m.fighters[1].hp;
  let block = false;
  m.step(cmd({ punch: true }), cmd({ x: 1 })); // p2 faces left, so holding x=1 is "back"
  for (let i = 0; i < 12; i++) { m.step(N, cmd({ x: 1 })); if (m.events.some((e) => e.type === 'block')) block = true; }
  assert.strictEqual(m.fighters[1].hp, hp);
  assert.ok(block);
});

test('sweep must be crouch-blocked: standing block fails', () => {
  const m = startFight();
  approach(m);
  const hp = m.fighters[1].hp;
  m.step(cmd({ y: 1, kick: true }), cmd({ x: 1 }));
  for (let i = 0; i < 20; i++) m.step(cmd({ y: 1 }), cmd({ x: 1 }));
  assert.ok(m.fighters[1].hp < hp, 'sweep should hit a standing blocker');
  assert.ok(['knockdown', 'getup', 'idle'].includes(m.fighters[1].state));
});

test('jump leaves the ground and lands', () => {
  const m = startFight();
  m.step(cmd({ y: -1 }), N);
  assert.strictEqual(m.fighters[0].onGround, false);
  let landed = false;
  for (let i = 0; i < 120; i++) { m.step(N, N); if (m.events.some((e) => e.type === 'land' && e.who === 0)) landed = true; }
  assert.ok(landed);
  assert.strictEqual(m.fighters[0].y, 0);
});

test('fireball special spawns a projectile that hits', () => {
  const m = startFight('kenji', 'jax');
  const hp = m.fighters[1].hp;
  m.step(cmd({ special: true }), N);
  assert.strictEqual(m.fighters[0].state, 'special');
  let spawned = false;
  for (let i = 0; i < 90; i++) { m.step(N, N); if (m.projectiles.length) spawned = true; }
  assert.ok(spawned);
  assert.ok(m.fighters[1].hp < hp);
  assert.ok(m.fighters[0].specialUsed);
});

test('every special runs to completion and returns to idle', () => {
  for (const id of ['jax', 'kenji', 'morgana', 'brick', 'nova', 'lili']) {
    const m = startFight(id, 'kenji');
    m.step(cmd({ special: true }), N);
    assert.strictEqual(m.fighters[0].state, 'special', id);
    for (let i = 0; i < 80; i++) m.step(N, N);
    assert.ok(['idle', 'walk'].includes(m.fighters[0].state), id + ' back to idle, got ' + m.fighters[0].state);
    assert.ok(m.fighters[0].visible);
  }
});

test('KO ends the round, winner gets the point, next round starts', () => {
  const m = startFight();
  m.fighters[1].hp = 5;
  approach(m);
  m.step(cmd({ kick: true }), N);
  let ko = false;
  for (let i = 0; i < 20; i++) { m.step(N, N); if (m.events.some((e) => e.type === 'ko')) ko = true; }
  assert.ok(ko);
  assert.strictEqual(m.phase, 'ko');
  for (let i = 0; i < 400 && m.phase !== 'intro'; i++) m.step(N, N);
  assert.strictEqual(m.wins[0], 1);
  assert.strictEqual(m.round, 2);
  assert.strictEqual(m.fighters[1].hp, m.fighters[1].maxHp);
});

test('two round wins end the match', () => {
  const m = startFight();
  for (let r = 0; r < 2; r++) {
    while (m.phase === 'intro') m.step(N, N);
    m.fighters[1].hp = 1; approach(m);
    m.step(cmd({ punch: true }), N);
    for (let i = 0; i < 600 && m.phase !== 'intro' && m.phase !== 'matchEnd'; i++) m.step(N, N);
  }
  assert.strictEqual(m.phase, 'matchEnd');
  assert.strictEqual(m.winner, 0);
});

test('time over gives the round to the fighter with more hp', () => {
  const m = startFight();
  m.timer = 0.02; m.fighters[0].hp = 50;
  for (let i = 0; i < 5; i++) m.step(N, N);
  assert.strictEqual(m.phase, 'roundEnd');
  assert.strictEqual(m.roundWinner, 1);
});

test('fighters stay inside the stage and never overlap too much', () => {
  const m = startFight();
  for (let i = 0; i < 300; i++) m.step(cmd({ x: 1 }), cmd({ x: -1 }));
  const [a, b] = m.fighters;
  assert.ok(Math.abs(b.x - a.x) >= 30);
  for (let i = 0; i < 400; i++) m.step(cmd({ x: -1 }), cmd({ x: -1 }));
  assert.ok(a.x >= 21 && b.x >= 21);
});

test('direction + button selects the strong and spinning variants', () => {
  const m = startFight();
  const f = m.fighters[0];
  m.step(cmd({ x: 1, punch: true }), N);
  assert.strictEqual(f.anim, 'punchF');
  run(m, N, N, 30);
  m.step(cmd({ x: -1, kick: true }), N);
  assert.strictEqual(f.anim, 'kickB');
  run(m, N, N, 40);
  m.step(cmd({ kick: true }), N);
  assert.strictEqual(f.anim, 'kick');
});

test('the ribbon throw flies out and back and can hit twice', () => {
  const m = startFight('lili', 'brick');
  const [lili, brick] = m.fighters;
  while (brick.x - lili.x > 150) m.step(cmd({ x: 1 }), N);
  run(m, N, N, 5);
  const hp0 = brick.hp;
  m.step(cmd({ special: true }), N);
  assert.strictEqual(lili.state, 'special');
  let hits = 0, maxTip = 0, sawTip = false;
  for (let i = 0; i < 60 && lili.state === 'special'; i++) {
    m.step(N, N);
    if (lili.ribbonTip) { sawTip = true; maxTip = Math.max(maxTip, lili.ribbonTip.x - lili.x); }
    hits += m.events.filter((e) => e.type === 'hit').length;
  }
  assert.ok(sawTip, 'ribbon tip exposed during the special');
  assert.ok(maxTip > 180, 'ribbon reaches far: ' + maxTip);
  assert.strictEqual(hits, 2);
  assert.ok(brick.hp < hp0);
  assert.strictEqual(lili.ribbonTip, null);
});

test('the protein shake flies in an arc and splashes', () => {
  const m = startFight('nova', 'jax');
  const [nova, jax] = m.fighters;
  m.step(cmd({ special: true }), N);
  assert.strictEqual(nova.state, 'special');
  let shake = null, minVy = 0;
  for (let i = 0; i < 12 && !shake; i++) { m.step(N, N); shake = m.projectiles.find((p) => p.kind === 'shake'); }
  assert.ok(shake, 'shake projectile created');
  assert.ok(shake.vy < 0 && shake.g > 0);
  let ended = false, landedX = 0;
  for (let i = 0; i < 200 && !ended; i++) {
    m.step(N, N);
    const p = m.projectiles.find((q) => q.kind === 'shake');
    if (p) minVy = Math.min(minVy, p.vy);
    const sp = m.events.find((e) => e.type === 'splash');
    if (sp) { ended = true; landedX = sp.x; }
  }
  assert.ok(ended, 'the shake splashed');
  assert.ok(landedX > nova.x + 80, 'it travelled forward: ' + (landedX - nova.x));
  assert.ok(!m.projectiles.some((q) => q.kind === 'shake'));
});

test('fighters face the camera in the intro, then turn into the idle stance', () => {
  const m = createMatch({ p1Def: FIGHTERS[0], p2Def: FIGHTERS[3], stageId: 'docks' });
  const n = { x: 0, y: 0, punch: false, kick: false, special: false };
  const run = (k) => { for (let i = 0; i < k; i++) step(m, n, n); };
  run(100);
  assert.strictEqual(m.phase, 'intro');
  assert.strictEqual(m.fighters[0].anim, 'intro');
  run(52);
  assert.strictEqual(m.phase, 'fight');
  assert.strictEqual(m.fighters[0].anim, 'turnIn');
  assert.strictEqual(m.fighters[1].anim, 'turnIn');
  run(8);
  assert.strictEqual(m.fighters[0].anim, 'idle');
});

