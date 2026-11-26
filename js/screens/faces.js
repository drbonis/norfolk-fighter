// Face editor screen: drives the #face-editor DOM overlay.
import { HEAD_W, HEAD_H, VW, VH } from '../config.js';
import { t } from '../i18n.js';
import { FIGHTERS } from '../fighters.js';

// Prompt for the user's image generator. It stays in English because image
// generators work best with English.
// Spanish version (for reference only):
// "Crea una caricatura de la cara de la foto adjunta, al estilo de un retrato
//  de personaje de un juego de lucha arcade de 16 bits de los años 90. Vista
//  frontal, mirando directamente a la cámara, expresión neutra o ligeramente
//  feroz. Rasgos exagerados pero reconocibles, proporciones de cabeza grande.
//  Colores planos y sólidos, contornos gruesos y oscuros, sin degradados, sin
//  sombreado, sin textura. Incluye el pelo. Solo la cabeza: sin cuello, sin
//  hombros, sin objetos de fondo. Fondo blanco puro y liso. Imagen cuadrada."
export const STYLE_PROMPT =
  'Create a cartoon caricature of the face in the attached photo, in the style of a 1990s 16-bit arcade fighting game character portrait. ' +
  'Front view, looking straight at the camera, neutral or slightly fierce expression. ' +
  'Exaggerated but recognizable features, big head proportions. ' +
  'Flat solid colors, thick dark outlines, no gradients, no shading, no texture. ' +
  'Include the hair. Only the head: no neck, no shoulders, no background objects. ' +
  'Plain pure white background. Square image.';

// Prompt for the side view (profile).
// Spanish version (for reference only):
// "Crea una caricatura de la cara de la foto adjunta, al estilo de un retrato
//  de personaje de un juego de lucha arcade de 16 bits de los años 90. Vista
//  lateral (perfil): la cabeza mira hacia la derecha, solo se ve un ojo, y la
//  nariz y la barbilla apuntan al borde derecho de la imagen. Colores planos y
//  sólidos, contornos gruesos y oscuros, sin degradados, sin sombreado, sin
//  textura. Incluye el pelo. Solo la cabeza: sin cuello, sin hombros, sin
//  objetos de fondo. Fondo blanco puro y liso. Imagen cuadrada."
export const SIDE_PROMPT =
  'Create a cartoon caricature of the face in the attached photo, in the style of a 1990s 16-bit arcade fighting game character portrait. ' +
  'Side view (profile): the head faces to the right, we see only one eye, nose and chin point to the right edge of the image. ' +
  'Flat solid colors, thick dark outlines, no gradients, no shading, no texture. ' +
  'Include the hair. Only the head: no neck, no shoulders, no background objects. ' +
  'Plain pure white background. Square image.';

const INSET = 10;
let CROP_W = 252, CROP_H = 280;   // replaced in init() by the #face-crop canvas size
let OVAL = { x: INSET, y: INSET, w: CROP_W - 2 * INSET, h: CROP_H - 2 * INSET };
const MAX_SOURCE = 1024;     // longest side of the working copy of the photo
const PROCESS_MS = 80;       // minimum time between processImage calls
const FLASH_MS = 1500;

