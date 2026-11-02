// Title screen: logo, attract mode, main menu and inline options.
import { VW, VH } from '../config.js';
import { drawText, textWidth } from '../font.js';
import { STAGES } from '../stages.js';
import { t, setLang, getLang, LANGS } from '../i18n.js';

const ITEM_Y = Math.round(VH * 0.52);
const ITEM_H = 22;
const OPT_Y = Math.round(VH * 0.52);
const OPT_H = 24;
const BOX_W = 184;
const BOX_X = (VW - BOX_W) >> 1;
const IS_TOUCH = typeof window !== 'undefined' && 'ontouchstart' in window;

export function createScreen(game) {
  let state = 'attract'; // 'attract' | 'menu' | 'options'
  let cursor = 0;
  let optCursor = 0;
  let tick = 0;

  const MENU = [
    { key: 'menu_arcade', act: () => game.setScreen('select', { mode: 'arcade' }) },
    { key: 'menu_versus', act: () => game.setScreen('select', { mode: 'versus' }) },
    { key: 'menu_faces', act: () => game.setScreen('faces') },
    { key: 'menu_options', act: () => { state = 'options'; optCursor = 0; } },
  ];

  function sfx(n) { game.audio.sfx(n); }

  function toggleLang() {
    const i = LANGS.indexOf(getLang());
    const next = LANGS[(i + 1) % LANGS.length];
    setLang(next);
    game.saveSettings({ lang: next });
  }
  function toggleSound() {
    const muted = !game.audio.muted;
    game.audio.setMuted(muted);
    game.saveSettings({ muted });
  }
  function activateOption(i) {
    if (i === 0) { toggleLang(); sfx('confirm'); }
    else if (i === 1) { toggleSound(); sfx('confirm'); }
    else { state = 'menu'; sfx('back'); }
  }

  function updateMenu(inp) {
    if (inp.pressed.up) { cursor = (cursor + MENU.length - 1) % MENU.length; sfx('select'); }
    if (inp.pressed.down) { cursor = (cursor + 1) % MENU.length; sfx('select'); }
    if (inp.pressed.punch || inp.pressed.start) { sfx('confirm'); MENU[cursor].act(); }
    else if (inp.pressed.kick) { state = 'attract'; sfx('back'); }
  }

  function updateOptions(inp) {
    if (inp.pressed.up) { optCursor = (optCursor + 2) % 3; sfx('select'); }
    if (inp.pressed.down) { optCursor = (optCursor + 1) % 3; sfx('select'); }
    if (optCursor < 2 && (inp.pressed.left || inp.pressed.right)) activateOption(optCursor);
    else if (inp.pressed.punch || inp.pressed.start) activateOption(optCursor);
    else if (inp.pressed.kick) { state = 'menu'; sfx('back'); }
  }

  function drawBackground(ctx) {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, VW, VH);
    const st = STAGES && STAGES.street;
    if (st && st.draw) {
      const camX = Math.floor(tick * 0.5) % 160;
      st.draw(ctx, camX, game.frame);
    }
    ctx.fillStyle = 'rgba(8,4,20,0.72)';
    ctx.fillRect(0, 0, VW, VH);
    // diagonal stripes
    ctx.fillStyle = 'rgba(255,60,60,0.07)';
    const off = Math.floor(tick / 2) % 32;
    for (let x = -VH - 32 + off; x < VW; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, VH);
      ctx.lineTo(x + 12, VH);
      ctx.lineTo(x + 12 + VH, 0);
      ctx.lineTo(x + VH, 0);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawLogoLine(ctx, text, y, scale, c1, c2) {
    const cx = VW >> 1;
    drawText(ctx, text, cx, y, { scale, color: c1, align: 'center', shadow: '#000' });
    // lower half in second color
    const h = 7 * scale;
    const w = textWidth(text, scale);
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - (w >> 1) - 2, y + (h >> 1) + 1, w + 4, h);
    ctx.clip();
    drawText(ctx, text, cx, y, { scale, color: c2, align: 'center' });
    ctx.restore();
    // sliding shine
    const period = 180;
    const p = (tick % period) / period;
    const sx = Math.floor(cx - (w >> 1) - 30 + p * (w + 60));
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(sx, y - 2); ctx.lineTo(sx + 10, y - 2);
    ctx.lineTo(sx + 2, y + h + 2); ctx.lineTo(sx - 8, y + h + 2);
    ctx.closePath();
    ctx.clip();
    drawText(ctx, text, cx, y, { scale, color: '#fff', align: 'center' });
    ctx.restore();
  }

  function drawLogo(ctx) {
    const bob = Math.round(Math.sin(tick / 30) * 2);
    const y1 = Math.round(VH * 0.09);
    const y2 = y1 + 7 * 5 + 8;
    const yb = y2 + 7 * 4 + 8;
    const bx = (VW >> 1) - 120;
    drawLogoLine(ctx, 'NORFOLK', y1 + bob, 5, '#ffd23a', '#ff6a1a');
    drawLogoLine(ctx, 'FIGHTER', y2 + bob, 4, '#ff4040', '#a01030');
    // underline bar
    ctx.fillStyle = '#ffd23a';
    ctx.fillRect(bx, yb + bob, 240, 2);
    ctx.fillStyle = '#ff4040';
    ctx.fillRect(bx, yb + 3 + bob, 240, 1);
  }

  function itemBox(ctx, y, h, selected) {
    if (!selected) return;
    const blink = (tick >> 3) & 1;
    ctx.fillStyle = 'rgba(255,210,58,0.18)';
    ctx.fillRect(BOX_X, y - 3, BOX_W, h);
    ctx.fillStyle = blink ? '#fff' : '#ffd23a';
    ctx.fillRect(BOX_X, y - 3, BOX_W, 1);
    ctx.fillRect(BOX_X, y - 3 + h - 1, BOX_W, 1);
  }

  function drawMenu(ctx) {
    for (let i = 0; i < MENU.length; i++) {
      const y = ITEM_Y + i * ITEM_H;
      const sel = i === cursor;
      itemBox(ctx, y, ITEM_H - 2, sel);
      drawText(ctx, t(MENU[i].key), VW >> 1, y + 2, {
        scale: 2, color: sel ? '#ffd23a' : '#c8c8d8', align: 'center', shadow: '#000',
      });
      if (sel) {
        const w = textWidth(t(MENU[i].key), 2);
        const a = (tick >> 4) & 1;
        drawText(ctx, '>', (VW >> 1) - (w >> 1) - 14 + a, y + 2, { scale: 2, color: '#fff', align: 'left' });
      }
    }
  }

  function drawOptions(ctx) {
    const rows = [
      [t('options_lang'), getLang().toUpperCase()],
      [t('options_sound'), game.audio.muted ? t('off') : t('on')],
      [t('back'), null],
    ];
    for (let i = 0; i < rows.length; i++) {
      const y = OPT_Y + i * OPT_H;
      const sel = i === optCursor;
      itemBox(ctx, y, OPT_H - 2, sel);
      const col = sel ? '#ffd23a' : '#c8c8d8';
      if (rows[i][1] === null) {
        drawText(ctx, rows[i][0], VW >> 1, y + 3, { scale: 2, color: col, align: 'center', shadow: '#000' });
      } else {
        drawText(ctx, rows[i][0], BOX_X + 8, y + 3, { scale: 2, color: col, align: 'left', shadow: '#000' });
        drawText(ctx, '<' + rows[i][1] + '>', BOX_X + BOX_W - 8, y + 3, { scale: 2, color: sel ? '#fff' : col, align: 'right', shadow: '#000' });
      }
    }
  }

  return {
    enter() {
      state = 'attract';
      cursor = 0;
      optCursor = 0;
      tick = 0;
      game.input.setLayout('menu');
      game.audio.playMusic('title');
    },
    exit() {},
    update() {
      tick++;
      const inp = game.input;
      if (state === 'attract') {
        if (inp.anyPressed()) { state = 'menu'; sfx('confirm'); }
      } else if (state === 'menu') updateMenu(inp);
      else updateOptions(inp);
    },
    draw(ctx) {
      drawBackground(ctx);
      drawLogo(ctx);
      if (state === 'attract') {
        if ((tick >> 5) & 1) {
          drawText(ctx, IS_TOUCH ? t('tap_to_start') : t('press_start'), VW >> 1, ITEM_Y + 20,
            { scale: 2, color: '#fff', align: 'center', shadow: '#000' });
        }
      } else if (state === 'menu') drawMenu(ctx);
      else drawOptions(ctx);
      if (state !== 'attract') {
        drawText(ctx, 'P: OK  K: BACK', VW >> 1, VH - 30, { scale: 1, color: '#8888aa', align: 'center', shadow: '#000' });
      }
      drawText(ctx, '(C) 2026', VW >> 1, VH - 16, { scale: 1, color: '#8888aa', align: 'center', shadow: '#000' });
    },
    tap(x, y) {
      if (state === 'attract') { state = 'menu'; sfx('confirm'); return; }
      if (state === 'menu') {
        for (let i = 0; i < MENU.length; i++) {
          const top = ITEM_Y + i * ITEM_H - 3;
          if (y >= top && y < top + ITEM_H && x >= BOX_X - 20 && x < BOX_X + BOX_W + 20) {
            cursor = i; sfx('confirm'); MENU[i].act(); return;
          }
        }
      } else {
        for (let i = 0; i < 3; i++) {
          const top = OPT_Y + i * OPT_H - 3;
          if (y >= top && y < top + OPT_H && x >= BOX_X - 20 && x < BOX_X + BOX_W + 20) {
            optCursor = i; activateOption(i); return;
          }
        }
      }
    },
  };
}
