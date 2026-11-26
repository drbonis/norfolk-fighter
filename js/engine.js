// Combat engine: pure logic, no DOM. See docs/ARCHITECTURE.md "Engine".
import { STAGE_W, GRAVITY, ROUND_TIME, ROUNDS_TO_WIN, FIGHTER_MIN_GAP, FIGHTER_MAX_GAP, VW } from './config.js';
import { getAnimFrames } from './sprites.js';

const WALL = 21;
const WALK_SPEED = 2.4;
const JUMP_VY = -12;
const INTRO_FRAMES = 150;
const KO_FRAMES = 80;
const ROUND_END_FRAMES = 160;

// hitbox: relative to the origin, facing right; y negative = up
export const ATTACKS = {
  punch:       { anim: 'punch', startup: 3, active: 5, recovery: 6, damage: 7, hitbox: { x: 12, y: -96, w: 39, h: 24 }, knockback: 3.3, hitstun: 14, heavy: false },
  kick:        { anim: 'kick', startup: 4, active: 6, recovery: 9, damage: 11, hitbox: { x: 15, y: -69, w: 48, h: 27 }, knockback: 4.8, hitstun: 18, heavy: true },
  // direction + button variants (forward = strong, back = spinning)
  punchF:      { anim: 'punchF', startup: 4, active: 5, recovery: 9, damage: 10, hitbox: { x: 15, y: -99, w: 48, h: 24 }, knockback: 4.5, hitstun: 17, heavy: true },
  punchB:      { anim: 'punchB', startup: 6, active: 5, recovery: 11, damage: 12, hitbox: { x: 12, y: -105, w: 51, h: 30 }, knockback: 5.5, hitstun: 20, heavy: true },
  kickF:       { anim: 'kickF', startup: 5, active: 6, recovery: 12, damage: 13, hitbox: { x: 15, y: -108, w: 54, h: 33 }, knockback: 5, hitstun: 20, heavy: true },
  kickB:       { anim: 'kickB', startup: 7, active: 7, recovery: 13, damage: 15, hitbox: { x: 12, y: -90, w: 60, h: 36 }, knockback: 7, hitstun: 22, heavy: true, knockdown: true },
  crouchPunch: { anim: 'crouchPunch', startup: 4, active: 5, recovery: 6, damage: 6, hitbox: { x: 9, y: -63, w: 36, h: 21 }, knockback: 3, hitstun: 13, heavy: false },
  crouchKick:  { anim: 'crouchKick', startup: 6, active: 6, recovery: 10, damage: 9, hitbox: { x: 9, y: -24, w: 54, h: 21 }, knockback: 3.8, hitstun: 20, heavy: true, low: true, knockdown: true },
  jumpPunch:   { anim: 'jumpPunch', startup: 4, active: 14, recovery: 4, damage: 8, hitbox: { x: 9, y: -93, w: 39, h: 27 }, knockback: 3.8, hitstun: 16, heavy: false, overhead: true },
  jumpKick:    { anim: 'jumpKick', startup: 5, active: 16, recovery: 4, damage: 10, hitbox: { x: 12, y: -72, w: 48, h: 30 }, knockback: 4.5, hitstun: 18, heavy: true, overhead: true },
};
const LOOP_ANIMS = new Set(['idle', 'walk', 'walkBack', 'crouch', 'intro', 'specialPose']);

export const SPECIAL_DURATION = { fireball: 30, bull_rush: 32, ground_quake: 40, teleport_strike: 30, protein_shake: 34, ribbon_lash: 46 };
// Ribbon throw: the stick leaves the hand at frame `start`, flies `flight` frames
// (out and back) and reaches `reach` px beyond the hand offset `hand`.
export const RIBBON = { start: 8, flight: 34, reach: 210, hand: 24 };

function makeFighter(def, index) {
  return {
    index, def, x: 0, y: 0, vx: 0, vy: 0, facing: 1,
    hp: def.stats.hp, maxHp: def.stats.hp,
    state: 'idle', anim: 'idle', animFrame: 0, animTimer: 0,
    attack: null, attackTimer: 0, hasHit: false, hitCount: 0,
    stateTimer: 0, hitstun: 0, invuln: 0, armor: 0, rage: 0,
    onGround: true, crouching: false, visible: true,
    specialUsed: false, jumpsLeft: 0, airAttackUsed: false, prevY: 0,
    cmd: { x: 0, y: 0, punch: false, kick: false, special: false },
    lyingTimer: 0, specialId: null, ribbonTip: null, ribbonBack: false,
  };
}

