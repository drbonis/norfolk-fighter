// Boot, fixed-step game loop and screen manager.
import { VW, VH, STEP_MS } from './config.js';
import { storage, getSettings, saveSettings } from './storage.js';
import { setLang } from './i18n.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createFaceStore } from './faces.js';
import { createScreen as createTitle } from './screens/title.js';
import { createScreen as createSelect } from './screens/select.js';
import { createScreen as createFight } from './screens/fight.js';
import { createScreen as createFaces } from './screens/faces.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const settings = getSettings();
setLang(settings.lang);

const game = {
  canvas, ctx,
  storage,
  input: createInput(document.getElementById('touch')),
  audio: createAudio(),
  faces: createFaceStore(),
  screens: {},
  screen: null,
  screenName: null,
  frame: 0,
  setScreen(name, params = {}) {
    if (game.screen && game.screen.exit) game.screen.exit();
    game.screenName = name;
    game.screen = game.screens[name];
    game.screen.enter(params);
  },
  settings,
  saveSettings(patch) { Object.assign(settings, patch); saveSettings(patch); },
};
game.audio.setMuted(!!settings.muted);

game.screens.title = createTitle(game);
game.screens.select = createSelect(game);
game.screens.fight = createFight(game);
game.screens.faces = createFaces(game);

// ---------- scaling ----------
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  let scale = Math.min(w / VW, h / VH);
  if (scale >= 1) scale = Math.floor(scale * 2) / 2; // half-integer steps keep pixels even
  const cw = Math.round(VW * scale), ch = Math.round(VH * scale);
  canvas.style.width = cw + 'px';
  canvas.style.height = ch + 'px';
  canvas.style.left = Math.floor((w - cw) / 2) + 'px';
  canvas.style.top = Math.floor((h - ch) / 2) + 'px';
  game.scale = scale;
  game.canvasRect = { left: Math.floor((w - cw) / 2), top: Math.floor((h - ch) / 2), w: cw, h: ch };
  const portrait = h > w && 'ontouchstart' in window;
  document.getElementById('rotate').classList.toggle('hidden', !portrait);
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 100));
resize();

// ---------- taps on the canvas (virtual coordinates) ----------
canvas.addEventListener('pointerdown', (e) => {
  game.audio.unlock();
  const r = game.canvasRect;
  const x = (e.clientX - r.left) / game.scale;
  const y = (e.clientY - r.top) / game.scale;
  if (game.screen && game.screen.tap) game.screen.tap(x, y);
});
document.addEventListener('pointerdown', () => game.audio.unlock(), { once: false });
document.addEventListener('keydown', () => game.audio.unlock(), { once: false });

// fullscreen on first touch (best effort, mobile only)
let fsTried = false;
document.addEventListener('pointerdown', () => {
  if (fsTried || !('ontouchstart' in window)) return;
  fsTried = true;
  const el = document.documentElement;
  const fn = el.requestFullscreen || el.webkitRequestFullscreen;
  if (fn) { try { fn.call(el).catch(() => {}); } catch (e) { /* ignore */ } }
  if (screen.orientation && screen.orientation.lock) {
    screen.orientation.lock('landscape').catch(() => {});
  }
});

// ---------- loop ----------
let last = performance.now();
let acc = 0;
function loop(now) {
  acc += Math.min(now - last, 250);
  last = now;
  let steps = 0;
  while (acc >= STEP_MS && steps < 4) {
    game.input.update();
    game.screen.update();
    game.frame++;
    acc -= STEP_MS;
    steps++;
  }
  if (steps === 4) acc = 0;
  ctx.imageSmoothingEnabled = false;
  game.screen.draw(ctx);
  requestAnimationFrame(loop);
}

// Optional deep link: index.html#faces opens the face editor directly.
const initial = location.hash.slice(1);
game.setScreen(game.screens[initial] && initial !== 'fight' ? initial : 'title');
window.NF = game;
requestAnimationFrame(loop);
