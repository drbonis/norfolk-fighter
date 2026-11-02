// Rhythmic gymnastics ribbon: a short stick held in the front hand and a long
// ribbon simulated as a verlet chain. The stick tip is animated per mode so the
// ribbon draws circles (idle), snakes (walk) or whips (attacks). When the engine
// exposes fighter.ribbonTip (the throw-and-return special) the chain head follows it.
//
// Coordinates are world pixels (same space as the fighters, before the camera).
export const STICK_LEN = 22;

export function createRibbon(opts = {}) {
  const n = opts.segments || 30, seg = opts.segment || 5;
  const color = opts.color || '#ff4fa3', light = opts.light || '#ffd6ec', stickColor = opts.stick || '#f4f4f4';
  // Two physics settings: while circling (idle/walk) the ribbon is light and floats so the
  // circles stay in the air; otherwise it has heavy air drag and settles quickly.
  const PHYS = { circling: { gravity: 0.05, damping: 0.965 }, normal: { gravity: 0.2, damping: 0.93 } };
  const pts = Array.from({ length: n }, () => ({ x: 0, y: 0, px: 0, py: 0 }));
  let ready = false, phase = 0, prevMode = '';
  let stick = { x0: 0, y0: 0, x1: 0, y1: 0 };
  let tip = null;   // thrown stick position (world) or null

  function reset(x, y) {
    // lay the ribbon behind and below the head in a soft curve; never let two points coincide
    const floor = opts.floorY !== undefined ? opts.floorY : Infinity;
    for (let i = 0; i < n; i++) {
      pts[i].x = pts[i].px = x - i * seg * 0.7;
      pts[i].y = pts[i].py = Math.min(floor - i * 0.01, y + i * seg * 0.5);
    }
    ready = true;
  }

  // hand: { x, y, a } (a = forearm angle in degrees, 0 = down, 90 = +x)
  // mode: 'idle' | 'walk' | 'attack' | 'still' | 'thrown'; thrownTip: { x, y, k } when mode is 'thrown'
  function update(hand, mode, thrownTip) {
    if (mode !== prevMode) { phase = mode === 'walk' ? 0 : phase; prevMode = mode; }
    let hx, hy;
    if (mode === 'thrown' && thrownTip) {
      tip = { x: thrownTip.x, y: thrownTip.y };
      hx = tip.x; hy = tip.y;
      phase += 0.55; // the stick spins in flight
      stick = { x0: hx - Math.cos(phase) * STICK_LEN / 2, y0: hy - Math.sin(phase) * STICK_LEN / 2, x1: hx + Math.cos(phase) * STICK_LEN / 2, y1: hy + Math.sin(phase) * STICK_LEN / 2 };
    } else {
      tip = null;
      const dir = Math.sign(Math.sin(hand.a * Math.PI / 180)) || 1;   // facing from the forearm angle
      // screen angle of the stick: 0 = +x, PI/2 = down
      const fore = Math.atan2(Math.cos(hand.a * Math.PI / 180), Math.sin(hand.a * Math.PI / 180));
      let ang;
      if (mode === 'idle') { phase += 0.13; ang = phase * dir; }                       // big circles
      else if (mode === 'walk') { phase += 0.17; ang = phase * dir; }                  // keeps circling, a bit faster
      else if (mode === 'attack') { phase += 0.4; ang = fore + Math.sin(phase) * 0.25; } // whip follows the arm
      else { phase += 0.03; ang = Math.PI / 2 + Math.sin(phase) * 0.2; }                  // hanging
      hx = hand.x + Math.cos(ang) * STICK_LEN; hy = hand.y + Math.sin(ang) * STICK_LEN;
      stick = { x0: hand.x, y0: hand.y, x1: hx, y1: hy };
    }
    const h = pts[0];
    if (!ready || Math.abs(h.x - hx) + Math.abs(h.y - hy) > 90) reset(hx, hy);
    // verlet integration
    const { gravity, damping } = (mode === 'idle' || mode === 'walk') ? PHYS.circling : PHYS.normal;
    for (let i = 1; i < n; i++) {
      const p = pts[i];
      const vx = (p.x - p.px) * damping, vy = (p.y - p.py) * damping;
      p.px = p.x; p.py = p.y;
      // a small travelling wave keeps the ribbon from ever looking like a straight rod
      const wave = Math.sin(phase * 0.7 + i * 0.5) * 0.12;
      p.x += vx + wave; p.y += vy + gravity + wave * 0.5;
    }
    h.px = h.x; h.py = h.y; h.x = hx; h.y = hy;
    // distance constraints, head pinned
    for (let it = 0; it < 3; it++) {
      for (let i = 1; i < n; i++) {
        const a = pts[i - 1], b = pts[i];
        let dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        if (d < 0.05) { b.x += 0.3; b.y += 0.2; continue; } // degenerate: nudge apart, never divide by ~0
        const diff = (d - seg) / d;
        if (i === 1) { b.x -= dx * diff; b.y -= dy * diff; }
        else { a.x += dx * diff * 0.5; a.y += dy * diff * 0.5; b.x -= dx * diff * 0.5; b.y -= dy * diff * 0.5; }
      }
      // keep the ribbon above the floor line if a floor is given
      if (opts.floorY !== undefined) for (let i = 1; i < n; i++) if (pts[i].y > opts.floorY) pts[i].y = opts.floorY;
    }
  }

  function draw(ctx) {
    if (!ready) return;
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // ribbon: a 2 px line with lighter dashes for a satin shimmer
    ctx.strokeStyle = color; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < n; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
    ctx.strokeStyle = light; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 2; i < n - 1; i += 3) { ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[i + 1].x, pts[i + 1].y); }
    ctx.stroke();
    // stick
    ctx.strokeStyle = stickColor; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(stick.x0, stick.y0); ctx.lineTo(stick.x1, stick.y1); ctx.stroke();
    ctx.restore();
  }

  return { update, draw, reset, get points() { return pts; }, get thrown() { return tip; } };
}
