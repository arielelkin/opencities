// CNIG, LiDAR-PNOA-cob3. The file name gives the northwest corner in
// whole kilometres in ETRS89 / UTM zone 30N. Both elevations are in metres.
import { readFileSync, readdirSync } from "node:fs";
import { Worker, parentPort, workerData } from "node:worker_threads";
import { join } from "node:path";
import { createLazPerf } from "laz-perf";
import { boxOf, inside } from "./geo.mjs";
import { distance } from "./pnoa.mjs";

const EMPTY = -32768;
function tile(L, file, west, north) {
  if (file.length < 375 || file.toString("ascii", 0, 4) !== "LASF" || file[104] !== 136 || file.readUInt16LE(105) !== 38) throw new Error("Expected a compressed LAS 1.4 format 8 file");
  const [x1, x0, y1, y0] = [179, 187, 195, 203].map((o) => file.readDoubleLE(o));
  if (!(x0 >= west && x1 <= west + 1000 && y0 >= north - 1000 && y1 <= north)) throw new Error("PNOA tile bounds do not match its name");
  const [sx, sy, sz, ox, oy, oz] = [131, 139, 147, 155, 163, 171].map((o) => file.readDoubleLE(o));
  const roof = new Int16Array(1e6).fill(EMPTY), ground = new Int16Array(1e6).fill(EMPTY);
  const buffer = L._malloc(file.length), point = L._malloc(38), zip = new L.LASZip();
  try {
    L.HEAPU8.set(file, buffer);
    zip.open(buffer, file.length);
    const count = zip.getCount();
    if (!count || count !== Number(file.readBigUInt64LE(247))) throw new Error("Invalid point count");
    for (let i = 0; i < count; i++) {
      zip.getPoint(point);
      const kind = L.HEAPU8[point + 16];
      if ((kind !== 2 && kind !== 6) || (L.HEAPU8[point + 15] & 12)) continue;
      const view = L.HEAP32, at = point >> 2;
      const x = Math.floor(view[at] * sx + ox - west);
      const y = Math.floor(view[at + 1] * sy + oy - north + 1000);
      const z = Math.round((view[at + 2] * sz + oz) * 10);
      if (x < 0 || y < 0 || x >= 1000 || y >= 1000 || z < -200 || z > 2000) continue;
      const j = y * 1000 + x;
      if (kind === 6) roof[j] = Math.max(roof[j], z);
      else if (ground[j] === EMPTY || z < ground[j]) ground[j] = z;
    }
  } finally {
    zip.delete();
    L._free(point);
    L._free(buffer);
  }
  return { roof, ground };
}

// A worker holds only one compressed file and its decoder. Transfer the
// two 1 m grids back to the caller, including ground across tile boundaries.
if (workerData?.pnoaTile) {
  const { pnoaTile, west, north } = workerData;
  const result = tile(await createLazPerf(), readFileSync(pnoaTile), west, north);
  parentPort.postMessage(result, [result.roof.buffer, result.ground.buffer]);
}

function decode(pnoaTile, west, north) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: { pnoaTile, west, north } });
    worker.once("message", resolve);
    worker.once("error", reject);
    worker.once("exit", () => reject(new Error(`No grids received from ${pnoaTile}`)));
  });
}

export async function readTiles(path, say = console.error) {
  const tiles = new Map(), files = readdirSync(path).sort();
  let next = 0;
  async function load() {
    while (next < files.length) {
      const name = files[next++], match = /^PNOA_2023_VAL_(\d{3})-(\d{4})_H30_NPC02\.laz$/.exec(name);
      if (!match) continue;
      const west = Number(match[1]) * 1000, north = Number(match[2]) * 1000;
      tiles.set(west + north / 1000 - 1, await decode(join(path, name), west, north));
      say(name);
    }
  }
  await Promise.all(Array.from({ length: 4 }, load));
  if (!tiles.size) throw new Error("No 2023 Valencia NPC02 tiles");
  return (x, y) => {
    const t = tiles.get(Math.floor(x / 1000) * 1000 + Math.floor(y / 1000));
    if (!t) return;
    const j = (y % 1000) * 1000 + (x % 1000);
    return [t.roof[j], t.ground[j]];
  };
}

function quantile(a, p) {
  return a[Math.floor((a.length - 1) * p)];
}

/** For plain roofs use the median interior roof elevation less the median
 * nearby ground elevation. Require a consistent street and one main roof. */
export function localHeight(cell, ring) {
  const [a, b, c, d] = boxOf(ring);
  if (!cell(Math.floor((a + c) / 2), Math.floor((b + d) / 2))) return null;
  const roof = [], ground = [];
  let interior = 0;
  for (let x = Math.floor(a) - 12; x < c + 12; x++) for (let y = Math.floor(b) - 12; y < d + 12; y++) {
    const q = [x + 0.5, y + 0.5], within = inside(q, ring);
    let dist = Infinity;
    for (let k = 0; k < ring.length; k++) dist = Math.min(dist, distance(q, ring[k], ring.at(k - 1)));
    if (within ? dist < 1 : dist > 12) continue;
    if (within) interior++;
    const sample = cell(x, y);
    if (!sample) continue;
    if (within && sample[0] !== EMPTY) roof.push(sample[0]);
    if (!within && sample[1] !== EMPTY) ground.push(sample[1]);
  }
  if (roof.length < 12 || roof.length < 0.7 * interior || ground.length < 15) return null;
  roof.sort((x, y) => x - y);
  ground.sort((x, y) => x - y);
  if (quantile(roof, 0.9) - quantile(roof, 0.1) > 30 || quantile(ground, 0.9) - quantile(ground, 0.1) > 15) return null;
  const h = (quantile(roof, 0.5) - quantile(ground, 0.5)) / 10;
  return h >= 3 && h <= 60 ? Math.round(h * 2) / 2 : null;
}