export function createMatch({ p1Def, p2Def, stageId, rounds = ROUNDS_TO_WIN }) {
  const m = {
    stageId: stageId || p2Def.stage,
    fighters: [makeFighter(p1Def, 0), makeFighter(p2Def, 1)],
    projectiles: [], fx: [], events: [],
    phase: 'intro', phaseTimer: INTRO_FRAMES, round: 1, wins: [0, 0], rounds,
    timer: ROUND_TIME, frame: 0, camX: (STAGE_W - VW) / 2, shake: 0, hitstop: 0,
    winner: -1, roundWinner: -1, lastKo: null,
  };
  resetRound(m);
  return Object.assign(m, { step: (c1, c2) => step(m, c1, c2) });
}

function resetRound(m) {
  const [a, b] = m.fighters;
  for (const f of m.fighters) {
    f.hp = f.maxHp; f.y = 0; f.vx = 0; f.vy = 0; f.onGround = true; f.crouching = false;
    f.attack = null; f.hitstun = 0; f.invuln = 0; f.armor = 0; f.rage = 0; f.visible = true;
    f.stateTimer = 0; f.lyingTimer = 0; f.airAttackUsed = false; f.specialId = null;
    setState(f, 'idle', 'idle');
  }
  a.x = STAGE_W / 2 - 96; b.x = STAGE_W / 2 + 96; a.facing = 1; b.facing = -1;
  m.projectiles = []; m.fx = []; m.timer = ROUND_TIME; m.hitstop = 0;
  m.phase = 'intro'; m.phaseTimer = INTRO_FRAMES; m.roundWinner = -1;
  m.events.push({ type: 'roundStart', round: m.round });
}

export function setState(f, state, anim) {
  f.state = state;
  if (anim && anim !== f.anim) { f.anim = anim; f.animFrame = 0; f.animTimer = 0; }
  else if (anim && !LOOP_ANIMS.has(anim)) { f.animFrame = 0; f.animTimer = 0; }
}
function setAnim(f, anim) { if (anim !== f.anim) { f.anim = anim; f.animFrame = 0; f.animTimer = 0; } }
function animFrames(f) { return getAnimFrames(f.def.style || (f.def.body && f.def.body.style), f.anim); }
export { animFrames };
function advanceAnim(f) {
  const frames = animFrames(f);
  f.animTimer++;
  if (f.animTimer >= frames[f.animFrame].dur) {
    f.animTimer = 0;
    if (f.animFrame < frames.length - 1) f.animFrame++;
    else if (LOOP_ANIMS.has(f.anim)) f.animFrame = 0;
  }
}

