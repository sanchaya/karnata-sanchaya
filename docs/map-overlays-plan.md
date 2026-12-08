# Richer year maps: what the "India 1650" sheet does and how the atlas can match it

Status: **overlays 1 and 2 built (2026-12-08); the rest planned.** Decisions taken by the owner: build all possible overlays; do not credit the sheet's author; take the *cited works* as the sources; keep Karnataka as the focus with wider layers as context; use India-research material as it becomes useful.

**Built**
- **European trading posts** (layer “European trading posts” and the register page `#trading-posts`, Experience/Explore menu): 39 coastal sites with powers, dated status, approximate coordinates, the four Keladi forts marked, 24 numbered references with links, chronology checks and a method note. Data in `src/data/trading-posts.js`. Start years that no listed source gives are rounded and flagged `fromApprox`.
- **Wider polities** (layer “Wider polities (generalised)”): Cliopatria v0.2.2 South Asia rows, 1,351 polity-year rows, years -300 to 1973, simplified to about 4 km, stored in `public/data/cliopatria-south-asia.json` (2 MB, about 0.2 MB compressed, loaded only when the layer is on). Drawn dashed and pale under the atlas's own evidence layers, with the credit, version and “not surveyed borders” in the legend and hover text. Credit and licence in `LICENSING.md` 3.20.
- Both layers are off by default; switch them on in the map layers list or the map-only layers menu.

**Refreshing Cliopatria:** download the newer `cliopatria.geojson.zip` from the repository, keep rows of type POLITY whose points lie mostly in 60 to 98 E and 5 to 37 N, simplify with a 0.04 degree Douglas-Peucker tolerance, round to 2 decimals, write the same JSON shape, and update the version in `LICENSING.md` and the file.

**Also built (later the same day)**
- **Ports and trade routes** (layer “Ports and trade routes”): 11 ports and 8 routes (4 sea, 4 overland) in `src/data/trade-routes.js`, year-aware, every item marked `schematic` with the general works it rests on; popups say the lines join places and are not tracks.
- **Regional insets** (`RegionalInset`): a zoomed second map with Kanara coast and Keladi forts, Malabar, Coromandel and Gujarat tabs, shown on the register page and the year sheet, with the same year-aware layers.
- **Year sheet** (`#year-sheet`, Explore menu, `?year=`): one printable page per year with the map (every layer), an inset, who held what (Cliopatria and atlas dynasties), posts, routes, chronology checks and the sources used. The Print button saves it as a PDF; print styles hide the site chrome.

**Not built yet:** Natural Earth relief as a basemap, per-route page citations (every route awaits a reviewer), more ports (the Karnataka coast ones are few), and the weekly collectors for ports and forts.

Original plan, written 2026-12-08 after reading a four-page "Historical Atlas: India, 1650" sheet supplied by the project owner.

## How the 1650 sheet is made

It is an authored cartographic poster (four pages), not a data product. The method is stated on its own last page:

| Layer | Source | Treatment |
|---|---|---|
| Broad polity areas (Mughal, Bijapur, Golconda, Gond, Ahom, Nepal…) | **Cliopatria** (Seshat Global History Databank), CC BY 4.0 | Taken as a base, then edited by hand for specific dated events (1636 Deccan treaty, 1649 Kandahar, 1639 Assam frontier). |
| Southern "cores" and contested zones (Keladi, Mysore, Madurai, Tanjore, Kodagu, Cochin…) | Original schematic reconstructions from cited references | Drawn as polygons, labelled "approximate boundary" with a dashed edge. |
| Coastline, rivers, relief | Natural Earth (public domain) | Basemap. |
| European trading posts (Portuguese, Dutch, English, Danish) | Registers and archives (Schwartzberg 1978, Foster 1914, the VOC archive inventory, Danvers 1892, etc.) | **39 sites** as point symbols by company, with leader-line labels, a dated register table and a "chronology checks" box. |
| Insets and callouts | Regional handbooks (Karnataka, Census, Shastry) | A zoomed inset (the four Keladi coastal forts) plus a short dated timeline (1645 to 1660). |
| Credit and limits | Printed on the sheet | 24 numbered references with links, "Method and limitations", and "polity colours denote generalised influence, not surveyed boundaries". |

What makes it trustworthy and rich is not the drawing but the **apparatus**: every point has a date range and a numbered reference, the approximate parts are marked as approximate, and a chronology check lists what is deliberately *not* yet true in 1650.

## What the atlas has and lacks

Has: Karnataka-focused dynasty washes with evidence points and honest "no borders" design (`docs/dynasty-maps.md`), 41 dynasty phases, 73 external polities, year ruler, Census 2004 reference, source and licence records.

