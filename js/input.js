// Input module: keyboard + touch (Pointer Events). No DOM access at top level.

const MIRROR = { '4': '6', '6': '4', '1': '3', '3': '1', '7': '9', '9': '7' };

export function matchSequenceIn(history, seq, facing, now, windowFrames = 30) {
  if (!history || history.length === 0 || !seq || seq.length === 0) return false;
  const last = history[history.length - 1];
  const button = seq[seq.length - 1];
  if (last.t !== now || last.btn !== button) return false;
  const dirs = seq.slice(0, -1).map((d) => (facing === -1 && MIRROR[d] ? MIRROR[d] : d));
  const minT = now - windowFrames;
  // Compress the history into runs of equal direction: holding "down" and
  // pressing a button is ONE "down", not two. A run keeps the time it started.
  const runs = [];
  for (const e of history) {
    const r = runs[runs.length - 1];
    if (r && r.dir === e.dir) continue;
    runs.push({ dir: e.dir, t: e.t });
  }
  // Walk backwards, matching the directions from the last one to the first.
  let need = dirs.length - 1;
  for (let i = runs.length - 1; i >= 0 && need >= 0; i--) {
    const e = runs[i];
    if (e.t < minT) break;
    if (String(e.dir) === dirs[need]) need--;
  }
  return need < 0;
}

export function dirFromHeld(h) {
  const x = (h.right ? 1 : 0) - (h.left ? 1 : 0);
  const y = (h.up ? 1 : 0) - (h.down ? 1 : 0);
  const table = { '-1,-1': 1, '0,-1': 2, '1,-1': 3, '-1,0': 4, '0,0': 5, '1,0': 6, '-1,1': 7, '0,1': 8, '1,1': 9 };
  return table[x + ',' + y];
}

const KEYS = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  KeyZ: 'punch', KeyJ: 'punch', KeyX: 'kick', KeyK: 'kick',
  KeyC: 'special', KeyL: 'special', Enter: 'start',
};
const NAMES = ['left', 'right', 'up', 'down', 'punch', 'kick', 'special', 'start'];
const blank = () => Object.fromEntries(NAMES.map((n) => [n, false]));

export function createInput(rootEl) {
  const keyHeld = blank();
  const touchDir = { left: false, right: false, up: false, down: false };
  const touchBtn = { punch: false, kick: false, special: false, start: false };
  let prev = blank();
  const isTouchDevice = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

  const input = {
    held: blank(),
    pressed: blank(),
    history: [],
    frame: 0,
    update() {
      this.frame++;
      for (const n of NAMES) {
        this.pressed[n] = this.held[n] && !prev[n];
        prev[n] = this.held[n];
      }
      const dir = this.dirNumpad();
      const p = this.pressed;
      const btn = p.special ? 'S' : p.punch ? 'P' : p.kick ? 'K' : null;
      const lastDir = this.history.length ? this.history[this.history.length - 1].dir : 5;
      if (dir !== lastDir || btn) {
        this.history.push({ dir, btn, t: this.frame });
        if (this.history.length > 32) this.history.shift();
      }
    },
    anyPressed() {
      return NAMES.some((n) => this.pressed[n]);
    },
    matchSequence(seq, facing, windowFrames = 30) {
      return matchSequenceIn(this.history, seq, facing, this.frame, windowFrames);
    },
    setLayout(layout) {
      if (!isTouchDevice) layout = 'hidden';
      for (const c of [...rootEl.classList]) if (c.startsWith('layout-')) rootEl.classList.remove(c);
      rootEl.classList.add('layout-' + layout);
    },
    dirNumpad() {
      return dirFromHeld(this.held);
    },
  };

  function sync() {
    for (const n of NAMES) {
      const t = n in touchDir ? touchDir[n] : touchBtn[n];
      input.held[n] = keyHeld[n] || t;
    }
  }

  // Keyboard
  window.addEventListener('keydown', (e) => {
    const n = KEYS[e.code];
    if (!n) return;
    e.preventDefault();
    if (e.repeat) return;
    keyHeld[n] = true;
    sync();
  });
  window.addEventListener('keyup', (e) => {
    const n = KEYS[e.code];
    if (!n) return;
    e.preventDefault();
    keyHeld[n] = false;
    sync();
  });
  window.addEventListener('blur', () => {
    for (const n of NAMES) keyHeld[n] = false;
    sync();
  });

  // Touch: d-pad
  const dpad = document.getElementById('dpad');
  const knob = document.getElementById('dpad-knob');
  const dpadPointers = new Set();

  function setDpad(dx, dy, r) {
    const len = Math.hypot(dx, dy);
    let l = false, rr = false, u = false, d = false;
    if (len >= r * 0.18) {
      const a = (Math.atan2(-dy, dx) * 180) / Math.PI; // 0 = right, 90 = up
      const s = ((Math.round(a / 45) % 8) + 8) % 8; // 0..7 sectors of 45 degrees
      rr = s === 7 || s === 0 || s === 1;
      u = s >= 1 && s <= 3;
      l = s >= 3 && s <= 5;
      d = s >= 5 && s <= 7;
    }
    touchDir.left = l; touchDir.right = rr; touchDir.up = u; touchDir.down = d;
    if (dpad) {
      dpad.classList.toggle('active-left', l);
      dpad.classList.toggle('active-right', rr);
      dpad.classList.toggle('active-up', u);
      dpad.classList.toggle('active-down', d);
    }
    if (knob) {
      const k = len > r ? r / len : 1;
      knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
    }
    sync();
  }
  function dpadMove(e) {
    const rect = dpad.getBoundingClientRect();
    const r = rect.width / 2;
    setDpad(e.clientX - (rect.left + r), e.clientY - (rect.top + rect.height / 2), r);
  }
  if (dpad) {
    dpad.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      dpadPointers.clear();
      dpadPointers.add(e.pointerId);
      try { dpad.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      dpadMove(e);
    });
    dpad.addEventListener('pointermove', (e) => {
      if (!dpadPointers.has(e.pointerId)) return;
      e.preventDefault();
      dpadMove(e);
    });
    const end = (e) => {
      if (!dpadPointers.has(e.pointerId)) return;
      e.preventDefault();
      dpadPointers.delete(e.pointerId);
      setDpad(0, 0, 1);
      if (knob) knob.style.transform = '';
    };
    dpad.addEventListener('pointerup', end);
    dpad.addEventListener('pointercancel', end);
  }

  // Touch: buttons
  const buttons = {
    'btn-punch': 'punch', 'btn-kick': 'kick', 'btn-special': 'special', 'btn-start': 'start',
  };
  for (const [id, name] of Object.entries(buttons)) {
    const el = document.getElementById(id);
    if (!el) continue;
    const ids = new Set();
    const set = (v) => {
      touchBtn[name] = v;
      el.classList.toggle('down', v);
      sync();
    };
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      ids.add(e.pointerId);
      try { el.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      set(true);
    });
    const up = (e) => {
      e.preventDefault();
      ids.delete(e.pointerId);
      if (ids.size === 0) set(false);
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', up);
  }
  rootEl.addEventListener('contextmenu', (e) => e.preventDefault());

  return input;
}