function canAct(f) {
  return (f.state === 'idle' || f.state === 'walk' || f.state === 'crouch') && f.onGround;
}
function hurtbox(f) {
  if (f.state === 'knockdown' || f.state === 'ko' || f.state === 'getup' || !f.visible) return null;
  const H = (f.def.body.build && f.def.body.build.height) || 1;
  const h = (f.crouching ? 84 : 117) * H;
  return { x: f.x - 15, y: f.y - h, w: 30, h };
}
function worldBox(f, hb) {
  const x = f.facing > 0 ? f.x + hb.x : f.x - hb.x - hb.w;
  return { x, y: f.y + hb.y, w: hb.w, h: hb.h };
}
function overlaps(a, b) {
  return a && b && a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
function dmgOf(att, base) {
  return Math.round(base * att.def.stats.power * (att.rage > 0 ? 1.5 : 1));
}

// Try to land a hit. Returns 'hit' | 'block' | false.
function applyHit(m, att, vic, def, opts = {}) {
  if (vic.invuln > 0 || !hurtbox(vic)) return false;
  const holdingBack = vic.cmd.x !== 0 && vic.cmd.x === -vic.facing;
  const canBlock = vic.onGround && holdingBack && (vic.state === 'idle' || vic.state === 'walk' || vic.state === 'crouch' || vic.state === 'block' || vic.state === 'crouchBlock');
  let blocked = canBlock && !opts.unblockable;
  if (blocked && def.low && !vic.crouching) blocked = false;
  if (blocked && def.overhead && vic.crouching) blocked = false;
  const dir = att.x <= vic.x ? 1 : -1;  // push direction for the victim
  const kb = def.knockback / (vic.def.stats.weight || 1) * (vic.def.passive === 'heavy' ? 0.7 : 1);
  if (blocked) {
    const chip = opts.chip ? dmgOf(att, opts.chip) : 0;
    vic.hp = Math.max(1, vic.hp - chip);
    setState(vic, vic.crouching ? 'crouchBlock' : 'block', vic.crouching ? 'crouchBlock' : 'block');
    vic.stateTimer = Math.round(def.hitstun * 0.7);
    vic.vx = dir * kb * 0.6;
    m.hitstop = 3;
    m.events.push({ type: 'block', x: vic.x, y: vic.y - 75, victim: vic.index });
    return 'block';
  }
  const damage = dmgOf(att, def.damage);
  vic.hp = Math.max(0, vic.hp - damage);
  m.hitstop = def.heavy ? 7 : 4;
  m.events.push({ type: 'hit', x: vic.x + (att.x < vic.x ? -6 : 6), y: vic.y + (def.hitbox ? def.hitbox.y + def.hitbox.h / 2 : -75), heavy: !!def.heavy, victim: vic.index, damage });
  if (vic.hp <= 0) {
    koFighter(m, vic, dir);
    return 'hit';
  }
  if (vic.armor > 0) return 'hit';
  if (def.knockdown || !vic.onGround) {
    knockdown(vic, dir, kb);
  } else {
    setState(vic, 'hit', def.low ? 'hitLow' : 'hit');
    vic.hitstun = def.hitstun;
    vic.vx = dir * kb;
  }
  vic.attack = null; vic.specialId = null; vic.visible = true;
  if (def.heavy) m.shake = Math.max(m.shake, 6);
  return 'hit';
}
function knockdown(vic, dir, kb) {
  setState(vic, 'knockdown', 'knockdown');
  vic.vx = dir * Math.max(3, kb); vic.vy = -7.5; vic.onGround = false; vic.y = Math.min(vic.y, -1);
  vic.attack = null; vic.lyingTimer = 40; vic.specialId = null; vic.visible = true; vic.crouching = false;
}
function koFighter(m, vic, dir) {
  vic.hp = 0;
  setState(vic, 'ko', 'knockdown');
  vic.vx = dir * 4.5; vic.vy = -9; vic.onGround = false; vic.y = Math.min(vic.y, -1);
  vic.attack = null; vic.specialId = null; vic.visible = true; vic.crouching = false;
  m.phase = 'ko'; m.phaseTimer = KO_FRAMES; m.roundWinner = 1 - vic.index; m.shake = 10;
  m.events.push({ type: 'ko', who: vic.index });
}

function startAttack(f, name) {
  const a = ATTACKS[name];
  f.attack = a; f.attackTimer = 0; f.hasHit = false;
  setState(f, 'attack', a.anim);
}

function startSpecial(m, f, opp) {
  const id = f.def.special.id;
  f.specialId = id; f.stateTimer = 0; f.hasHit = false; f.hitCount = 0; f.vx = 0;
  setState(f, 'special', { fireball: 'special', bull_rush: 'dash', ground_quake: 'slam', teleport_strike: 'special', protein_shake: 'special', ribbon_lash: 'special' }[id]);
  if (!f.specialUsed) { f.specialUsed = true; m.events.push({ type: 'firstSpecial', who: f.index, id }); }
  m.events.push({ type: 'special', who: f.index, id, x: f.x, y: f.y });
  if (id === 'bull_rush') f.armor = 26;
  if (id === 'teleport_strike') { f.invuln = 14; f.visible = false; }
}

function updateSpecial(m, f, opp) {
  const id = f.specialId, t = f.stateTimer;
  const dur = SPECIAL_DURATION[id] || 30;
  if (id === 'fireball') {
    if (t === 10) {
      m.projectiles.push({ x: f.x + f.facing * 33, y: f.y - 78, vx: f.facing * 6, vy: 0, owner: f.index, kind: 'fireball', life: 150, w: 24, h: 18, damage: 12, knockback: 6, hitstun: 20, heavy: true });
      m.events.push({ type: 'projectile', x: f.x + f.facing * 33, y: f.y - 78, who: f.index });
    }
  } else if (id === 'bull_rush') {
    if (t >= 4 && t <= 24) f.vx = f.facing * 7.5;
    else f.vx = 0;
    if (t >= 6 && t <= 24 && !f.hasHit) {
      const hb = worldBox(f, { x: 3, y: -93, w: 39, h: 66 });
      if (overlaps(hb, hurtbox(opp))) {
        const r = applyHit(m, f, opp, { damage: 16, hitbox: { x: 3, y: -93, w: 39, h: 66 }, knockback: 7.5, hitstun: 20, heavy: true, knockdown: true }, { chip: 2 });
        if (r) { f.hasHit = true; f.vx = -f.facing * 2; }
      }
    }
  } else if (id === 'ground_quake') {
    if (t === 8) {
      setAnim(f, 'slam'); f.animFrame = 1;
      m.events.push({ type: 'quake', x: f.x, y: f.y }); m.shake = 14;
      if (opp.onGround && Math.abs(opp.x - f.x) < 225) {
        applyHit(m, f, opp, { damage: 14, hitbox: { x: 0, y: -30, w: 225, h: 30 }, knockback: 4.5, hitstun: 20, heavy: true, knockdown: true, low: true }, { chip: 3 });
      }
    }
  } else if (id === 'teleport_strike') {
    if (t === 12) {
      f.x = Math.max(WALL, Math.min(STAGE_W - WALL, opp.x - opp.facing * 45));
      f.facing = opp.x >= f.x ? 1 : -1;
      f.visible = true; f.invuln = 4;
      setAnim(f, 'punch'); f.animFrame = 1;
      m.events.push({ type: 'teleport', x: f.x, y: f.y, who: f.index });
    }
    if (t >= 14 && t <= 22 && !f.hasHit) {
      const hb = { x: 9, y: -99, w: 45, h: 33 };
      if (overlaps(worldBox(f, hb), hurtbox(opp))) {
        if (applyHit(m, f, opp, { damage: 15, hitbox: hb, knockback: 6, hitstun: 22, heavy: true, knockdown: true }, { chip: 2 })) f.hasHit = true;
      }
    }
  } else if (id === 'protein_shake') {
    // lob a shaker bottle: it flies in a parabola and splashes on the opponent or the floor
    if (t === 10) {
      const x = f.x + f.facing * 21, y = f.y - 96;
      m.projectiles.push({ x, y, vx: f.facing * 4.2, vy: -6.8, g: 0.3, owner: f.index, kind: 'shake', life: 240, w: 21, h: 24, damage: 12, knockback: 5, hitstun: 20, heavy: true, splash: true });
      m.events.push({ type: 'projectile', x, y, who: f.index, kind: 'shake' });
    }
  } else if (id === 'ribbon_lash') {
    // The ribbon stick flies out and comes back like a boomerang. It can hit once on
    // the way out (light) and once on the way back (heavy, knockdown).
    const T0 = RIBBON.start, T1 = RIBBON.start + RIBBON.flight;
    if (t >= T0 && t <= T1) {
      const k = (t - T0) / (T1 - T0);
      const d = Math.sin(k * Math.PI) * RIBBON.reach;
      const h = -96 - Math.sin(k * Math.PI * 2) * 24;
      f.ribbonTip = { x: f.x + f.facing * (RIBBON.hand + d), y: f.y + h, k };
      if (t === T0) { m.events.push({ type: 'lash', x: f.x, y: f.y, who: f.index, n: 0 }); f.hasHit = false; }
      if (k > 0.5 && !f.ribbonBack) { f.ribbonBack = true; f.hasHit = false; }
      const hb = { x: RIBBON.hand + d - 18, y: h - 18, w: 36, h: 36 };
      if (!f.hasHit && overlaps(worldBox(f, hb), hurtbox(opp))) {
        const back = k > 0.5;
        const r = applyHit(m, f, opp, { damage: back ? 11 : 8, hitbox: hb, knockback: back ? 7 : 2, hitstun: 16, heavy: back, knockdown: back }, { chip: 1 });
        if (r) { f.hasHit = true; m.events.push({ type: 'lash', x: f.ribbonTip.x, y: f.ribbonTip.y, who: f.index, n: back ? 2 : 1 }); }
      }
    } else { f.ribbonTip = null; f.ribbonBack = false; }
  }
  if (t >= dur) { f.specialId = null; f.ribbonTip = null; f.vx = 0; setState(f, 'idle', 'idle'); }
}

function updateFighter(m, f, opp, cmd) {
  f.cmd = cmd;
  if (f.state !== 'special') { f.ribbonTip = null; f.ribbonBack = false; }
  if (f.invuln > 0) f.invuln--;
  if (f.armor > 0) f.armor--;
  if (f.rage > 0) f.rage--;
  const st = f.def.stats;
  const fightOn = m.phase === 'fight';

  // face the opponent when free
  if (f.onGround && (f.state === 'idle' || f.state === 'walk' || f.state === 'crouch')) {
    f.facing = opp.x >= f.x ? 1 : (opp.x < f.x ? -1 : f.facing);
  }

  switch (f.state) {
    case 'idle': case 'walk': case 'crouch': {
      f.crouching = false;
      if (!fightOn) { setState(f, 'idle', m.phase === 'intro' ? 'intro' : 'idle'); f.vx = 0; break; }
      if (cmd.special) { startSpecial(m, f, opp); break; }
      if (cmd.y === 1) {
        f.crouching = true; f.vx = 0;
        if (cmd.punch) startAttack(f, 'crouchPunch');
        else if (cmd.kick) startAttack(f, 'crouchKick');
        else setState(f, 'crouch', 'crouch');
        break;
      }
      if (cmd.punch || cmd.kick) {
        // neutral = fast, forward = strong, back = spinning
        const v = cmd.x === 0 ? '' : (cmd.x === f.facing ? 'F' : 'B');
        startAttack(f, (cmd.punch ? 'punch' : 'kick') + v); f.vx = 0; break;
      }
      if (cmd.y === -1) {
        f.vy = JUMP_VY * st.jump; f.onGround = false; f.vx = cmd.x * WALK_SPEED * st.speed * 1.1;
        f.jumpsLeft = f.def.passive === 'double_jump' ? 1 : 0; f.airAttackUsed = false;
        setState(f, 'jump', 'jump'); m.events.push({ type: 'jump', who: f.index });
        break;
      }
      if (cmd.x !== 0) {
        f.vx = cmd.x * WALK_SPEED * st.speed;
        setState(f, 'walk', cmd.x === f.facing ? 'walk' : 'walkBack');
      } else { f.vx = 0; if (!(f.anim === 'turnIn' && f.animFrame < animFrames(f).length - 1)) setState(f, 'idle', 'idle'); }
      break;
    }
    case 'jump': {
      if (fightOn && !f.airAttackUsed) {
        if (cmd.punch) { startAttack(f, 'jumpPunch'); f.airAttackUsed = true; }
        else if (cmd.kick) { startAttack(f, 'jumpKick'); f.airAttackUsed = true; }
      }
      if (fightOn && f.jumpsLeft > 0 && cmd.y === -1 && f.prevY !== -1 && f.vy > -3) {
        f.jumpsLeft--; f.vy = JUMP_VY * st.jump * 0.85; f.vx = cmd.x * WALK_SPEED * st.speed * 1.1;
        f.airAttackUsed = false; setState(f, 'jump', 'jump'); f.animFrame = 0;
        m.events.push({ type: 'jump', who: f.index, double: true });
      }
      break;
    }
    case 'attack': {
      const a = f.attack; f.attackTimer++;
      if (f.attackTimer >= a.startup && f.attackTimer < a.startup + a.active && !f.hasHit) {
        if (overlaps(worldBox(f, a.hitbox), hurtbox(opp))) {
          const r = applyHit(m, f, opp, a);
          if (r) f.hasHit = true;
        }
      }
      if (f.attackTimer === a.startup && !f.hasHit) m.events.push({ type: 'whiff', who: f.index });
      if (f.attackTimer >= a.startup + a.active + a.recovery) {
        f.attack = null;
        if (f.onGround) setState(f, 'idle', 'idle');
        else { setState(f, 'jump', 'jump'); f.animFrame = 0; }
      }
      if (f.onGround) f.vx *= 0.6;
      break;
    }
    case 'hit': {
      f.hitstun--;
      if (f.hitstun <= 0) setState(f, 'idle', 'idle');
      break;
    }
    case 'block': case 'crouchBlock': {
      f.stateTimer--;
      f.crouching = f.state === 'crouchBlock';
      if (f.stateTimer <= 0) setState(f, 'idle', 'idle');
      break;
    }
    case 'knockdown': {
      if (f.onGround) {
        f.animFrame = 1; f.lyingTimer--;
        if (f.lyingTimer <= 0) { setState(f, 'getup', 'getup'); f.stateTimer = 16; f.invuln = 30; }
      }
      break;
    }
    case 'getup': {
      f.stateTimer--;
      if (f.stateTimer <= 0) setState(f, 'idle', 'idle');
      break;
    }
    case 'special': {
      updateSpecial(m, f, opp);
      f.stateTimer++;
      break;
    }
    case 'ko': {
      if (f.onGround) f.animFrame = 1;
      break;
    }
    case 'win': break;
  }
  f.prevY = cmd.y;

  // physics
  f.x += f.vx;
  if (!f.onGround) {
    f.vy += GRAVITY;
    f.y += f.vy;
    if (f.y >= 0) {
      f.y = 0; f.vy = 0; f.onGround = true;
      if (f.state === 'jump' || (f.state === 'attack' && f.attack && f.attack.overhead)) {
        f.attack = null; f.vx = 0; setState(f, 'idle', 'idle');
      }
      if (f.state === 'knockdown' || f.state === 'ko') f.vx = 0;
      m.events.push({ type: 'land', who: f.index, x: f.x });
    }
  } else if (f.state === 'hit' || f.state === 'block' || f.state === 'crouchBlock' || f.state === 'special' && f.specialId !== 'bull_rush') {
    f.vx *= 0.8;
    if (Math.abs(f.vx) < 0.1) f.vx = 0;
  }
  f.x = Math.max(WALL, Math.min(STAGE_W - WALL, f.x));
  advanceAnim(f);
}

function separate(m) {
  const [a, b] = m.fighters;
  // push boxes (only when both roughly at ground level and not lying)
  const lying = (f) => f.state === 'knockdown' || f.state === 'ko' || f.state === 'getup' || !f.visible;
  if (!lying(a) && !lying(b) && Math.abs(a.y - b.y) < 90) {
    const dx = b.x - a.x, gap = FIGHTER_MIN_GAP;
    if (Math.abs(dx) < gap) {
      const push = (gap - Math.abs(dx)) / 2;
      const dir = dx >= 0 ? 1 : (dx < 0 ? -1 : (a.index === 0 ? 1 : -1));
      a.x -= dir * push; b.x += dir * push;
      if (a.x < WALL) { a.x = WALL; b.x = WALL + gap; }
      if (b.x < WALL) { b.x = WALL; a.x = WALL + gap; }
      if (a.x > STAGE_W - WALL) { a.x = STAGE_W - WALL; b.x = STAGE_W - WALL - gap; }
      if (b.x > STAGE_W - WALL) { b.x = STAGE_W - WALL; a.x = STAGE_W - WALL - gap; }
    }
  }
  // max distance
  const d = b.x - a.x;
  if (Math.abs(d) > FIGHTER_MAX_GAP) {
    const over = (Math.abs(d) - FIGHTER_MAX_GAP) / 2, s = d > 0 ? 1 : -1;
    a.x += s * over; b.x -= s * over;
  }
}

function updateProjectiles(m) {
  const ps = m.projectiles;
  for (const p of ps) {
    if (p.g) p.vy += p.g;           // lobbed projectiles fall
    p.x += p.vx; p.y += p.vy; p.life--;
    if (p.x < -60 || p.x > STAGE_W + 60) p.life = 0;
    if (p.g && p.y >= 0) { p.y = 0; p.life = 0; m.events.push({ type: 'splash', x: p.x, y: 0 }); }
    if (p.life <= 0 || p.hit) continue;
    const vic = m.fighters[1 - p.owner], att = m.fighters[p.owner];
    const box = { x: p.x - p.w / 2, y: p.y - p.h / 2, w: p.w, h: p.h };
    if (overlaps(box, hurtbox(vic))) {
      const r = applyHit(m, att, vic, { damage: p.damage, hitbox: { x: 0, y: -78, w: 24, h: 18 }, knockback: p.knockback, hitstun: p.hitstun, heavy: p.heavy }, { chip: 2 });
      if (r) { p.hit = true; p.life = 0; m.events.push({ type: p.splash ? 'splash' : 'projectileHit', x: p.x, y: p.y }); }
    }
  }
  // projectiles cancel each other
  for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
    const a = ps[i], b = ps[j];
    if (a.owner !== b.owner && a.life > 0 && b.life > 0 && Math.abs(a.x - b.x) < 21 && Math.abs(a.y - b.y) < 21) {
      a.life = 0; b.life = 0; m.events.push({ type: 'projectileHit', x: (a.x + b.x) / 2, y: a.y });
    }
  }
  m.projectiles = ps.filter((p) => p.life > 0);
}

