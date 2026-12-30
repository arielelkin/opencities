// Run once on a fresh Valencia build, before making further local changes.
// See places/es/valencia/LESSONS.md for the inputs.
import { readFileSync, writeFileSync } from "node:fs";
import proj4 from "proj4";
import { readExtract } from "../../packages/opencities/src/builder/extract.mjs";
import { area, project, simplify, tidy } from "../../packages/opencities/src/builder/geo.mjs";
import { chooseRoof, readGrid, roofHeight } from "../../packages/opencities/src/builder/pnoa.mjs";
import { readTiles, localHeight } from "../../packages/opencities/src/builder/pnoa-laz.mjs";

const [extract, asc, directory, flag] = process.argv.slice(2);
if (!directory || directory.startsWith("--") || (flag && flag !== "--write")) throw new Error("Expected an OSM extract, a .asc grid and a directory of NPC02 tiles, optionally followed by --write");
const cell = await readTiles(directory);
const folder = "places/es/valencia/", read = (file) => JSON.parse(readFileSync(folder + file + ".json"));
const place = read("place"), scene = read("scene"), facts = read("facts"), p = project(place.center);
const grid = await readGrid(asc), utm = proj4("EPSG:4326", "+proj=utm +zone=30 +ellps=GRS80 +units=m +no_defs");
const [ways] = readExtract(extract, [['way["building"]']], [39.42, -0.42, 39.51, -0.31]);
const map = new Map(ways.map((w) => ["w" + w.id, w]));
const seen = new Set(), multiple = new Set();
for (const id of [...scene.buildings.map((b) => b[0]), ...scene.parts.map((b) => b[9])]) {
  if (seen.has(id)) multiple.add(id);
  seen.add(id);
}

// Catastro covers at least 80% of these outlines with a single count of
// floors. Its implied height differs by over 4 m and the two flights do
// not confirm one another within 2 m. Keep the existing drawing for now.
const review = new Set([493771518, 495257682, 495706864, 498882828, 502935262, 692509761, 807759850, 809977111, 810033238, 810285709, 1258371257, 1329988439, 1461428024, 1465668931, 1530188269]);
const changes = [], checks = [], differences = [];
function measure(row, key, top, start) {
  const id = row[key], way = map.get(id);
  if (!way || multiple.has(id) || way.geometry.some((q) => !q)) return;
  const t = way.tags;
  if (t.height || t.min_height || t["building:min_level"] || t["building:part"] || t["roof:height"] || t["roof:levels"] || t["roof:shape"] || t.construction || t.demolished || t.historic) return;
  if (!/^(yes|apartments|house|residential|detached|terrace|commercial|retail|office|warehouse|industrial|school)$/.test(t.building)) return;
  // Only a whole, plain outline identical to the one in this extract.
  const ring = tidy(simplify(way.geometry.slice(0, -1).map(p.to), 0.7));
  if (!ring || area(ring) > 3000 || JSON.stringify(ring.flat()) !== JSON.stringify(row.slice(start))) return;
  const outline = way.geometry.slice(0, -1).map(({ lon, lat }) => utm.forward([lon, lat]));
  const older = roofHeight(grid, outline), recent = localHeight(cell, outline);
  if (recent && older && !t.start_date) differences.push(Math.abs(recent - older));
  if (t["building:levels"]) {
    const n = Number(t["building:levels"]), height = chooseRoof(null, older, recent, t.start_date)?.height;
    if (height && n > 0 && n <= 40) checks.push(Math.abs(height - (3.4 * n + 0.6)));
    return;
  }
  if (facts[id]?.height || review.has(way.id)) return;
  const before = row[top] / 2, result = chooseRoof(before, older, recent, t.start_date);
  if (!result) return;
  changes.push({ id, before, ...result });
  row[top] = result.height * 2;
}

for (const row of scene.buildings) measure(row, 0, 1, 2);
for (const row of scene.parts) if (!row[1] && !row[2] && !row[3]) measure(row, 9, 0, 10);
checks.sort((a, b) => a - b);
console.error({ matched: changes.length, changed: changes.filter((q) => q.height !== q.before).length, controls: checks.length, medianError: checks[checks.length >> 1] });
console.log(JSON.stringify(changes));
differences.sort((a, b) => a - b);
const latest = changes.filter((r) => r.survey === 2023).length;
console.error({ latest, overlap: differences.length, medianDifference: differences[differences.length >> 1] });
if (flag === "--write") {
  const url = "https://pnoa.ign.es/pnoa-lidar/modelo-digital-de-superficie-normalizado";
  if (place.sources.some((s) => s.url === url)) throw new Error("Run on a fresh build so heights are counted only once");
  if (!changes.length || changes.length > place.counts.guessed) throw new Error("Check the extract, grid and scene");
  place.counts.guessed -= changes.length;
  place.counts.recorded += changes.length;
  place.heights = `${latest} roof heights from the 2023 PNOA laser survey and ${changes.length - latest} from 2009. Other buildings use recorded heights, floor counts or estimates from nearby buildings`;
  place.sources.splice(0, 0,
    { name: "Obra derivada de LiDAR-PNOA-cob3 2022-2025 CC BY 4.0 scne.es", license: "CC BY 4.0", url: "https://centrodedescargas.cnig.es/CentroDescargas/catalogo.do?Serie=LIDA3", used: "2023 building and ground returns for roof heights" },
    { name: "Obra derivada de PNOA-LiDAR MDSn Edificaciones 2009, CC BY 4.0 scne.es", license: "CC BY 4.0", url, used: "Typical roof heights above ground on plain buildings" },
    { name: "Dirección General del Catastro, INSPIRE Buildings", license: "CC BY 4.0", url: "https://ovc.catastro.meh.es/INSPIRE/wfsBU.aspx?service=WFS&request=GetCapabilities", used: "Cross-checks against above-ground floor counts" }
  );
  writeFileSync(folder + "scene.json", JSON.stringify(scene));
  // Match the compact list of private map IDs in this place's manifest.
  const text = JSON.stringify(place, null, 2).replace(/"private": \[[^\]]*\]/, `"private": ${JSON.stringify(place.private).replaceAll(",", ", ")}`);
  writeFileSync(folder + "place.json", text + "\n");
}
