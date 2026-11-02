// Custom face store: load/save head images, process uploaded photos into
// 16-color pixel heads, render default pixel faces.
// DOM-light: no document access at import time (safe to import in Node).
import { HEAD_W, HEAD_H } from './config.js';
import { storage } from './storage.js';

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

export function createFaceStore() {
  const cache = new Map();      // id -> canvas | null (null = known missing)
  const loading = new Map();    // id -> Promise
  const defaults = new Map();   // def.id -> canvas
  const flips = new WeakMap();  // canvas -> mirrored canvas

  function key(id) { return 'face:' + id; }

  function load(id) {
    if (cache.get(id)) return Promise.resolve(cache.get(id));
    if (loading.has(id)) return loading.get(id);
    const url = storage.getRaw(key(id));
    if (!url) {
      cache.set(id, null);
      return Promise.resolve(null);
    }
    const p = new Promise((resolve) => {
      const im = new Image();
      im.onload = () => {
        const c = makeCanvas(HEAD_W, HEAD_H);
        c.getContext('2d').drawImage(im, 0, 0, HEAD_W, HEAD_H);
        // ignore a result that arrives after set()/remove() replaced it
        if (loading.get(id) === p) cache.set(id, c);
        loading.delete(id);
        resolve(cache.get(id) || null);
      };
      im.onerror = () => {
        if (loading.get(id) === p) cache.set(id, null);
        loading.delete(id);
        resolve(null);
      };
      im.src = url;
    });
    loading.set(id, p);
    return p;
  }

  function get(id) {
    if (cache.has(id)) return cache.get(id);
    load(id); // async; returns null until ready
    return cache.has(id) ? cache.get(id) : null;
  }

  function preload(ids) {
    return Promise.all(ids.map(load));
  }

  function set(id, canvas) {
    const copy = makeCanvas(HEAD_W, HEAD_H);
    copy.getContext('2d').drawImage(canvas, 0, 0);
    loading.delete(id);
    cache.set(id, copy);
    storage.setRaw(key(id), copy.toDataURL('image/png'));
  }

  function remove(id) {
    loading.delete(id);
    cache.set(id, null);
    storage.remove(key(id));
  }

  function has(id) {
    if (cache.get(id)) return true;
    if (cache.get(id) === null) return false;
    return storage.getRaw(key(id)) !== null;
  }

  function defaultHead(def) {
    let c = defaults.get(def.id);
    if (c) return c;
    c = makeCanvas(HEAD_W, HEAD_H);
    const g = c.getContext('2d');
    const rows = def.face || [];
    const pal = def.facePalette || {};
    for (let y = 0; y < HEAD_H && y < rows.length; y++) {
      const row = rows[y];
      for (let x = 0; x < HEAD_W && x < row.length; x++) {
        const ch = row[x];
        if (ch === '.' || !pal[ch]) continue;
        g.fillStyle = pal[ch];
        g.fillRect(x, y, 1, 1);
      }
    }
    defaults.set(def.id, c);
    return c;
  }

  function headFor(def) {
    return get(def.id) || defaultHead(def);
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
