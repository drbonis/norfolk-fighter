// Fighter select screen (arcade pick, versus first pick and CPU pick).
import { VW, VH, HEAD_W, HEAD_H } from '../config.js';
import { drawText, textWidth } from '../font.js';
import { FIGHTERS } from '../fighters.js';
import { buildFighterSprites, drawFighterFrame, headImage } from '../sprites.js';
import { t, tr } from '../i18n.js';
import { getUnlocked } from '../storage.js';

const COLS = 3;
const BOX_W = 48, BOX_H = 54, GAP = 6;
const GRID_X = 20, GRID_Y = 48;
const GRID_W = COLS * BOX_W + (COLS - 1) * GAP;
const PREVIEW_AREA = { x: GRID_X + GRID_W + 24, y: 40, w: 0, h: 188 };
PREVIEW_AREA.w = VW - 16 - PREVIEW_AREA.x;
const ORIGIN_X = PREVIEW_AREA.x + (PREVIEW_AREA.w >> 1); // feet position of the big preview
const ORIGIN_Y = PREVIEW_AREA.y + 150;
const SECRET_Y = VH - 36;

// Pure helper: Fisher-Yates shuffle returning a new array.
export function shuffled(arr, rng = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Direction digit -> [dx, dy] arrow vector
const DIRS = {
  '2': [0, 1], '8': [0, -1], '6': [1, 0], '4': [-1, 0],
  '3': [1, 1], '1': [-1, 1], '9': [1, -1], '7': [-1, -1],
};

function sequenceTokens(seq) {
  const list = Array.isArray(seq) ? seq : String(seq).split('');
  const out = [];
  let hasDir = false;
  for (const s of list) {
    if (DIRS[s]) { out.push({ dir: DIRS[s] }); hasDir = true; }
    else if (s === 'P' || s === 'K' || s === 'S') out.push({ text: (hasDir ? '+' : '') + s });
  }
  return out;
}

export function createScreen(game) {
  const cache = new Map();
  let mode = 'arcade';
  let step = 0;          // versus: 0 = player pick, 1 = CPU pick
  let p1Id = null;
  let cursor = 0;
  let tick = 0;
  let animFrame = 0, animTimer = 0;

  function spritesFor(def) {
    let s = cache.get(def.id);
    if (!s) { s = buildFighterSprites(def.body); cache.set(def.id, s); }
    return s;
  }
  function resetAnim() { animFrame = 0; animTimer = 0; }
  function move(d) {
    cursor = d(cursor);
    resetAnim();
    game.audio.sfx('select');
  }
  function confirm() {
    game.audio.sfx('confirm');
    const id = FIGHTERS[cursor].id;
    if (mode === 'arcade') {
      const ladder = shuffled(FIGHTERS.map((f) => f.id).filter((x) => x !== id));
      game.setScreen('fight', { mode: 'arcade', p1Id: id, ladder, ladderIndex: 0 });
    } else if (step === 0) {
      p1Id = id; step = 1;
    } else {
      game.setScreen('fight', { mode: 'versus', p1Id, p2Id: id });
    }
  }
  function back() {
    game.audio.sfx('back');
    if (mode === 'versus' && step === 1) { step = 0; p1Id = null; return; }
    game.setScreen('title');
  }

  function boxPos(i) {
    return { x: GRID_X + (i % COLS) * (BOX_W + GAP), y: GRID_Y + Math.floor(i / COLS) * (BOX_H + GAP) };
  }

  function drawArrow(ctx, cx, cy, dir, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.atan2(dir[1], dir[0]));
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(4, 0); ctx.lineTo(-1, -3); ctx.lineTo(-1, -1);
    ctx.lineTo(-4, -1); ctx.lineTo(-4, 1); ctx.lineTo(-1, 1); ctx.lineTo(-1, 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawSequence(ctx, seq, cx, y, color) {
    const toks = sequenceTokens(seq);
    let w = 0;
    for (const k of toks) w += k.dir ? 10 : textWidth(k.text, 1) + 3;
    let x = cx - (w >> 1);
    for (const k of toks) {
      if (k.dir) { drawArrow(ctx, x + 4, y + 3, k.dir, color); x += 10; }
      else { drawText(ctx, k.text, x, y, { scale: 1, color, align: 'left', shadow: '#000' }); x += textWidth(k.text, 1) + 3; }
    }
  }

  function drawPortrait(ctx, def, i, selected) {
    const { x, y } = boxPos(i);
    ctx.fillStyle = '#000';
    ctx.fillRect(x - 1, y - 1, BOX_W + 2, BOX_H + 2);
    ctx.fillStyle = def.color;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(x, y, BOX_W, BOX_H);
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x, y + BOX_H - 12, BOX_W, 12);
    const head = game.faces.headFor(def);
    if (head) ctx.drawImage(head, x + ((BOX_W - HEAD_W) >> 1), y + 4, HEAD_W, HEAD_H);
    // marker for already chosen first pick in versus step 2
    if (mode === 'versus' && step === 1 && def.id === p1Id) {
      drawText(ctx, 'P1', x + 3, y + 3, { scale: 1, color: '#fff', align: 'left', shadow: '#000' });
    }
    if (selected) {
      const c = (tick >> 3) & 1 ? '#ffffff' : '#ffd23a';
      ctx.fillStyle = c;
      ctx.fillRect(x - 3, y - 3, BOX_W + 6, 2);
      ctx.fillRect(x - 3, y + BOX_H + 1, BOX_W + 6, 2);
      ctx.fillRect(x - 3, y - 3, 2, BOX_H + 6);
      ctx.fillRect(x + BOX_W + 1, y - 3, 2, BOX_H + 6);
    }
  }

  function drawPreview(ctx, def) {
    // floor shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(ORIGIN_X - 36, ORIGIN_Y - 2, 72, 5);
    const sp = spritesFor(def);
    const frames = sp.frames.intro;
    const f = frames[animFrame % frames.length];
    drawFighterFrame(ctx, f, headImage(game.faces, def, f, 1), ORIGIN_X, ORIGIN_Y, 1);

    const cx = ORIGIN_X;
    drawText(ctx, def.name, cx, ORIGIN_Y + 10, { scale: 2, color: def.color, align: 'center', shadow: '#000' });
    drawText(ctx, tr(def.title), cx, ORIGIN_Y + 28, { scale: 1, color: '#ddd', align: 'center', shadow: '#000' });
  }

  function drawSecret(ctx, def) {
    const unlocked = !!getUnlocked()[def.id];
    const y = SECRET_Y;
    if (unlocked) {
      const label = t('secret_power') + ': ' + tr(def.special.name);
      const toks = sequenceTokens(def.special.sequence);
      let sw = 0;
      for (const k of toks) sw += k.dir ? 10 : textWidth(k.text, 1) + 3;
      const lw = textWidth(label, 1);
      const total = lw + 8 + sw;
      const x0 = (VW >> 1) - (total >> 1);
      drawText(ctx, label, x0, y, { scale: 1, color: '#ffd23a', align: 'left', shadow: '#000' });
      drawSequence(ctx, def.special.sequence, x0 + lw + 8 + (sw >> 1), y, '#ffffff');
    } else {
      drawText(ctx, t('secret_power') + ': ' + t('unknown'), VW >> 1, y,
        { scale: 1, color: '#ffd23a', align: 'center', shadow: '#000' });
      drawText(ctx, t('hint_unlock'), VW >> 1, y + 11,
        { scale: 1, color: '#8888aa', align: 'center', shadow: '#000' });
    }
  }

  return {
    enter(params = {}) {
      mode = params.mode === 'versus' ? 'versus' : 'arcade';
      step = 0; p1Id = null; cursor = 0; tick = 0;
      resetAnim();
      game.input.setLayout('menu');
      game.audio.playMusic('select');
    },
    exit() {},
    update() {
      tick++;
      const p = game.input.pressed;
      const n = FIGHTERS.length;
      if (p.left) move((c) => (c + n - 1) % n);
      else if (p.right) move((c) => (c + 1) % n);
      else if (p.up) move((c) => (c + COLS) % n);
      else if (p.down) move((c) => (c + COLS) % n);
      if (p.punch || p.start) { confirm(); return; }
      if (p.kick) { back(); return; }
      // idle animation
      const frames = spritesFor(FIGHTERS[cursor]).frames.intro;
      const f = frames[animFrame % frames.length];
      if (++animTimer >= (f.dur || 8)) { animTimer = 0; animFrame = (animFrame + 1) % frames.length; }
    },
    draw(ctx) {
      ctx.fillStyle = '#0c0818';
      ctx.fillRect(0, 0, VW, VH);
      // moving diagonal stripes
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      const off = (tick >> 1) % 24;
      for (let x = -VH + off; x < VW; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, VH); ctx.lineTo(x + 8, VH);
        ctx.lineTo(x + 8 + VH, 0); ctx.lineTo(x + VH, 0);
        ctx.closePath(); ctx.fill();
      }
      const def = FIGHTERS[cursor];
      // preview backdrop tinted with fighter color
      ctx.fillStyle = def.color;
      ctx.globalAlpha = 0.18;
      ctx.fillRect(PREVIEW_AREA.x, PREVIEW_AREA.y, PREVIEW_AREA.w, PREVIEW_AREA.h);
      ctx.globalAlpha = 1;

      const titleKey = (mode === 'versus' && step === 1) ? 'select_opponent' : 'select_fighter';
      drawText(ctx, t(titleKey), VW >> 1, 11, { scale: 2, color: '#ffd23a', align: 'center', shadow: '#000' });
      ctx.fillStyle = '#ff4040';
      ctx.fillRect(40, 30, VW - 80, 1);

      for (let i = 0; i < FIGHTERS.length; i++) drawPortrait(ctx, FIGHTERS[i], i, i === cursor);
      drawPreview(ctx, def);
      drawSecret(ctx, def);
      drawText(ctx, 'P: OK  K: BACK', VW >> 1, VH - 14, { scale: 1, color: '#8888aa', align: 'center', shadow: '#000' });
    },
    tap(x, y) {
      for (let i = 0; i < FIGHTERS.length; i++) {
        const b = boxPos(i);
        if (x >= b.x && x < b.x + BOX_W && y >= b.y && y < b.y + BOX_H) {
          if (i === cursor) confirm();
          else { cursor = i; resetAnim(); game.audio.sfx('select'); }
          return;
        }
      }
      const a = PREVIEW_AREA;
      if (x >= a.x && x < a.x + a.w && y >= a.y && y < a.y + a.h) confirm();
    },
  };
}