Lacks, compared with the sheet:
1. **A pan-Indian polity base** for any year (only Karnataka dynasties are drawn; the wider reach is a coarse states file).
2. **A typed overlay of European and other trading posts** with company symbols, dates and references.
3. **Per-site register with dated status and reference numbers** shown with the map.
4. **Insets** (zoomed regional views) and **short dated timelines** beside the map.
5. **A "chronology checks" statement** per year, and a printable one-page sheet per year.

## Proposed overlays (each is a toggle, with sources shown)

1. **Polity areas, South Asia (Cliopatria).** Import only the South Asia rows (about a few thousand of the dataset's roughly 14,000 records), simplified for the web, as a *wide-context* layer under our evidence-wash layer. Labelled "generalised area, not a surveyed boundary", with the Cliopatria version, the entity's Wikipedia and Wikidata links, and the CC BY 4.0 credit. Our own evidence washes stay on top so Karnataka stays the focus. Cliopatria is already named in `LICENSING.md` as an acceptable dataset to take directly. Latest release checked: v0.2.2 (2026-11-25); the data file is a 47 MB zip worldwide, so import offline with a script, never in the browser.
2. **European trading posts, 1500 to 1850.** A new table (`id`, name, alt names, coordinates with a precision flag, power, kind: fort / factory / settlement / private community, `from`, `to`, status note, references). Start with the 39 sites of the sheet, which are cited, then extend. Symbols by power, one marker per site, several companies as a cluster. The year ruler decides what shows.
3. **Ports and trade routes** (coastal ports, caravan and sea routes) from published atlases, as lines with dated ranges.
4. **Forts and capitals by dynasty**, using the existing evidence points, with a register view (table) next to the map.
5. **Regional inset** for any chosen area (the Kanara coast first), a second small map at higher zoom.
6. **Per-year sheet**: map, register and references on one printable page, generated from the same data (the sheet shows this layout works).
7. **Coastline and relief** from Natural Earth, public domain, to replace the plain basemap where we want a historical look.

## Sources to cite and use (with licences to check before import)

- Cliopatria polity polygons: github.com/Seshat-Global-History-Databank/cliopatria (CC BY 4.0).
- Natural Earth coastline, rivers, relief: naturalearthdata.com (public domain).
- J. E. Schwartzberg (ed.), *A Historical Atlas of South Asia* (1978): the plates are digitised by the University of Chicago (dsal.uchicago.edu). Use as a **citation and a guide for what existed**; do not trace or copy its plates without checking the Digital South Asia Library's terms.
- W. Foster (ed.), *The English Factories in India* (1914); F. C. Danvers, *Report on the Portuguese Records* (1892): public-domain scans on the Internet Archive, good for factory dates.
- TANAP / VOC archives inventory (Chennai): for Dutch factories.
- National Museum of Denmark, for Tranquebar.
- Karnataka sources already in the atlas: Census 2004 Historical Atlas of Karnataka (Shashidhar and Murty), B. S. Shastry on the coastal ports, the Karnataka Handbook (2015), Imperial and district gazetteers (public domain).
- Wikidata for coordinates and alternative names of ports and forts (CC0).

Open question for the owner: the sheet's own text and drawings are the owner's authored work. Whether it may be published as a data source in the atlas (and under which licence) is theirs to say; this plan only reuses the *method* and the *cited sources*, not the poster.

## How to build it so it stays honest (rules)

- Every polygon and point carries `from`, `to`, a source, a precision flag (surveyed / approximate / schematic) and a review status, exactly like existing records.
- Schematic areas are drawn dashed and labelled as such; never as borders.
- The Cliopatria layer is always labelled as a third-party generalised base with its version and credit, and can be switched off.
- Contested or uncertain dates are shown as ranges, with the disagreeing sources named (the sheet does this for the Kanara forts: 1652 to 1654, with some sources saying 1661).
- A "chronology checks" line per year lists the common anachronisms the year avoids.
- Kannada labels are drafts until a native reader signs off; Latin and Kannada names both shown, as on the sheet.

## Phases

1. **Trading-posts overlay and register** (smallest, highest value, the sheet already cites it): data table, toggle on the atlas page, register table with references, sources panel.
2. **Cliopatria South Asia base**: offline import script with simplification, licence note, toggle, credit.
3. **Regional inset and the per-year printable sheet.**
4. **Routes, ports and Natural Earth relief.**
5. **Collection by the weekly GitHub collectors** (`docs/data-collection-practice.md`): scouts for Wikidata ports and forts, the Internet Archive factory records, with the sources attached, so the register can grow by pull request.

## Decisions needed

1. Which overlay first (recommended: European trading posts, then Cliopatria)?
2. May the supplied 1650 sheet's register (its 39 sites and references) be used as the starting data, credited to you?
3. Keep Karnataka as the focus, with the wider South Asia layer only as context?
