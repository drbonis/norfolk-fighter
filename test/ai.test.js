import test from 'node:test';
import assert from 'node:assert/strict';
import { createAI } from '../js/ai.js';

function fighter(index, x, facing, extra = {}) {
  return {
    index, x, y: 0, vy: 0, facing, state: 'idle', hp: 100, maxHp: 100,
    onGround: true, attack: null, def: { special: { id: 'fireball' }, passive: null },
    ...extra,
  };
}
function mkMatch(phase = 'fight') {
  return { phase, frame: 0, timer: 99, projectiles: [] };
}
function run(ai, match, me, opp, steps) {
  const cmds = [];
  for (let i = 0; i < steps; i++) {
    match.frame = i;
    cmds.push(ai.decide(match, me, opp));
  }
  return cmds;
}
function lcg(seed) {
  let s = seed;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

test('moves toward a far opponent', () => {
  for (const diff of [0, 0.5, 1]) {
    const ai = createAI(diff, lcg(7));
    const me = fighter(0, 150, 1);
    const opp = fighter(1, 675, -1);
    const sum = run(ai, mkMatch(), me, opp, 60).reduce((a, c) => a + c.x * me.facing, 0);
    assert.ok(sum > 0, `difficulty ${diff}: sum ${sum}`);
  }
});

test('attacks an idle opponent in punch range at difficulty 1', () => {
  const ai = createAI(1, lcg(3));
  const me = fighter(0, 300, 1);
  const opp = fighter(1, 345, -1);
  const cmds = run(ai, mkMatch(), me, opp, 60);
  assert.ok(cmds.some(c => c.punch || c.kick || c.special));
});

test('never holds punch/kick/special for two consecutive steps', () => {
  for (const seed of [1, 2, 3]) {
    const ai = createAI(1, lcg(seed));
    const me = fighter(0, 300, 1);
    const opp = fighter(1, 345, -1);
    const cmds = run(ai, mkMatch(), me, opp, 600);
    for (const k of ['punch', 'kick', 'special']) {
      for (let i = 1; i < cmds.length; i++) {
        assert.ok(!(cmds[i][k] && cmds[i - 1][k]), `${k} held at step ${i}`);
      }
    }
    assert.ok(cmds.some(c => c.punch || c.kick || c.special));
  }
});

test('neutral command outside the fight phase', () => {
  const ai = createAI(1, lcg(5));
  const me = fighter(0, 300, 1);
  const opp = fighter(1, 345, -1);
  for (const phase of ['intro', 'ko', 'roundEnd', 'matchEnd']) {
    for (const c of run(ai, mkMatch(phase), me, opp, 30)) {
      assert.deepEqual(c, { x: 0, y: 0, punch: false, kick: false, special: false });
    }
  }
});

test('does not attack while hit or attacking', () => {
  const ai = createAI(1, lcg(9));
  const me = fighter(0, 300, 1, { state: 'hit' });
  const opp = fighter(1, 345, -1);
  assert.ok(run(ai, mkMatch(), me, opp, 120).every(c => !c.punch && !c.kick && !c.special));
  me.state = 'idle'; me.attack = { name: 'punch' };
  assert.ok(run(ai, mkMatch(), me, opp, 120).every(c => !c.punch && !c.kick && !c.special));
});
