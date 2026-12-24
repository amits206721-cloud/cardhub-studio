import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

// Pure-Node antialiased SDF renderer producing exact PNG + ICO icons matching BrandMark.tsx
function clamp(v, min = 0, max = 1) {
  return v < min ? min : v > max ? max : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function roundedBoxSDF(px, py, cx, cy, hw, hh, r) {
  const dx = Math.abs(px - cx) - hw + r;
  const dy = Math.abs(py - cy) - hh + r;
  const outside = Math.hypot(Math.max(dx, 0), Math.max(dy, 0));
  const inside = Math.min(Math.max(dx, dy), 0);
  return outside + inside - r;
}

function blendOver(dst, src, alpha) {
  const a = clamp(alpha);
  const outA = a + dst[3] * (1 - a);
  if (outA <= 0) return [0, 0, 0, 0];
  return [
    (src[0] * a + dst[0] * dst[3] * (1 - a)) / outA,
    (src[1] * a + dst[1] * dst[3] * (1 - a)) / outA,
    (src[2] * a + dst[2] * dst[3] * (1 - a)) / outA,
    outA,
  ];
}

const C_START = hexToRgb("#b45309"); // amber-700
const C_MID = hexToRgb("#d97706");   // amber-600
const C_END = hexToRgb("#be123c");   // rose-700

const TILES = [
  { x: 12, y: 12, color: hexToRgb("#fffaf0"), alpha: 1.0 },
  { x: 34.5, y: 12, color: hexToRgb("#fde68a"), alpha: 0.92 },
  { x: 12, y: 34.5, color: hexToRgb("#fecdd3"), alpha: 0.88 },
  { x: 34.5, y: 34.5, color: hexToRgb("#fffaf0"), alpha: 1.0 },
];

function sampleGradient(u, v) {
  const t = clamp((u + v) * 0.5);
  if (t <= 0.5) {
    const k = t * 2;
    return [lerp(C_START[0], C_MID[0], k), lerp(C_START[1], C_MID[1], k), lerp(C_START[2], C_MID[2], k)];
  }
  const k = (t - 0.5) * 2;
  return [lerp(C_MID[0], C_END[0], k), lerp(C_MID[1], C_END[1], k), lerp(C_MID[2], C_END[2], k)];
}

function renderIconRGBA(size, maskable = false) {
  const buf = Buffer.alloc(size * size * 4);
  const aa = 64 / size; // 1 pixel in 64x64 viewBox units
  const tileScale = maskable ? 0.72 : 1.0;
  const offset = maskable ? (64 * (1 - tileScale)) / 2 : 0;

  for (let y = 0; y < size; y++) {
    const vy = ((y + 0.5) / size) * 64;
    for (let x = 0; x < size; x++) {
      const vx = ((x + 0.5) / size) * 64;
      let px = [0, 0, 0, 0];

      const bgColor = sampleGradient((x + 0.5) / size, (y + 0.5) / size);
      if (maskable) {
        px = [bgColor[0], bgColor[1], bgColor[2], 1];
      } else {
        const dBg = roundedBoxSDF(vx, vy, 32, 32, 32, 32, 20);
        const bgCov = clamp(0.5 - dBg / aa);
        if (bgCov > 0) px = blendOver(px, bgColor, bgCov);
      }

      if (px[3] > 0) {
        for (const tile of TILES) {
          const tx = offset + (tile.x + 8.75) * tileScale;
          const ty = offset + (tile.y + 8.75) * tileScale;
          const hw = 8.75 * tileScale;
          const r = 5 * tileScale;
          const dTile = roundedBoxSDF(vx, vy, tx, ty, hw, hw, r);
          const cov = clamp(0.5 - dTile / aa);
          if (cov > 0) {
            px = blendOver(px, tile.color, cov * tile.alpha);
          }
        }
      }

      const i = (y * size + x) * 4;
      buf[i] = Math.round(clamp(px[0], 0, 255));
      buf[i + 1] = Math.round(clamp(px[1], 0, 255));
      buf[i + 2] = Math.round(clamp(px[2], 0, 255));
      buf[i + 3] = Math.round(clamp(px[3], 0, 1) * 255);
    }
  }
  return buf;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePNG(size, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0; // filter None
    rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });

  return Buffer.concat([signature, pngChunk("IHDR", ihdr), pngChunk("IDAT", idat), pngChunk("IEND", Buffer.alloc(0))]);
}

function encodeICO(pngEntries) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // ICO type
  header.writeUInt16LE(pngEntries.length, 4);

  const dir = Buffer.alloc(16 * pngEntries.length);
  let offset = 6 + dir.length;

  pngEntries.forEach((entry, idx) => {
    const base = idx * 16;
    dir[base] = entry.size >= 256 ? 0 : entry.size;
    dir[base + 1] = entry.size >= 256 ? 0 : entry.size;
    dir[base + 2] = 0;
    dir[base + 3] = 0;
    dir.writeUInt16LE(1, base + 4); // planes
    dir.writeUInt16LE(32, base + 6); // bpp
    dir.writeUInt32LE(entry.data.length, base + 8);
    dir.writeUInt32LE(offset, base + 12);
    offset += entry.data.length;
  });

  return Buffer.concat([header, dir, ...pngEntries.map((e) => e.data)]);
}

const outDir = path.resolve(process.cwd(), "public", "icons");
fs.mkdirSync(outDir, { recursive: true });

const targets = [
  { file: path.join(outDir, "icon-192.png"), size: 192, maskable: false },
  { file: path.join(outDir, "icon-512.png"), size: 512, maskable: false },
  { file: path.join(outDir, "icon-maskable-512.png"), size: 512, maskable: true },
  { file: path.join(outDir, "apple-touch-icon.png"), size: 180, maskable: false },
  { file: path.resolve(process.cwd(), "src", "app", "apple-icon.png"), size: 180, maskable: false },
];

for (const t of targets) {
  const rgba = renderIconRGBA(t.size, t.maskable);
  fs.writeFileSync(t.file, encodePNG(t.size, rgba));
  console.log("Generated", path.relative(process.cwd(), t.file), `(${t.size}x${t.size})`);
}

const icoSizes = [16, 32, 48];
const icoEntries = icoSizes.map((size) => ({
  size,
  data: encodePNG(size, renderIconRGBA(size, false)),
}));
const icoBuf = encodeICO(icoEntries);
fs.writeFileSync(path.resolve(process.cwd(), "public", "favicon.ico"), icoBuf);
fs.writeFileSync(path.resolve(process.cwd(), "src", "app", "favicon.ico"), icoBuf);
console.log("Generated public/favicon.ico and src/app/favicon.ico");
