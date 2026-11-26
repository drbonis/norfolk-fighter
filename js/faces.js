// Custom face store: load/save head images, process uploaded photos into
// 16-color pixel heads, provide the default front and side heads (js/headart.js, assets/faces).
// DOM-light: no document access at import time (safe to import in Node).
import { HEAD_W, HEAD_H } from './config.js';
import { storage } from './storage.js';
import { paintHead } from './headart.js';

const OUTLINE = [16, 16, 16];   // #101010
const MAX_COLORS = 16;
const WHITE_MIN = 235;          // r,g,b above this = background white
const SATURATION_BOOST = 1.15;

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

// ---------- image processing helpers ----------

// Downscale in several steps (each at most 2x) with smoothing enabled.
// Returns a canvas of exactly HEAD_W x HEAD_H.
function downscale(source, crop) {
  let cur = source;
  let sx = crop.x, sy = crop.y, sw = crop.w, sh = crop.h;
  let w = Math.max(1, Math.round(sw)), h = Math.max(1, Math.round(sh));
  // Halve until the next step would go below the final size.
  while (w > HEAD_W * 2 && h > HEAD_H * 2) {
    const nw = Math.max(HEAD_W, Math.round(w / 2));
    const nh = Math.max(HEAD_H, Math.round(h / 2));
    const c = makeCanvas(nw, nh);
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(cur, sx, sy, sw, sh, 0, 0, nw, nh);
    cur = c; sx = 0; sy = 0; sw = nw; sh = nh; w = nw; h = nh;
  }
  const out = makeCanvas(HEAD_W, HEAD_H);
  const g = out.getContext('2d');
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.drawImage(cur, sx, sy, sw, sh, 0, 0, HEAD_W, HEAD_H);
  return out;
}

// Make near-white pixels connected to the border transparent (flood fill).
function removeWhiteBackground(data, w, h) {
  const isBg = (i) => data[i + 3] < 128 ||
    (data[i] > WHITE_MIN && data[i + 1] > WHITE_MIN && data[i + 2] > WHITE_MIN);
  const seen = new Uint8Array(w * h);
  const stack = [];
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const p = y * w + x;
    if (seen[p] || !isBg(p * 4)) return;
    seen[p] = 1;
    stack.push(p);
  };
  for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
  for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
  while (stack.length) {
    const p = stack.pop();
    const x = p % w, y = (p - x) / w;
    data[p * 4 + 3] = 0;
    push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1);
  }
}

// Oval mask: pixel centers outside the ellipse become transparent.
function applyOvalMask(data, w, h) {
  const cx = w / 2, cy = h / 2, rx = w / 2, ry = h / 2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy > 1) data[(y * w + x) * 4 + 3] = 0;
    }
  }
}

function boostSaturation(data) {
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;
    const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    for (let k = 0; k < 3; k++) {
      const v = lum + (data[i + k] - lum) * SATURATION_BOOST;
      data[i + k] = v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
    }
  }
}

// Median cut over the opaque pixels. Replaces their colors in place by the
// average color of their box. Returns the palette (array of [r,g,b]).
function medianCut(data, maxColors) {
  const idx = [];
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 0) idx.push(i);
  if (!idx.length) return [];
  const range = (box) => {
    const mn = [255, 255, 255], mx = [0, 0, 0];
    for (const i of box) {
      for (let k = 0; k < 3; k++) {
        const v = data[i + k];
        if (v < mn[k]) mn[k] = v;
        if (v > mx[k]) mx[k] = v;
      }
    }
    let ch = 0, best = -1;
    for (let k = 0; k < 3; k++) {
      if (mx[k] - mn[k] > best) { best = mx[k] - mn[k]; ch = k; }
    }
    return { ch, spread: best };
  };
  const boxes = [idx];
  while (boxes.length < maxColors) {
    // pick the box with the biggest spread * population that can be split
    let bi = -1, bs = 0, bch = 0;
    for (let b = 0; b < boxes.length; b++) {
      if (boxes[b].length < 2) continue;
      const r = range(boxes[b]);
      const score = r.spread * Math.sqrt(boxes[b].length);
      if (r.spread > 0 && score > bs) { bs = score; bi = b; bch = r.ch; }
    }
    if (bi < 0) break;
    const box = boxes[bi];
    box.sort((a, b) => data[a + bch] - data[b + bch]);
    const mid = box.length >> 1;
    boxes.splice(bi, 1, box.slice(0, mid), box.slice(mid));
  }
  const palette = [];
  for (const box of boxes) {
    let r = 0, g = 0, b = 0;
    for (const i of box) { r += data[i]; g += data[i + 1]; b += data[i + 2]; }
    const n = box.length;
    const col = [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
    palette.push(col);
    for (const i of box) { data[i] = col[0]; data[i + 1] = col[1]; data[i + 2] = col[2]; }
  }
  return palette;
}

// 1 px outline on opaque pixels that touch transparency (4-neighbours).
// Pixels outside the image count as transparent.
function applyOutline(data, w, h) {
  const opaque = new Uint8Array(w * h);
  for (let p = 0; p < w * h; p++) opaque[p] = data[p * 4 + 3] > 0 ? 1 : 0;
  const clear = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !opaque[y * w + x];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!opaque[y * w + x]) continue;
      if (clear(x - 1, y) || clear(x + 1, y) || clear(x, y - 1) || clear(x, y + 1)) {
        const i = (y * w + x) * 4;
        data[i] = OUTLINE[0]; data[i + 1] = OUTLINE[1]; data[i + 2] = OUTLINE[2];
        data[i + 3] = 255;
      }
    }
  }
}

