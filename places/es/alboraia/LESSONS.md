# Alboraia

Alboraia has three very different centres. The old town sits inland, Patacona is on the beach and Port Saplaya surrounds a marina. A centre in the fields keeps all three, the Carraixet and the Palauet Nolla in neighbouring Meliana on a 6.1 km square. The city boundary remains the OpenStreetMap boundary for Alboraia.

## Build

```sh
npm run new -- 'Alboraia, Spain' --name Alboraia --at '39.510,-0.342' --reach 3050 --most 44200 --extract valencia.osm.pbf
node site/scripts/art/alboraia-heights.mjs valencia.osm.pbf
npm run languages -- places/es/alboraia
```

The base build uses the 2026-12-29 Geofabrik extract. It found 7,708 mapped buildings and added 1,540 from IGN through Overture. Keep the low rural buildings separate from the tall apartments when estimating floors. The centre selector in the city module is for choosing the builder. The reach controls the visible square.

The base command regenerates estimates. Preserve the reviewed scene before rebuilding and reapply the survey corrections described in SOURCES.md. Check the marina, the Via Xurra crossing and the church tower. Retain the private home exclusions. In a combined checkout with València, run `npm run neighbors -- es/alboraia` and cross in both directions. The two builder selectors must be disjoint even though the maps overlap.

## Rebuilding without losing the review

Use a separate checkout for the new build. The generated place has 6,392 estimated heights before the local review. Keep the existing private ID list, style, view, walk, landmark definitions, models, source credits and translations. The ground and roof settings and local style follow [@gdilla’s València work](https://github.com/gdilla/opencities/tree/44f8038136de54c468728ada851d61a7d30e0254). For a combined build, the two selector boxes meet at latitude 39.487, halfway between the build centres.

The second command restores the 1,520 PNOA heights and 13 Catastro floor counts from the reviewed snapshot. Pass the same extract used for the build. The script checks its checksum and the original rows, including outlines and estimated heights, before writing. A repeat run or changed input stops the script. The command does not download surveys or evaluate newer data. For a like-for-like rebuild, compare the old and new rows by OSM ID and exact outline, across both buildings and parts. Only transfer a reviewed top to a single unchanged outline after checking new height, floor and construction tags. Recheck changes against the survey sources. Do not copy all of scene.json onto a new map. Recount recorded, floor-derived and estimated heights, then rerun the tour and neighbor checks.
