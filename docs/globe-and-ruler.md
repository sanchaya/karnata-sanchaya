# Globe of connections and the year ruler

## The ruler (`src/TimeRuler.jsx`, `src/time-eras.js`, `src/time-ruler.css`)

A red needle stays in the middle and the scale slides under it, so the year being read is always in the same place. Drag the ruler, tap a year, or use the arrow keys (Shift for 10 years, Page Up and Page Down for 50, Home and End for the ends). Era names sit above the rule, fine blue strokes are dated events and the nearest two are named. It is used on the main atlas map (replacing the plain year slider; the old slider still appears in the disabled two-year comparison) and on the Globe page. The years either side of the needle grow with the width, so a phone shows fewer. The era cut years (550, 1200, 1800) are reading conveniences, not historical boundaries; the Kannada era names are a draft and need native proofreading.

The design follows the timeline of Palimpsest (github.com/bebhuvan/Palimpsest, MIT licence). This is a new React version; none of its Svelte code or its CC BY-SA content is copied. The MIT notice is in `LICENSING.md` (section 3.12) and in the component's header.

## The Globe page (`#globe`, `src/GlobePage.jsx`, `src/globe.css`)

A 3D globe drawn by MapLibre GL, the engine Palimpsest uses (`maplibre-gl`, BSD-3-Clause). It is built from the atlas's own GeoJSON: Natural Earth land through the `world-atlas` package (`land-50m`, public domain, modern coastlines, no borders), a graticule, and the relations of the chosen year. No tile server and no network call are needed, so it works in the static edition and the apps. MapLibre's web worker is imported as a file (`maplibre-gl/dist/maplibre-gl-worker.mjs?url`) and served from this site, so `script-src 'self'` stays as it is and no `blob:` permission was added. Drag to turn, scroll or the buttons to zoom, "Turn to Karnataka" to reset; if WebGL is missing the list beside the globe still works and says so.

What it shows are the atlas's dated global-relations records (trade, diplomacy, travel and learning, war, political ties, territory), taken from `relationRecords` exported by `src/GlobalRelationsExplorer.jsx`. A record appears when the year read is within 40 years of its dates. Routes are drawn as great-circle arcs, territories as translucent polygons with a name label, the three seas as italic labels (HTML markers, which the globe hides on its far side; no font server is needed). The list on the right is ordered by nearness and pressing an item, a line or a point turns the globe to it. Category chips hide or show a kind. Records are unreviewed (`needs-review`) and the page says so.

Limits: no shaded relief or terrain (Palimpsest adds it from its own tile files; a free elevation tile source would need the security policy to allow it); realm names are the atlas's own few territory records, not a world realm set; the Globe code chunk is large (MapLibre plus the 50 m land outline) and loads only when the page is opened.

## Palimpsest links and the collaborator entry

Under the globe, "More on a world-history globe" links to 12 Palimpsest realm pages and 9 story or trail pages on Karnataka and India (`src/data/palimpsest-links.js`, each URL opened on 2026-11-30, English pages). Palimpsest is also in the collaborations list (`collaboration-palimpsest-world-atlas`, shown under Resources and collaborations). It is worded as an acknowledged resource, like BharatRajya, not as a partnership: nobody has asked the author, and the entry says so.

No Palimpsest text or data is copied. Its writing and compiled data are CC BY-SA 4.0; this atlas's data is CC BY-NC-SA, and BY-SA does not allow adding a non-commercial condition, so merging would breach one licence or the other (`LICENSING.md` 3.18). To use more, get the author's written permission, or take the underlying open datasets from their publishers (Cliopatria borders, Reba, Reitsma and Seto cities: CC BY 4.0). Dates differ between the two atlases (for example Hoysala 1111 to 1351 there); neither is corrected to match the other.