function processImage(source, crop) {
  const small = downscale(source, crop);
  const g = small.getContext('2d');
  const img = g.getImageData(0, 0, HEAD_W, HEAD_H);
  const d = img.data;
  removeWhiteBackground(d, HEAD_W, HEAD_H);
  applyOvalMask(d, HEAD_W, HEAD_H);
  // binary alpha so quantization and outline see clean shapes
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] >= 128 ? 255 : 0;
  boostSaturation(d);
  medianCut(d, MAX_COLORS);
  applyOutline(d, HEAD_W, HEAD_H);
  g.putImageData(img, 0, 0);
  return small;
}

// ---------- store ----------

// Views: 'front' (intro, win pose, select screen) and 'side' (fight poses, looking right).
export const VIEWS = ['front', 'side'];
// Which uploaded or default image shows for a view. An upload wins over the default
// art; when only the other view was uploaded, that upload shows in both views.
export function pickHead(custom, other, fallback) { return custom || other || fallback; }

export function createFaceStore() {
  const cache = new Map();      // 'id|view' -> canvas | null (null = known missing)
  const loading = new Map();    // 'id|view' -> Promise
  const defaults = new Map();   // 'id|view' -> canvas (PNG from assets/faces, or painted)
  const flips = new WeakMap();  // canvas -> mirrored canvas

  const ck = (id, view) => id + '|' + view;
  function key(id, view) { return 'face:' + id + (view === 'side' ? ':side' : ''); }

  function load(id, view = 'front') {
    const k = ck(id, view);
    if (cache.get(k)) return Promise.resolve(cache.get(k));
    if (loading.has(k)) return loading.get(k);
    const url = storage.getRaw(key(id, view));
    if (!url || typeof Image === 'undefined') {
      cache.set(k, null);
      return Promise.resolve(null);
    }
    const p = new Promise((resolve) => {
      const im = new Image();
      im.onload = () => {
        const c = makeCanvas(HEAD_W, HEAD_H);
        c.getContext('2d').drawImage(im, 0, 0, HEAD_W, HEAD_H);
        // ignore a result that arrives after set()/remove() replaced it
        if (loading.get(k) === p) cache.set(k, c);
        loading.delete(k);
        resolve(cache.get(k) || null);
      };
      im.onerror = () => {
        if (loading.get(k) === p) cache.set(k, null);
        loading.delete(k);
        resolve(null);
      };
      im.src = url;
    });
    loading.set(k, p);
    return p;
  }

  function get(id, view = 'front') {
    const k = ck(id, view);
    if (cache.has(k)) return cache.get(k);
    load(id, view); // async; returns null until ready
    return cache.has(k) ? cache.get(k) : null;
  }

  function preload(ids) {
    return Promise.all(ids.flatMap((id) => VIEWS.map((v) => load(id, v))));
  }

  function set(id, canvas, view = 'front') {
    const copy = makeCanvas(HEAD_W, HEAD_H);
    copy.getContext('2d').drawImage(canvas, 0, 0);
    const k = ck(id, view);
    loading.delete(k);
    cache.set(k, copy);
    storage.setRaw(key(id, view), copy.toDataURL('image/png'));
  }

  function remove(id, view = 'front') {
    const k = ck(id, view);
    loading.delete(k);
    cache.set(k, null);
    storage.remove(key(id, view));
  }

  function has(id, view = 'front') {
    const k = ck(id, view);
    if (cache.get(k)) return true;
    if (cache.get(k) === null) return false;
    return storage.getRaw(key(id, view)) !== null;
  }

  // Default head: the painted art at once, replaced by assets/faces/<id>-<view>.png
  // when that file has loaded (so a hand-edited PNG wins).
  function defaultHead(def, view = 'front') {
    const k = ck(def.id, view);
    let c = defaults.get(k);
    if (c) return c;
    c = makeCanvas(HEAD_W, HEAD_H);
    const g = c.getContext('2d');
    const img = g.createImageData(HEAD_W, HEAD_H);
    img.data.set(paintHead(def, view));
    g.putImageData(img, 0, 0);
    defaults.set(k, c);
    if (typeof Image !== 'undefined') {
      const im = new Image();
      im.onload = () => { g.clearRect(0, 0, HEAD_W, HEAD_H); g.drawImage(im, 0, 0, HEAD_W, HEAD_H); };
      im.src = new URL('../assets/faces/' + def.id + '-' + view + '.png', import.meta.url).href;
    }
    return c;
  }

  function headFor(def, view = 'front') {
    const other = view === 'side' ? 'front' : 'side';
    return pickHead(get(def.id, view), get(def.id, other), null) || defaultHead(def, view);
  }

  function mirrored(canvas) {
    let m = flips.get(canvas);
    if (m) return m;
    m = makeCanvas(canvas.width, canvas.height);
    const g = m.getContext('2d');
    g.translate(canvas.width, 0);
    g.scale(-1, 1);
    g.drawImage(canvas, 0, 0);
    flips.set(canvas, m);
    return m;
  }

  return { get, load, preload, set, remove, has, processImage, defaultHead, headFor, mirrored };
}