function updateCamera(m) {
  const [a, b] = m.fighters;
  const target = (a.x + b.x) / 2 - VW / 2;
  const clamped = Math.max(0, Math.min(STAGE_W - VW, target));
  m.camX += (clamped - m.camX) * 0.2;
  if (Math.abs(m.camX - clamped) < 0.2) m.camX = clamped;
}

const NEUTRAL = { x: 0, y: 0, punch: false, kick: false, special: false };

export function step(m, c1, c2) {
  m.events = [];
  m.frame++;
  if (m.shake > 0) m.shake--;
  const [a, b] = m.fighters;
  if (m.hitstop > 0) { m.hitstop--; updateCamera(m); return; }

  switch (m.phase) {
    case 'intro':
      m.phaseTimer--;
      updateFighter(m, a, b, NEUTRAL); updateFighter(m, b, a, NEUTRAL);
      if (m.phaseTimer <= 0) { m.phase = 'fight'; m.events.push({ type: 'fight' }); setAnim(a, 'turnIn'); setAnim(b, 'turnIn'); }
      break;
    case 'fight': {
      updateFighter(m, a, b, c1 || NEUTRAL);
      if (m.phase === 'fight') updateFighter(m, b, a, c2 || NEUTRAL);
      else updateFighter(m, b, a, NEUTRAL);
      updateProjectiles(m);
      separate(m);
      m.timer -= 1 / 60;
      if (m.timer <= 0 && m.phase === 'fight') {
        m.timer = 0;
        const w = a.hp > b.hp ? 0 : b.hp > a.hp ? 1 : -1;
        m.events.push({ type: 'timeOver', winner: w });
        m.roundWinner = w;
        m.phase = 'roundEnd'; m.phaseTimer = ROUND_END_FRAMES;
        endRound(m);
      }
      break;
    }
    case 'ko': {
      m.phaseTimer--;
      updateFighter(m, a, b, NEUTRAL); updateFighter(m, b, a, NEUTRAL);
      updateProjectiles(m);
      if (m.phaseTimer <= 0) { m.phase = 'roundEnd'; m.phaseTimer = ROUND_END_FRAMES; endRound(m); }
      break;
    }
    case 'roundEnd': {
      m.phaseTimer--;
      updateFighter(m, a, b, NEUTRAL); updateFighter(m, b, a, NEUTRAL);
      if (m.phaseTimer <= 0) {
        if (m.winner >= 0) { m.phase = 'matchEnd'; m.events.push({ type: 'matchEnd', winner: m.winner }); }
        else { m.round++; resetRound(m); }
      }
      break;
    }
    case 'matchEnd': {
      updateFighter(m, a, b, NEUTRAL); updateFighter(m, b, a, NEUTRAL);
      break;
    }
  }
  updateCamera(m);
}

function endRound(m) {
  const w = m.roundWinner;
  for (const f of m.fighters) {
    if (f.state === 'attack' || f.state === 'special' || f.state === 'hit' || f.state === 'block' || f.state === 'crouchBlock' || f.state === 'walk' || f.state === 'crouch') {
      f.attack = null; f.specialId = null; f.visible = true; f.vx = 0; setState(f, 'idle', 'idle');
    }
  }
  if (w >= 0) {
    m.wins[w]++;
    const winner = m.fighters[w];
    if (winner.state !== 'ko' && winner.state !== 'knockdown') setState(winner, 'win', 'win');
    if (m.wins[w] >= m.rounds) m.winner = w;
  }
  m.events.push({ type: 'roundEnd', winner: w, perfect: w >= 0 && m.fighters[w].hp === m.fighters[w].maxHp });
}
