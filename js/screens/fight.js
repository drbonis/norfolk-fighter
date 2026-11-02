// Fight screen: runs a match, draws stage, fighters, effects and HUD,
// handles pause, results and the arcade ladder.
import { VW, VH, FLOOR_Y, STAGE_W } from '../config.js';
import { createMatch } from '../engine.js';
import { createAI } from '../ai.js';
import { getFighter } from '../fighters.js';
import { buildFighterSprites, drawFighterFrame, handWorld } from '../sprites.js';
import { createRibbon } from '../ribbon.js';
import { STAGES } from '../stages.js';
import { drawText } from '../font.js';
import { t, tr } from '../i18n.js';
import { unlock, storage } from '../storage.js';

const HP_BAR_W = 190;

export function createScreen(game) {
  let params, match, ai, defs, sprites, sub, menu, msg, banner, paused;
  let shownHp, fx, ribbons, bursts, puffs, quakes, timerLowPlayed, tick, props;

  function enter(p) {
    params = p;
    tick = 0;
    const p2Id = p.mode === 'arcade' ? p.ladder[p.ladderIndex] : p.p2Id;
    defs = [getFighter(p.p1Id), getFighter(p2Id)];
    sprites = defs.map((d) => buildFighterSprites(d.body, d.id));
    const difficulty = p.mode === 'arcade' ? Math.min(1, 0.2 + p.ladderIndex * 0.16) : (p.difficulty ?? 0.5);
    ai = createAI(difficulty);
    match = createMatch({ p1Def: defs[0], p2Def: defs[1], stageId: defs[1].stage });
    sub = 'play'; menu = { items: [], cursor: 0 }; msg = null; banner = null; paused = false;
    shownHp = [defs[0].stats.hp, defs[1].stats.hp];
    fx = []; ribbons = []; bursts = []; puffs = []; quakes = [];
    // held props: a live ribbon for gymnasts
    props = defs.map((d, i) => sprites[i].style === 'gymnast'
      ? createRibbon({ color: d.body.colors.ribbon || d.body.colors.accent, light: '#ffffff', floorY: FLOOR_Y - 1 }) : null);
    timerLowPlayed = false;
    game.input.setLayout('fight');
    game.audio.playMusic('fight');
    game.faces.preload && game.faces.preload(defs.map((d) => d.id));
    handleEvents(); // roundStart was queued by createMatch
  }
  function exit() { match = null; }

  // ---------------------------------------------------------------- update
  function playerCommand() {
    const inp = game.input, f = match.fighters[0];
    const seq = defs[0].special.sequence;
    const alt = seq.slice(0, -1).concat(['S']);
    const special = inp.matchSequence(seq, f.facing) || inp.matchSequence(alt, f.facing);
    return {
      x: (inp.held.right ? 1 : 0) - (inp.held.left ? 1 : 0),
      y: inp.held.down ? 1 : (inp.held.up ? -1 : 0),
      punch: inp.pressed.punch || inp.pressed.special,
      kick: inp.pressed.kick,
      special,
    };
  }

  function update() {
    tick++;
    const inp = game.input;
    if (sub === 'result') { updateMenu(); return; }
    if (inp.pressed.start) {
      paused = !paused;
      menu = { items: [{ key: 'resume' }, { key: 'quit' }], cursor: 0 };
      game.audio.sfx(paused ? 'select' : 'back');
    }
    if (paused) { updateMenu(); return; }

    const slow = match.phase === 'ko' && (tick % 2 === 1);
    if (!slow) {
      const c1 = playerCommand();
      const c2 = match.phase === 'fight' ? ai.decide(match, match.fighters[1], match.fighters[0]) : null;
      match.step(c1, c2);
      handleEvents();
      updateProps();
    }
    // smooth hp bars
    for (let i = 0; i < 2; i++) {
      const hp = match.fighters[i].hp;
      if (shownHp[i] > hp) shownHp[i] = Math.max(hp, shownHp[i] - 0.8);
      else shownHp[i] = hp;
    }
    if (match.phase === 'fight' && match.timer <= 10 && !timerLowPlayed) { timerLowPlayed = true; game.audio.sfx('timer_low'); }
    updateFx();
    if (msg && --msg.life <= 0) msg = null;
    if (banner && --banner.life <= 0) banner = null;
  }

  function handleEvents() {
    const a = game.audio;
    for (const e of match.events) {
      switch (e.type) {
        case 'roundStart': {
          const final = match.round >= 3 || (match.wins[0] === match.rounds - 1 && match.wins[1] === match.rounds - 1);
          msg = { text: final ? t('final_round') : t('round', { n: match.round }), life: 100, scale: 2, color: '#ffd23f' };
          timerLowPlayed = false; a.sfx('round_start'); ai.reset && ai.reset();
          break;
        }
        case 'fight': msg = { text: t('fight'), life: 45, scale: 3, color: '#ff4040' }; a.sfx('fight'); break;
        case 'hit': a.sfx(e.heavy ? 'hit_heavy' : 'hit_light'); sparks(e.x, e.y, e.heavy ? 14 : 8, e.heavy ? ['#fff', '#ffd23f', '#ff6a00'] : ['#fff', '#ffe680']); break;
        case 'block': a.sfx('block'); sparks(e.x, e.y, 6, ['#8fd3ff', '#fff']); break;
        case 'whiff': a.sfx('whiff'); break;
        case 'jump': a.sfx('jump'); break;
        case 'land': a.sfx('land'); dust(e.x); break;
        case 'special': a.sfx('special'); break;
        case 'projectile': a.sfx('projectile'); break;
        case 'projectileHit': sparks(e.x, e.y, 12, ['#fff', '#ffb000', '#ff4000']); break;
        case 'splash': sparks(e.x, e.y - 6, 22, ['#ffffff', '#ff7fd0', '#ffb3e6', '#ff2fb0']); a.sfx('block'); break;
        case 'quake': a.sfx('quake'); quakes.push({ x: e.x, life: 30 }); for (let i = -6; i <= 6; i++) dust(e.x + i * 22); break;
        case 'teleport': a.sfx('teleport'); puffs.push({ x: e.x, y: e.y - 40, life: 20 }); break;
        case 'burst': bursts.push({ x: e.x, y: e.y, life: 24 }); break;
        case 'lash': ribbons.push({ who: e.who, x: e.x, y: e.y, life: 14, n: e.n }); if (e.n === 0) a.sfx('whiff'); break;
        case 'ko': a.sfx('ko'); msg = { text: t('ko'), life: 90, scale: 4, color: '#ff4040' }; break;
        case 'timeOver': msg = { text: t('time_over'), life: 80, scale: 2, color: '#ffd23f' }; break;
        case 'roundEnd': {
          if (e.winner < 0) msg = { text: t('draw'), life: 90, scale: 2, color: '#fff' };
          else msg = { text: e.perfect ? t('perfect') : t('wins', { name: defs[e.winner].name }), life: 120, scale: 2, color: e.perfect ? '#ffd23f' : '#fff' };
          break;
        }
        case 'firstSpecial': {
          if (e.who === 0 && unlock(defs[0].id)) { banner = { text: t('discovered'), life: 150 }; a.sfx('unlock'); }
          break;
        }
        case 'matchEnd': onMatchEnd(e.winner); break;
      }
    }
  }

  function onMatchEnd(winner) {
    sub = 'result';
    const won = winner === 0;
    game.audio.playMusic(won ? 'victory' : 'gameover');
    if (won && params.mode === 'arcade') {
      if (unlock(defs[0].id)) { banner = { text: t('discovered'), life: 200 }; game.audio.sfx('unlock'); }
      const prog = storage.get('progress', { arcadeWins: 0 }); prog.arcadeWins++; storage.set('progress', prog);
    }
    let items;
    if (params.mode === 'arcade') {
      if (won) items = params.ladderIndex + 1 < params.ladder.length ? [{ key: 'next' }] : [{ key: 'champion' }];
      else items = [{ key: 'yes' }, { key: 'no' }];
    } else items = [{ key: 'rematch' }, { key: 'quit' }];
    menu = { items, cursor: 0 };
    game.input.setLayout('menu');
  }

  function updateMenu() {
    const inp = game.input;
    if (inp.pressed.up || inp.pressed.down) { menu.cursor = (menu.cursor + (inp.pressed.down ? 1 : -1) + menu.items.length) % menu.items.length; game.audio.sfx('select'); }
    if (inp.pressed.punch || inp.pressed.start || inp.pressed.special) choose(menu.items[menu.cursor].key);
    if (inp.pressed.kick && paused) { paused = false; game.audio.sfx('back'); }
  }
  function choose(key) {
    game.audio.sfx('confirm');
    switch (key) {
      case 'resume': paused = false; break;
      case 'quit': case 'no': game.setScreen('title'); break;
      case 'next': game.setScreen('fight', Object.assign({}, params, { ladderIndex: params.ladderIndex + 1 })); break;
      case 'champion': game.setScreen('title'); break;
      case 'yes': case 'rematch': game.setScreen('fight', params); break;
    }
  }
  function tap(x, y) {
    if (!(paused || sub === 'result')) return;
    const top = VH / 2 + 10, h = 16;
    const i = Math.floor((y - top) / h);
    if (i >= 0 && i < menu.items.length) { menu.cursor = i; choose(menu.items[i].key); }
  }

  // --------------------------------------------------------------- props
  function fighterFrame(f) {
    const set = sprites[f.index];
    const frames = set.frames[f.anim] || set.frames.idle;
    return frames[Math.min(f.animFrame, frames.length - 1)];
  }
  function updateProps() {
    match.fighters.forEach((f, i) => {
      const r = props[i];
      if (!r || !f.visible) return;
      const hand = handWorld(fighterFrame(f), f.x, FLOOR_Y + f.y, f.facing);
      let mode = 'still';
      if (f.ribbonTip) mode = 'thrown';
      else if (f.state === 'idle' || f.state === 'win') mode = 'idle';
      else if (f.state === 'walk') mode = 'walk';
      else if (f.state === 'attack' || f.state === 'special' || f.state === 'jump' || f.state === 'crouch') mode = 'attack';
      r.update(hand, mode, f.ribbonTip ? { x: f.ribbonTip.x, y: FLOOR_Y + f.ribbonTip.y } : null);
    });
  }

  // ------------------------------------------------------------------ fx
  function sparks(x, y, n, colors) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 3;
      fx.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, life: 10 + Math.random() * 12, color: colors[i % colors.length], size: Math.random() < 0.3 ? 2 : 1 });
    }
  }
  function dust(x) {
    for (let i = 0; i < 5; i++) fx.push({ x: x + (Math.random() - 0.5) * 14, y: -1, vx: (Math.random() - 0.5) * 1.5, vy: -Math.random() * 1.2, life: 12 + Math.random() * 10, color: '#c8b89a', size: 1, gravity: 0.05 });
  }
  function updateFx() {
    for (const p of fx) { p.x += p.vx; p.y += p.vy; p.vy += p.gravity ?? 0.15; p.life--; }
    fx = fx.filter((p) => p.life > 0);
    for (const l of [ribbons, bursts, puffs, quakes]) for (const o of l) o.life--;
    ribbons = ribbons.filter((o) => o.life > 0); bursts = bursts.filter((o) => o.life > 0);
    puffs = puffs.filter((o) => o.life > 0); quakes = quakes.filter((o) => o.life > 0);
    // rage sparkles
    const f = match.fighters.find((q) => q.rage > 0);
    if (f && tick % 4 === 0) fx.push({ x: f.x + (Math.random() - 0.5) * 36, y: f.y - Math.random() * 105, vx: 0, vy: -0.6, life: 16, color: Math.random() < 0.5 ? '#ff3060' : '#ffd23f', size: 1, gravity: 0 });
  }

  // ---------------------------------------------------------------- draw
  function draw(ctx) {
    const shakeX = match.shake > 0 ? Math.round((Math.random() - 0.5) * match.shake) : 0;
    const shakeY = match.shake > 0 ? Math.round((Math.random() - 0.5) * match.shake * 0.6) : 0;
    const cam = Math.round(match.camX);
    const stage = STAGES[match.stageId] || STAGES.street;
    ctx.save();
    ctx.translate(shakeX, shakeY);
    stage.draw(ctx, cam, tick);
    ctx.save();
    ctx.translate(-cam, 0);
    drawQuakes(ctx);
    // fighters: draw the one in a more passive state first
    const [a, b] = match.fighters;
    const order = (a.state === 'attack' || a.state === 'special') ? [b, a] : [a, b];
    for (const f of order) { drawFighter(ctx, f); if (props[f.index] && f.visible) props[f.index].draw(ctx); }
    drawRibbons(ctx);
    drawProjectiles(ctx);
    drawBurstsPuffs(ctx);
    for (const p of fx) { ctx.fillStyle = p.color; ctx.fillRect(Math.round(p.x), Math.round(FLOOR_Y + p.y), p.size, p.size); }
    ctx.restore();
    ctx.restore();
    drawHud(ctx);
    if (msg) drawText(ctx, msg.text, VW / 2, VH / 2 - 40, { scale: msg.scale, color: msg.color, align: 'center', shadow: '#000' });
    if (banner) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 44, VW, 14);
      drawText(ctx, banner.text, VW / 2, 47, { scale: 1, color: (tick >> 3) & 1 ? '#ffd23f' : '#fff', align: 'center' });
    }
    if (paused) drawMenu(ctx, t('pause'));
    if (sub === 'result') drawMenu(ctx, resultTitle());
  }

  function drawFighter(ctx, f) {
    if (!f.visible) return;
    // floor shadow
    const lying = f.state === 'knockdown' || f.state === 'ko';
    const sw = lying ? 60 : Math.max(18, 40 - Math.min(30, -f.y / 6));
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(Math.round(f.x - sw / 2), FLOOR_Y - 3, Math.round(sw), 4);
    ctx.fillRect(Math.round(f.x - sw / 2) + 3, FLOOR_Y - 4, Math.round(sw) - 6, 1);
    const frame = fighterFrame(f);
    let head = game.faces.headFor(f.def);
    if ((f.facing < 0) !== !!frame.flip && head) head = game.faces.mirrored(head);
    const blink = (f.state === 'getup' || (f.invuln > 0 && f.state !== 'special')) && (tick & 2);
    if (blink) return;
    const opts = {};
    if (f.state === 'hit' && f.hitstun > 6 && (tick & 1)) opts.alpha = 0.7;
    drawFighterFrame(ctx, frame, head, f.x, FLOOR_Y + f.y, f.facing, opts);
  }

  function drawProjectiles(ctx) {
    for (const p of match.projectiles) {
      const x = Math.round(p.x), y = Math.round(FLOOR_Y + p.y);
      const dir = p.vx >= 0 ? 1 : -1;
      if (p.kind === 'shake') { drawShaker(ctx, x, y, dir * (tick * 0.22)); continue; }
      ctx.fillStyle = '#ff6a00'; ctx.fillRect(x - 12, y - 8, 24, 16);
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(x - 8, y - 5, 17, 10);
      ctx.fillStyle = '#fff'; ctx.fillRect(x - 2 + dir * 3, y - 2, 6, 4);
      ctx.fillStyle = '#ff6a00';
      for (let i = 1; i <= 4; i++) ctx.fillRect(x - dir * (12 + i * 6), y - 3 + ((tick + i) % 4), 4, 3);
    }
  }
  // spinning shaker bottle: pink body, white band, yellow lid, a few drops behind it
  function drawShaker(ctx, x, y, angle) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(angle);
    ctx.fillStyle = '#1a1020'; ctx.fillRect(-7, -12, 14, 24);           // outline
    ctx.fillStyle = '#ff2fb0'; ctx.fillRect(-6, -8, 12, 19);            // body
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-6, -2, 12, 3);             // label band
    ctx.fillStyle = '#ffd040'; ctx.fillRect(-5, -11, 10, 4);            // lid
    ctx.fillStyle = '#ff9fe0'; ctx.fillRect(-4, 2, 2, 7);               // highlight
    ctx.restore();
    ctx.fillStyle = (tick & 2) ? '#ffb3e6' : '#ffffff';
    for (let i = 1; i <= 3; i++) ctx.fillRect(x - Math.sign(angle || 1) * i * 5, y + 8 + ((tick + i) % 3), 2, 2);
  }
  function drawRibbons(ctx) {
    // sparkle ring where the thrown ribbon hits (n 1 = on the way out, 2 = on the way back)
    for (const r of ribbons) {
      if (!r.n) continue;
      const k = 14 - r.life, rad = 4 + k * 1.6;
      ctx.strokeStyle = r.life & 2 ? '#ffffff' : '#ff4fa3'; ctx.lineWidth = r.n === 2 ? 2 : 1;
      ctx.beginPath(); ctx.arc(Math.round(r.x), Math.round(FLOOR_Y + r.y), rad, 0, Math.PI * 2); ctx.stroke();
    }
  }
  function drawBurstsPuffs(ctx) {
    for (const b of bursts) {
      const r = (24 - b.life) * 4.5 + 9;
      ctx.strokeStyle = b.life & 2 ? '#ff3060' : '#ffd23f'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(Math.round(b.x), Math.round(FLOOR_Y + b.y), r, 0, Math.PI * 2); ctx.stroke();
    }
    for (const p of puffs) {
      const n = 10, r = (20 - p.life) * 2.2;
      ctx.fillStyle = p.life & 2 ? '#a050ff' : '#50207a';
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2;
        ctx.fillRect(Math.round(p.x + Math.cos(a) * r), Math.round(FLOOR_Y + p.y + Math.sin(a) * r * 1.4), 3, 3);
      }
    }
  }
  function drawQuakes(ctx) {
    for (const q of quakes) {
      const d = (30 - q.life) * 7.5;
      ctx.fillStyle = q.life & 2 ? '#d8c8a0' : '#8a7a58';
      for (const s of [-1, 1]) {
        const x = Math.round(q.x + s * d);
        ctx.fillRect(x - 3, FLOOR_Y - 6 - (q.life % 3), 6, 6 + (q.life % 3));
      }
    }
  }

  function drawHud(ctx) {
    const [a, b] = match.fighters;
    const y = 8;
    // dark band so bars and names stay readable over detailed backgrounds
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, VW, 38);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 38, VW, 2);
    // bars
    for (let i = 0; i < 2; i++) {
      const f = match.fighters[i];
      const x0 = i === 0 ? 10 : VW - 10 - HP_BAR_W;
      ctx.fillStyle = '#000'; ctx.fillRect(x0 - 1, y - 1, HP_BAR_W + 2, 10);
      ctx.fillStyle = '#7a1010'; ctx.fillRect(x0, y, HP_BAR_W, 8);
      const w1 = Math.round(HP_BAR_W * shownHp[i] / f.maxHp), w2 = Math.round(HP_BAR_W * f.hp / f.maxHp);
      ctx.fillStyle = '#ff4040'; ctx.fillRect(i === 0 ? x0 + HP_BAR_W - w1 : x0, y, w1, 8);
      ctx.fillStyle = f.hp / f.maxHp < 0.25 ? '#ff8000' : '#ffd23f'; ctx.fillRect(i === 0 ? x0 + HP_BAR_W - w2 : x0, y, w2, 8);
      ctx.fillStyle = '#fff'; ctx.fillRect(i === 0 ? x0 + HP_BAR_W - w2 : x0, y, w2, 2);
      // name + win marks
      const nameX = i === 0 ? x0 : x0 + HP_BAR_W;
      drawText(ctx, f.def.name, nameX, y + 11, { color: f.def.color || '#fff', align: i === 0 ? 'left' : 'right', shadow: '#000' });
      for (let w = 0; w < match.rounds; w++) {
        const wx = i === 0 ? x0 + HP_BAR_W - 8 - w * 10 : x0 + w * 10;
        ctx.fillStyle = w < match.wins[i] ? '#ffd23f' : '#333'; ctx.fillRect(wx, y + 12, 7, 5);
      }
      if (f.rage > 0 && (tick >> 2) & 1) drawText(ctx, 'POWER UP', i === 0 ? x0 + 60 : x0 + HP_BAR_W - 60, y + 11, { color: '#ff3060', align: i === 0 ? 'left' : 'right' });
    }
    // timer
    const tt = Math.max(0, Math.ceil(match.timer));
    ctx.fillStyle = '#000'; ctx.fillRect(VW / 2 - 18, y - 2, 36, 18);
    drawText(ctx, String(tt).padStart(2, '0'), VW / 2, y + 1, { scale: 2, color: tt <= 10 ? '#ff4040' : '#fff', align: 'center' });
    // labels
    drawText(ctx, t('player'), 10, y + 20, { color: '#aaa' });
    drawText(ctx, t('cpu'), VW - 10, y + 20, { color: '#aaa', align: 'right' });
    if (params.mode === 'arcade') drawText(ctx, (params.ladderIndex + 1) + '/' + params.ladder.length, VW / 2, y + 20, { color: '#aaa', align: 'center' });
  }

  function resultTitle() {
    const won = match.winner === 0;
    if (won && params.mode === 'arcade' && params.ladderIndex + 1 >= params.ladder.length) return t('champion');
    return won ? t('you_win') : t('you_lose');
  }
  function drawMenu(ctx, title) {
    ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(VW / 2 - 130, VH / 2 - 36, 260, 36 + 18 * menu.items.length + 12);
    drawText(ctx, title, VW / 2, VH / 2 - 26, { scale: 2, color: '#ffd23f', align: 'center', shadow: '#000' });
    if (sub === 'result' && match.winner === 0 && defs[0].taunt) drawText(ctx, tr(defs[0].taunt), VW / 2, VH / 2 - 8, { color: '#ccc', align: 'center' });
    if (sub === 'result' && params.mode === 'arcade' && match.winner !== 0) drawText(ctx, t('continue'), VW / 2, VH / 2 - 8, { color: '#fff', align: 'center' });
    const labels = { resume: t('resume'), quit: t('quit'), next: t('next_fight'), champion: t('back'), yes: t('yes'), no: t('no'), rematch: t('rematch') };
    menu.items.forEach((it, i) => {
      const sel = i === menu.cursor;
      drawText(ctx, (sel ? '> ' : '  ') + labels[it.key] + (sel ? ' <' : ''), VW / 2, VH / 2 + 12 + i * 16, { color: sel ? '#fff' : '#888', align: 'center', scale: 1 });
    });
  }

  return { enter, exit, update, draw, tap, get match() { return match; }, get ai() { return ai; }, set ai(v) { ai = v; } };
}
