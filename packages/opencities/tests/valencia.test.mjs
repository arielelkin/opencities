import assert from "node:assert/strict";
import test from "node:test";
import { gardenTower, stretch } from "../src/builder/cities/es-valencia.mjs";

const box = (x, y, w, h = w) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]].map(([a, b]) => ({ lon: a / 10000, lat: b / 10000 }));

test("the sections of a tower end at its known height, by their share of the floors", () => {
  const site = (id, height) => ({ type: "way", id, tags: { building: "yes", height }, geometry: box(0, 0, 10) }), part = (id, levels, x, more) => ({ type: "way", id, tags: { "building:part": "yes", "building:levels": levels, ...more }, geometry: box(x, 1, 3) });
  const sections = [part(1, "20", 1), part(2, "10", 5), part(3, "20", 50)];
  stretch([site(9, "80")], sections);
  assert.deepEqual(sections.map((q) => q.tags.height), ["80.0", "40.0", undefined]);
  // A height far from what the floors say is doubtful, and a section with a height of its own knows better.
  const doubtful = [part(1, "17", 1)], known = [part(1, "20", 1), part(2, "20", 5, { height: "60" })];
  stretch([site(9, "75")], doubtful);
  stretch([site(9, "80")], known);
  assert.equal(doubtful[0].tags.height, undefined);
  assert.equal(known[0].tags.height, undefined);
});

test("the tower of Blasco Ibáñez Garden is what its low base leaves of the site", () => {
  const at = (q) => q.map(([lon, lat]) => ({ lon, lat })), site = { type: "way", id: 391550332, geometry: at([[0, 0], [8, 0], [10, 0], [12, 5], [10, 10], [0, 10], [0, 0]]) };
  const base = { id: 1280061887, geometry: at([[0, 10], [0, 8], [2, 8], [4, 7], [5, 6], [6, 5], [8, 2], [8, 0], [10, 0], [10, 10], [0, 10]]) };
  assert.deepEqual(gardenTower([], []), []);
  const [tower] = gardenTower([site], [base]);
  assert.equal(tower.geometry.length, 10);
  assert.deepEqual(tower.geometry.at(-2), { lon: 0, lat: 0 });
});
