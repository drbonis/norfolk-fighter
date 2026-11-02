// CPU opponent. Pure logic: no DOM, no engine import.
// decide(match, me, opp) is called once per fixed step during the fight phase.
import { STAGE_W } from './config.js';

const NEUTRAL = () => ({ x: 0, y: 0, punch: false, kick: false, special: false });
const BUSY_STATES = ['hit', 'knockdown', 'getup', 'ko', 'special', 'win'];
const lerp = (a, b, t) => a + (b - a) * t;

export function createAI(difficulty = 0.5, rng = Math.random) {
  const d = Math.max(0, Math.min(1, difficulty));
  const decisionEvery = Math.round(lerp(24, 6, d));
  const specialCooldown = Math.round(lerp(180, 60, d));
  const blockChance = lerp(0.3, 0.9, d);
  const specialChance = lerp(0.15, 0.7, d);
  const silly = lerp(0.18, 0.0, d);       // chance of a random whiff plan
  const aggression = lerp(0.4, 0.85, d);  // chance to prefer attacking when close

  let plan = { type: 'wait', until: 0, dir: 0 };
  let nextSpecialFrame = 0;
  let lastEdge = false;   // the previous step emitted an edge
  let localFrame = 0;     // fallback when match.frame is missing

  function reset() {
    plan = { type: 'wait', until: 0, dir: 0 };
    nextSpecialFrame = 0;
    lastEdge = false;
    localFrame = 0;
  }

  function incomingProjectile(match, me) {
    let best = null;
    for (const p of match.projectiles || []) {
      if (p.owner === me.index) continue;
      const dx = p.x - me.x;
      const approaching = (dx > 0 && p.vx < 0) || (dx < 0 && p.vx > 0);
      if (!approaching) continue;
      const dist = Math.abs(dx);
      if (dist < 210 && (!best || dist < best.dist)) best = { dist, p };
    }
    return best;
  }

  function specialFits(id, dist, me, opp) {
    switch (id) {
      case 'fireball':
      case 'ribbon_lash': return dist > 105 && dist < 480;
      case 'bull_rush':
      case 'teleport_strike': return dist > 90 && dist < 330;
      case 'ground_quake': return opp.onGround !== false && dist < 180;
      case 'power_pose':
        return dist < 105 && (me.hp < me.maxHp * 0.5 || opp.hp > opp.maxHp * 0.7);
      default: return dist < 150;
    }
  }

  function choosePlan(frame, dist, me, opp, match) {
    const len = decisionEvery + Math.floor(rng() * decisionEvery * 0.5);
    const until = frame + len;
    const r = rng();
    const id = me.def && me.def.special && me.def.special.id;

    if (rng() < silly) {
      const options = ['jumpIn', 'retreat', 'wait', 'attack'];
      return { type: options[Math.floor(rng() * options.length)], until, silly: true };
    }
    if (frame >= nextSpecialFrame && id && specialFits(id, dist, me, opp) &&
        rng() < specialChance) {
      nextSpecialFrame = frame + specialCooldown;
      return { type: 'special', until: frame + 2 };
    }
    if (opp.state === 'attack' && dist < 135 && rng() < blockChance) {
      return { type: 'block', until: frame + 14 };
    }
    if (dist > 225) {
      if (r < 0.85) return { type: 'approach', until };
      if (r < 0.93) return { type: 'jumpIn', until };
      return { type: 'wait', until };
    }
    if (dist > 78) {
      if (r < 0.55) return { type: 'approach', until };
      if (r < 0.7) return { type: 'jumpIn', until };
      if (r < 0.8) return { type: 'wait', until };
      if (r < 0.9) return { type: 'retreat', until };
      return { type: 'attack', until };
    }
    // close range
    if (r < aggression) return { type: 'attack', until };
    if (r < aggression + (1 - aggression) * 0.5) return { type: 'block', until };
    return { type: 'retreat', until };
  }

  function decide(match, me, opp) {
    const cmd = NEUTRAL();
    if (!match || match.phase !== 'fight' || !me || !opp) {
      lastEdge = false;
      return cmd;
    }
    const frame = typeof match.frame === 'number' ? match.frame : localFrame++;
    const dx = opp.x - me.x;
    const dist = Math.abs(dx);
    const toward = dx === 0 ? me.facing : Math.sign(dx);
    const away = -toward;
    const canAct = !BUSY_STATES.includes(me.state) && !me.attack;
    const atEdge = (me.x < 30 && away < 0) || (me.x > STAGE_W - 30 && away > 0);
    const air = me.onGround === false;

    // Reactions to projectiles (even with reaction delay, but not every step).
    const proj = incomingProjectile(match, me);
    if (proj && proj.dist < 90 && canAct && frame % 6 === 0 &&
        rng() < lerp(0.3, 0.9, d)) {
      plan = rng() < 0.5
        ? { type: 'jumpIn', until: frame + 24, dodge: true }
        : { type: 'block', until: frame + 20 };
    } else if (frame >= plan.until || (plan.type === 'special' && frame > plan.until)) {
      plan = choosePlan(frame, dist, me, opp, match);
    } else if (opp.state === 'attack' && dist < 120 && plan.type !== 'block' &&
               frame % decisionEvery === 0 && rng() < blockChance) {
      plan = { type: 'block', until: frame + 14 };
    }

    let edge = false;
    switch (plan.type) {
      case 'approach':
        cmd.x = toward;
        if (dist < 45) cmd.x = 0;
        break;
      case 'retreat':
        cmd.x = atEdge ? 0 : away;
        if (atEdge) plan = { type: 'attack', until: plan.until };
        break;
      case 'block':
        cmd.x = atEdge ? 0 : away;
        if (opp.state === 'jump' && opp.onGround === false) cmd.y = 0;
        else if (opp.attack && opp.y === 0 && dist > 75) cmd.y = 1;
        break;
      case 'jumpIn':
        if (!air) {
          if (!plan.jumped) { cmd.y = -1; plan.jumped = true; }
          cmd.x = plan.dodge ? away * (atEdge ? 0 : 1) : toward;
        } else {
          cmd.x = plan.dodge ? 0 : toward;
          // near the apex (vy close to zero) or already close: attack
          const apex = typeof me.vy === 'number' ? Math.abs(me.vy) < 1.5 : true;
          if (!plan.dodge && canAct && apex && dist < 90 && !lastEdge) {
            if (rng() < 0.5) cmd.punch = true; else cmd.kick = true;
            edge = true;
            plan.until = frame; // plan done
          }
        }
        break;
      case 'attack':
        if (dist > 60 && !air) cmd.x = toward;
        if (canAct && !air && !lastEdge && rng() < 0.35) {
          // direction + button picks a variant: neutral = fast, toward = strong, away = spinning
          const variant = () => { const v = rng(); cmd.x = v < 0.45 ? 0 : (v < 0.75 ? toward : away); };
          if (dist <= 51) {
            const r = rng();
            if (r < 0.5) { cmd.punch = true; variant(); }
            else if (r < 0.8) { cmd.kick = true; variant(); }
            else { cmd.y = 1; cmd.kick = true; }
          } else if (dist <= 66) {
            if (rng() < 0.5) { cmd.y = 1; cmd.kick = true; } else { cmd.kick = true; variant(); }
          } else if (plan.silly && dist > 90) {
            cmd.punch = true; // whiff on purpose
          }
          edge = cmd.punch || cmd.kick;
        }
        break;
      case 'special':
        if (canAct && !lastEdge) { cmd.special = true; edge = true; }
        plan = { type: 'wait', until: frame + 10 };
        break;
      default: // wait
        break;
    }

    if (!canAct) { cmd.punch = cmd.kick = cmd.special = false; edge = false; }
    if (lastEdge) { cmd.punch = cmd.kick = cmd.special = false; edge = false; }
    // Force a jump key to be only a short tap while still grounded.
    lastEdge = edge;
    return cmd;
  }

  return { difficulty: d, decide, reset };
}
