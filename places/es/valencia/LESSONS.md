# What we learned about Valencia

## Building it again

```sh
npm run new -- "Valencia, Spain" --at "39.4640,-0.3640" --reach 4500 --most 44200 --extract valencia.osm.pbf
for n in cathedral llotja serrans quart nord; do node site/scripts/art/valencia-$n.mjs places/es/valencia; done
node site/scripts/art/valencia-trees.mjs
npm run roads -- places/es/valencia --extract valencia.osm.pbf
npm run trains -- places/es/valencia --extract valencia.osm.pbf
npm run furniture -- places/es/valencia
npm run signs -- places/es/valencia
npm run languages -- places/es/valencia
```

It takes about eight minutes. 4.5 km hold 42,570 buildings, just under the limit. 5 km would go over it. `new` drops `heights` from `place.json`, so put it back.

## Heights

- **Nothing was measured.** Spain's laser scan (PNOA-LiDAR, third coverage) has what is needed, but on December 28, 2026, its download page asked for a reCAPTCHA. Somebody could fetch the tiles by hand. It was flown from August 2023 to June 2024, so newer buildings, such as the Roig Arena, aren't in it.
- **The summary hides how much is known.** It calls a building estimated when only its sections have floors, and also the national survey's houses. About 64% of the buildings have a height or floors of their own, and 36% are guesses.
- **The usual height for a size was wrong for halls and schools.** Most wide buildings with known floors are tall flats, so about 6,700 others stood 24 m tall. `typicalRoof` in `builder/cities/es-valencia.mjs` follows the nine closest buildings instead. With known floors hidden, the average miss fell from 2.5 to 1.5 floors for wide buildings.
- **Towers drawn in sections have only floors there,** which at 3.4 m each came out up to 10 m too low. `stretch` makes them end at a published height (`TOWERS`), or at the height the map gives for the whole building. It skips a height more than a quarter off its floors: the map gives Sorolla Palace (w1152960670) 75 m for 17 floors, so it keeps about 58 m.
- **The map's own heights are rarely sourced.** Ademuz 1 and 2 (90 m), Finca de Hierro (85 m), Torre Patraix and Torre Orriols (80 m) and Living València (72 m) follow it, without a published source. Wikipedia's list gives 90 m for the Ademuz towers too.
- **One survey outline can cover a whole hospital.** The site at 39.484, -0.390 came with the 16 floors of its tower and became a slab of 13,000 square meters, 55 m tall. `spain-floors.mjs` ignores more than 6 floors on an outline over 3,000 square meters.
- **The base of Sky Homes (r17297170) stood 75 m tall,** because the map leaves most of it out of its sections. The city's file adds that base. Blasco Ibáñez Garden (w391550332) had the reverse: only its base was drawn, so `gardenTower` adds the tower.
- **The stairs on w789942327 say 29 floors on a building of 18.** They are drawn as 19.

## What is drawn

- **OpenStreetMap lacks one building in eight,** mostly farm sheds, garden villages and halls at the port. The national survey has them, through Overture. They have no map id. About 840 huts under 60 square meters without a count of floors are left out.
- Nou Mestalla isn't finished, so it stays out. Look again after the summer of 2027.
- Many farmhouses in the fields carry the names of families. They are in `private`, except those with a public use or an entry in Wikidata.

## Trees in Benimaclet

The city lists 3,552 planting sites in neighborhood 141. Only a tree and a site that are each other's closest match within 3 m share a species. The script keeps existing shapes and gives 416 previously generic trees a shape, including 51 palms. It leaves every position and height alone. The inventory gives height ranges, so these would be poor evidence for moving a treetop or changing its height.

## Ground and water

- **The old bed of the Turia is a park about 5 m below the streets.** `hilly` keeps it. The City of Arts and Sciences stands at its end, near sea level.
- The river itself runs in the wide channel south of the city.

## Landmarks

- **Five landmarks were compared with one photo each on December 29, 2026:** the cathedral's Apostles' door, the front of the Llotja on the market square, the river side of the Torres de Serrans, the street front of the Estació del Nord, and L'Hemisfèric. `SOURCES.md` lists the photos. The Torres de Quart, the Micalet, the cathedral's main front and every other side are still estimated.
- **Sizes come from the photos too.** The plan's corners in a photo tell where the photographer stood, and from there each level can be worked out. Expect them to be within 1 or 2 m.
- **The Torres de Serrans stand about 29 m above the street in the photo.** OpenStreetMap's 33 m has no source, and probably counts from the bottom of the dry moat, which isn't drawn. The model is 29 m tall.
- **The station's end towers are much taller than its front.** The map gives 15 m for all of it. The photo shows about 14 m at the eaves and 22 m at the turrets.
- **The Llotja's map heights leave out the battlements,** and its hall is nearly as high as the consulate, about 19 m and not 17 m.
- **The cathedral's choir is lower than the map says.** The photo shows sky through the round gallery where a 21 m choir would stand, so it ends at 17.6 m and the walk around it at 13.2 m.
- **`bar` in `tools.mjs` draws its surfaces facing in,** so bars look black on pale stone. `valencia-kit.mjs` turns them out. Other places' scripts still have this.
- **The City of Arts and Sciences is plain on purpose,** because Spain has no clear exception for 3D models of recent buildings. The domes and the long gable give the size and place only. L'Hemisfèric also has the dark top and pale sides of its photo, which was taken at dusk, so its daylight colors are a guess. The Umbracle isn't drawn as a landmark.
- We found no official page with a height for Torres de Serrans or Torres de Quart. The Torres de Quart use the map's 34 m, and neither has a height fact. The city's pages and Visit Valencia say nothing about it.
- The map gives the Àgora 86 m. Its architect says 70 m, which is used.
- The tower of Santa Caterina came out brick red, because its sections have no color. The city's file gives them the usual stone.
- The Mercat Central is only its outline under a flat roof, and the churches without sections are plain blocks. Both are good next steps.
