## Alboraia landmark shapes

Consulted December 30, 2026. The two shapes use [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL, for the [church perimeter](https://www.openstreetmap.org/way/1201528740) and [chapel perimeter](https://www.openstreetmap.org/way/217909005).

Roof heights above local ground and the positions of the bell tower, crossing, nave and lower rear roof come from [IGN, LiDAR-PNOA third coverage](https://centrodedescargas.cnig.es/CentroDescargas/catalogo.do?Serie=LIDA3). Obra derivada de LiDAR-PNOA-cob3 2022-2025 CC BY 4.0 scne.es. The 2023 survey tiles are 727-4376, 729-4376 and 730-4376, zone 30, NPC02. The modeled tops are estimates. Thin structures such as weathervanes can go undetected.

The town’s descriptions of the [parish church](https://www.turismoalboraya.es/es/descubre/activa/lugares/parroquia-de-la-asuncion-de-nuestra-senora) and [Ermita dels Peixets](https://www.turismoalboraya.es/en/discover/active/places/ermita-dels-peixets) identify the chapels and transept, and the gable, buttresses and pinnacles.

We checked the facades and estimated colors against two Wikimedia Commons photographs. Neither image was traced or included as a texture.

- [Alboraia. Església.JPG](https://commons.wikimedia.org/wiki/File:Alboraia._Esgl%C3%A9sia.JPG), © Enrique Íñiguez Rodríguez (Qoan), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- [Ermita Els Peixets.jpg](https://commons.wikimedia.org/wiki/File:Ermita_Els_Peixets.jpg), Echiner, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).

## Surveyed roofs and floor counts

On December 30, 2026 we matched plain, single outlines to [Geofabrik's OpenStreetMap extract](https://download.geofabrik.de/europe/spain/valencia.html). We kept explicit heights, levels, separate sections, historic buildings and named height facts. Footprints over 3,000 square metres were excluded.

- [PNOA 2023](https://centrodedescargas.cnig.es/CentroDescargas/catalogo.do?Serie=LIDA3) supplied 928 heights. File names use the northwest corner in kilometres in EPSG:25830. We used the 24 files matching `PNOA_2023_VAL_X-Y_H30_NPC02.laz` with X from 725 to 730 and Y from 4374 to 4377. Subtract the median nearby ground elevation within 12 m of the walls from the median roof elevation at least 1 m inside. Require 12 roof cells covering at least 70% of the interior and 15 ground cells. The middle 80% of the readings must span at most 3 m on the roof and 1.5 m on the ground.
- [IGN's normalized building grid](https://wcs-mds.idee.es/mds?SERVICE=WCS&VERSION=1.0.0&REQUEST=GetCoverage&COVERAGE=mdsn_e025&CRS=EPSG:25830&BBOX=725000,4373000,732000,4380000&WIDTH=2800&HEIGHT=2800&FORMAT=application/asc) supplied 592 heights. Obra derivada de PNOA-LiDAR MDSn Edificaciones 2009 CC BY 4.0 scne.es. Require eight valid cells, at least 85% coverage and a spread of at most 3 m between the 10th and 90th percentiles. Older records can miss subsequent changes.
- Use only surveys after a mapped construction year. Omit disagreements between flights over 4 m. Changes over 12 m from laser data need both flights within 2 m. Round the retained roof heights to half metres.
- [DG Catastro, INSPIRE Buildings](https://ovc.catastro.meh.es/INSPIRE/wfsBU.aspx?service=WFS&request=GetCapabilities), CC BY 4.0. Where one above-ground floor count covers at least 80% of the footprint, compare the laser height with 3.4 m per floor plus 0.6 m. Of 214 sample matches, four differences over 4 m without agreement between flights were held back. Another 13 buildings use Catastro floors corroborated by the older grid. These are floor estimates.

## Tour

[Port Saplaya](https://www.openstreetmap.org/relation/2169641) uses a narrow clickable strip on the water. The [Palauet Nolla point](https://www.openstreetmap.org/node/2541159063) falls within [this mapped building](https://www.openstreetmap.org/way/888214816). [Horchatería Daniel](https://www.openstreetmap.org/way/413186456) uses its existing outline.

The original OpenStreetMap build supplied three recorded heights. The two PNOA sources contribute the other 1,520. The available 2023 tiles cover only the southern part of the map. The northern area, including Meliana, relies on the older grid where applicable. These are survey dates, not a guarantee of current roof height.

For the 13 additional floor estimates, require the older grid to have at least five positive cells covering at least 60% of the outline and a median between 2.7 times the floor count and 3.6 times the count plus 1 m. Round the floor estimate to the nearest half metre. A high or multi-level roof can differ from this proxy.

The [reviewed heights](../../../site/scripts/art/alboraia-heights.json) list OpenStreetMap IDs by source. The two PNOA groups give metres above ground. The Catastro group gives the 13 above-ground floor counts. The extract checksum identifies the input used in [the rebuild](LESSONS.md). The outline checksum covers the original building and part rows sorted by the selected IDs, serialized as a compact JSON array. Both use SHA-256.
