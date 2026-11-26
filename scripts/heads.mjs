// Write the default head images of every fighter to assets/faces/<id>-front.png and
// assets/faces/<id>-side.png (HEAD_W x HEAD_H, painted by js/headart.js).
// Usage: node scripts/heads.mjs [preview.png] [zoom]
//   preview.png (optional): also write a zoomed sheet with all heads (one row per fighter).
// The game loads these files as the default heads. Replace a PNG by hand to change a head;
// running this script again overwrites the files.
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { FIGHTERS } from '../js/fighters.js';
import { paintHead } from '../js/headart.js';
import { HEAD_W, HEAD_H } from '../js/config.js';

const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function crc32(buf) { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}
// Encode RGBA pixels as a PNG file (8-bit RGBA, no filter).
export function encodePng(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'assets', 'faces');
mkdirSync(outDir, { recursive: true });
const heads = [];
for (const def of FIGHTERS) {
  for (const view of ['front', 'side']) {
    const px = paintHead(def, view);
    const file = join(outDir, `${def.id}-${view}.png`);
    writeFileSync(file, encodePng(HEAD_W, HEAD_H, px));
    heads.push(px);
    console.log('Saved: ' + file);
  }
}

const [preview, zoomArg] = process.argv.slice(2);
if (preview) {
  const z = parseInt(zoomArg || '8', 10), pad = 4, cols = 2, rows = FIGHTERS.length;
  const cw = (HEAD_W + pad) * z, ch = (HEAD_H + pad) * z, w = cw * cols, h = ch * rows;
  const img = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) { img[i * 4] = 58; img[i * 4 + 1] = 58; img[i * 4 + 2] = 82; img[i * 4 + 3] = 255; }
  heads.forEach((px, n) => {
    const ox = (n % cols) * cw + (pad / 2) * z, oy = Math.floor(n / cols) * ch + (pad / 2) * z;
    for (let y = 0; y < HEAD_H; y++) for (let x = 0; x < HEAD_W; x++) {
      const s = (y * HEAD_W + x) * 4;
      if (!px[s + 3]) continue;
      for (let yy = 0; yy < z; yy++) for (let xx = 0; xx < z; xx++) {
        const d = ((oy + y * z + yy) * w + ox + x * z + xx) * 4;
        img[d] = px[s]; img[d + 1] = px[s + 1]; img[d + 2] = px[s + 2];
      }
    }
  });
  writeFileSync(preview, encodePng(w, h, img));
  console.log('Preview: ' + preview);
}