export function createScreen(game) {
  let ready = false;
  let active = false;
  let el = {};
  let fighterId = FIGHTERS[0].id;
  let faceView = 'front';

  // image + view state
  let source = null;          // canvas (downscaled working copy of the photo)
  let view = { ox: 0, oy: 0, zoom: 1, minZoom: 0.1, maxZoom: 10 };
  let processed = null;       // last processed HEAD_W x HEAD_H canvas
  let dirty = false;
  let rafId = 0;
  let lastProcess = -1e9;
  const pointers = new Map(); // pointerId -> {x, y}
  let lastMid = null, lastDist = 0;
  const flashTimers = new Map();

  const def = () => FIGHTERS.find((f) => f.id === fighterId) || FIGHTERS[0];

  // ---------- helpers ----------
  function applyI18n() {
    el.root.querySelectorAll('[data-i18n]').forEach((n) => { n.textContent = t(n.dataset.i18n); });
  }

  function flash(button, key) {
    clearTimeout(flashTimers.get(button));
    button.textContent = t(key);
    flashTimers.set(button, setTimeout(() => {
      button.textContent = t(button.dataset.i18n);
    }, FLASH_MS));
  }

  function clearFlash() {
    for (const [btn, id] of flashTimers) { clearTimeout(id); btn.textContent = t(btn.dataset.i18n); }
    flashTimers.clear();
  }

  function copyCanvas(src) {
    const c = document.createElement('canvas');
    c.width = HEAD_W; c.height = HEAD_H;
    c.getContext('2d').drawImage(src, 0, 0);
    return c;
  }

  function updateCurrent() {
    el.current.replaceChildren(copyCanvas(game.faces.headFor(def(), faceView)));
  }

  function updateExample() {
    const g = el.example.getContext('2d');
    g.clearRect(0, 0, HEAD_W, HEAD_H);
    g.drawImage(game.faces.defaultHead(def(), faceView), 0, 0);
  }

  function selectFighter(id) {
    fighterId = id;
    el.select.value = id;
    refreshView();
  }

  function refreshView() {
    const id = fighterId, v = faceView;
    el.view.value = v;
    el.prompt.value = v === 'side' ? SIDE_PROMPT : STYLE_PROMPT;
    updateExample();
    updateCurrent();
    // the custom face loads asynchronously the first time
    // (an upload of the other view shows when this view has none)
    Promise.all([game.faces.load(id, 'front'), game.faces.load(id, 'side')]).then(() => { if (active && fighterId === id && faceView === v) updateCurrent(); });
  }

  function fillViewOptions() {
    for (const o of el.view.options) o.textContent = t('faces_' + o.value);
  }

  function mirrorSource() {
    if (!source) return;
    const c = document.createElement('canvas');
    c.width = source.width; c.height = source.height;
    const g = c.getContext('2d');
    g.translate(c.width, 0);
    g.scale(-1, 1);
    g.drawImage(source, 0, 0);
    view.ox = CROP_W - (view.ox + source.width * view.zoom);
    source = c;
    requestRender();
  }

  // ---------- crop canvas ----------
  function coverZoom() {
    return Math.max(OVAL.w / source.width, OVAL.h / source.height);
  }

  function resetView() {
    const z = coverZoom();
    view.zoom = z;
    view.minZoom = z * 0.25;
    view.maxZoom = z * 8;
    view.ox = CROP_W / 2 - (source.width * z) / 2;
    view.oy = CROP_H / 2 - (source.height * z) / 2;
  }

  function zoomAt(factor, px, py) {
    const nz = Math.min(view.maxZoom, Math.max(view.minZoom, view.zoom * factor));
    const f = nz / view.zoom;
    view.ox = px - (px - view.ox) * f;
    view.oy = py - (py - view.oy) * f;
    view.zoom = nz;
  }

  function drawCrop() {
    const g = el.crop.getContext('2d');
    g.clearRect(0, 0, CROP_W, CROP_H);
    g.fillStyle = '#222';
    g.fillRect(0, 0, CROP_W, CROP_H);
    if (source) {
      g.imageSmoothingEnabled = true;
      g.drawImage(source, view.ox, view.oy, source.width * view.zoom, source.height * view.zoom);
    } else {
      g.fillStyle = '#888';
      g.font = '16px monospace';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(t('faces_no_image'), CROP_W / 2, CROP_H / 2);
    }
    // darken everything outside the oval (even-odd fill)
    g.save();
    g.beginPath();
    g.rect(0, 0, CROP_W, CROP_H);
    g.ellipse(CROP_W / 2, CROP_H / 2, OVAL.w / 2, OVAL.h / 2, 0, 0, Math.PI * 2);
    g.fillStyle = 'rgba(0,0,0,0.65)';
    g.fill('evenodd');
    g.restore();
    g.beginPath();
    g.ellipse(CROP_W / 2, CROP_H / 2, OVAL.w / 2, OVAL.h / 2, 0, 0, Math.PI * 2);
    g.lineWidth = 2;
    g.strokeStyle = '#ffd23f';
    g.stroke();
  }

  function cropRect() {
    return {
      x: (OVAL.x - view.ox) / view.zoom,
      y: (OVAL.y - view.oy) / view.zoom,
      w: OVAL.w / view.zoom,
      h: OVAL.h / view.zoom,
    };
  }

  function drawPreviews() {
    for (const c of [el.preview, el.preview4]) {
      const g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.clearRect(0, 0, c.width, c.height);
      if (processed) g.drawImage(processed, 0, 0, c.width, c.height);
    }
  }

  function runProcess() {
    if (!source) { processed = null; drawPreviews(); return; }
    processed = game.faces.processImage(source, cropRect());
    drawPreviews();
  }

  function frame(now) {
    rafId = 0;
    if (!active) return;
    drawCrop();
    if (dirty) {
      if (now - lastProcess >= PROCESS_MS) {
        lastProcess = now;
        dirty = false;
        runProcess();
      } else {
        rafId = requestAnimationFrame(frame); // wait for the throttle
      }
    }
  }

  function requestRender(withProcess = true) {
    if (withProcess) dirty = true;
    if (!rafId && active) rafId = requestAnimationFrame(frame);
  }

  // ---------- pointer input on the crop canvas ----------
  function canvasPoint(e) {
    const r = el.crop.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (CROP_W / r.width),
      y: (e.clientY - r.top) * (CROP_H / r.height),
    };
  }

  function gestureState() {
    const pts = [...pointers.values()];
    if (pts.length === 1) return { mid: { x: pts[0].x, y: pts[0].y }, dist: 0 };
    const [a, b] = pts;
    return {
      mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      dist: Math.hypot(a.x - b.x, a.y - b.y),
    };
  }

  function onPointerDown(e) {
    if (!source) return;
    e.preventDefault();
    try { el.crop.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    pointers.set(e.pointerId, canvasPoint(e));
    const gs = gestureState();
    lastMid = gs.mid; lastDist = gs.dist;
  }

  function onPointerMove(e) {
    if (!pointers.has(e.pointerId)) return;
    e.preventDefault();
    pointers.set(e.pointerId, canvasPoint(e));
    const gs = gestureState();
    if (pointers.size >= 2 && lastDist > 0 && gs.dist > 0) {
      zoomAt(gs.dist / lastDist, gs.mid.x, gs.mid.y);
    }
    if (lastMid) {
      view.ox += gs.mid.x - lastMid.x;
      view.oy += gs.mid.y - lastMid.y;
    }
    lastMid = gs.mid; lastDist = gs.dist;
    requestRender();
  }

  function onPointerUp(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pointers.size) {
      const gs = gestureState();
      lastMid = gs.mid; lastDist = gs.dist;
    } else {
      lastMid = null; lastDist = 0;
    }
  }

  function onWheel(e) {
    if (!source) return;
    e.preventDefault();
    const p = canvasPoint(e);
    zoomAt(Math.exp(-e.deltaY * 0.0015), p.x, p.y);
    requestRender();
  }

  // ---------- file loading ----------
  function loadFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const im = new Image();
      im.onload = () => {
        // working copy, limited in size so processing stays cheap
        const k = Math.min(1, MAX_SOURCE / Math.max(im.naturalWidth, im.naturalHeight));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(im.naturalWidth * k));
        c.height = Math.max(1, Math.round(im.naturalHeight * k));
        const g = c.getContext('2d');
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
        g.drawImage(im, 0, 0, c.width, c.height);
        source = c;
        resetView();
        pointers.clear();
        requestRender();
      };
      im.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  // ---------- buttons ----------
  function copyPrompt() {
    const done = () => flash(el.copy, 'faces_copied');
    const fallback = () => {
      el.prompt.focus();
      el.prompt.select();
      try { document.execCommand('copy'); } catch (err) { /* ignore */ }
      el.prompt.blur();
      done();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(el.prompt.value).then(done, fallback);
    } else {
      fallback();
    }
  }

  function save() {
    if (source && dirty) { dirty = false; lastProcess = performance.now(); runProcess(); }
    if (!processed) { flash(el.save, 'faces_no_image'); return; }
    game.faces.set(fighterId, processed, faceView);
    game.audio.sfx('confirm');
    updateCurrent();
    flash(el.save, 'faces_saved');
  }

  function removeFace() {
    game.faces.remove(fighterId, faceView);
    game.audio.sfx('back');
    updateCurrent();
  }

  function back() {
    game.audio.sfx('back');
    game.setScreen('title');
  }

  function onKey(e) {
    if (active && e.key === 'Escape') { e.preventDefault(); back(); }
  }

  // ---------- setup ----------
  function init() {
    const $ = (id) => document.getElementById(id);
    el = {
      root: $('face-editor'), select: $('face-fighter'), current: $('face-current'),
      example: $('face-example'), prompt: $('face-prompt'), copy: $('face-copy'),
      file: $('face-file'), crop: $('face-crop'), preview: $('face-preview'),
      preview4: $('face-preview4'), save: $('face-save'), remove: $('face-remove'),
      back: $('face-back'), view: $('face-view'), mirror: $('face-mirror'),
    };
    CROP_W = el.crop.width; CROP_H = el.crop.height;
    OVAL = { x: INSET, y: INSET, w: CROP_W - 2 * INSET, h: CROP_H - 2 * INSET };
    for (const f of FIGHTERS) {
      const o = document.createElement('option');
      o.value = f.id;
      o.textContent = f.name;
      el.select.appendChild(o);
    }
    for (const v of ['front', 'side']) {
      const o = document.createElement('option');
      o.value = v;
      el.view.appendChild(o);
    }
    el.view.addEventListener('change', () => { faceView = el.view.value; refreshView(); });
    el.mirror.addEventListener('click', mirrorSource);
    el.select.addEventListener('change', () => selectFighter(el.select.value));
    el.copy.addEventListener('click', copyPrompt);
    el.file.addEventListener('change', () => loadFile(el.file.files[0]));
    el.save.addEventListener('click', save);
    el.remove.addEventListener('click', removeFace);
    el.back.addEventListener('click', back);
    el.crop.addEventListener('pointerdown', onPointerDown);
    el.crop.addEventListener('pointermove', onPointerMove);
    el.crop.addEventListener('pointerup', onPointerUp);
    el.crop.addEventListener('pointercancel', onPointerUp);
    el.crop.addEventListener('wheel', onWheel, { passive: false });
    ready = true;
  }

  return {
    enter(params) {
      if (!ready) init();
      active = true;
      game.input.setLayout('hidden');
      el.root.classList.remove('hidden');
      applyI18n();
      fillViewOptions();
      if (params && (params.view === 'front' || params.view === 'side')) faceView = params.view;
      source = null; processed = null; dirty = false;
      el.file.value = '';
      pointers.clear();
      const start = params && params.fighterId;
      selectFighter(FIGHTERS.some((f) => f.id === start) ? start : fighterId);
      drawCrop();
      drawPreviews();
      document.addEventListener('keydown', onKey);
    },
    exit() {
      active = false;
      document.removeEventListener('keydown', onKey);
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      clearFlash();
      source = null; processed = null; pointers.clear();
      if (el.root) el.root.classList.add('hidden');
    },
    update() {},
    draw(ctx) {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, VW, VH);
    },
    tap() {},
  };
}
