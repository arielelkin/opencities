// IGN's MDSn de edificaciones already gives metres above ground. There is
// no terrain to subtract. ASCII rows start at the north edge of the grid.
import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import { boxOf, inside } from "./geo.mjs";

export async function readGrid(path) {
  const keys = ["ncols", "nrows", "xllcorner", "yllcorner", "cellsize"], header = [], rows = [];
  for await (const line of createInterface({ input: createReadStream(path) })) {
    if (!line.trim()) continue;
    const words = line.trim().split(/\s+/);
    if (header.length < keys.length) {
      if (words[0].toLowerCase() !== keys[header.length] || words.length !== 2 || !Number.isFinite(+words[1])) throw new Error("Bad IGN grid header");
      header.push(+words[1]);
    } else {
      const row = Float32Array.from(words);
      if (row.length !== header[0] || !row.every(Number.isFinite)) throw new Error("Bad IGN grid row");
      rows.push(row);
    }
  }
  const [width, height, west, south, step] = header;
  if (!width || !height || rows.length !== height || !(step > 0)) throw new Error("Incomplete IGN grid");
  return { rows, west, north: south + height * step, step };
}

// Keep pixel centres at least half a cell away from every wall, including
// the inside corners of L-shaped houses. The next roof might be much taller.
export function distance([x, y], [a, b], [c, d]) {
  const u = c - a, v = d - b, f = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v || 1)));
  return Math.hypot(x - a - f * u, y - b - f * v);
}

/** A typical roof height in metres, or null for sparse, stepped or missing roofs. Ring in the grid's projected CRS. */
export function roofHeight({ rows, west, north, step }, ring) {
  const [x0, y0, x1, y1] = boxOf(ring), samples = [];
  let cells = 0;
  for (let j = Math.floor((north - y1) / step); j <= Math.floor((north - y0) / step); j++) {
    for (let i = Math.floor((x0 - west) / step); i <= Math.floor((x1 - west) / step); i++) {
      const p = [west + (i + 0.5) * step, north - (j + 0.5) * step];
      if (!inside(p, ring) || ring.some((q, k) => distance(p, q, ring.at(k - 1)) < step / 2)) continue;
      cells++;
      const h = rows[j]?.[i];
      if (h > 0) samples.push(h);
    }
  }
  if (samples.length < 8 || samples.length < 0.85 * cells) return null;
  samples.sort((a, b) => a - b);
  const at = (p) => samples[Math.floor((samples.length - 1) * p)];
  if (at(0.9) - at(0.1) > 3) return null;
  const h = at(0.5);
  return h >= 3 && h <= 45 ? Math.round(h * 2) / 2 : null;
}

/** Allow large changes only when both flights put the roof within 2 m
 * of the same height. A building's construction year is a lower bound. */
export function chooseRoof(before, older, recent, start) {
  const year = start ? Number(/^([0-9]{4})(?:-|$)/.exec(start)?.[1]) : 0;
  if (!(year < 2023)) return null;
  if (year >= 2009) older = null;
  const height = recent ?? older;
  if (!height || (before !== null && Math.abs(height - before) > 12 && !(recent && older && Math.abs(recent - older) <= 2))) return null;
  return { height, survey: recent ? 2023 : 2009 };
}
