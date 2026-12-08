# Licensing and data sources

> ## Non-commercial use only
>
> The Karnataka Historical Atlas (ಕರ್ನಾಟಕ ಇತಿಹಾಸ ಭೂಪಟ) is a non-profit educational and research project of
> Sanchaya, now part of Sanchi Foundation. **Everything this project has created is offered for non-commercial use only**:
> study, teaching, research, journalism and personal use, with attribution. **You may not sell it, use it in a paid
> product or service, or use it to make money without written permission.** To ask for permission, write to
> info@sanchifoundation.org.
>
> This restriction covers only what the project itself made, and the compilation as published here. It does not take away
> rights you already have in the **third-party sources** listed below. Public-domain, CC0, CC BY and ODbL material keeps its own
> terms, and some of it may be used commercially on its own; each item has its own licence and you must follow it.
>
> This document describes the project's intent and the licences of the sources it uses. It is not legal advice, and the
> terms below should be confirmed by the owner's legal counsel before relying on them in a dispute. Items we could not
> confirm are listed under [Open items](#9-open-items-for-the-owner).

The same information is on the portal under **Project & contribute > Licences & sources** (`src/data/licences.js`, shown by
`src/Licences.jsx`), where each kind of data can be filtered by area and by whether commercial use is allowed. Keep the two in step;
`test/licensing.test.js` checks it.

## 1. What you may and may not do

| You may | You may not |
|---|---|
| Read, search and share the portal and its pages | Sell the data, text, images or software, or include them in a paid or ad-funded product |
| Use the data for teaching, research, journalism and personal projects, with attribution | Remove the attribution, the record-level sources or the review status ("needs review") |
| Quote short passages and cite a record, with a link back | Present unreviewed or inferred records (marked *needs-review*) as verified fact |
| Build non-commercial tools on the open data packets in `public/data/open/`, under the same terms | Copy third-party material out of this project and claim it is covered by the project's licence |
| Suggest corrections and sources (see **Data wanted** on the portal) | Scrape the live service at scale or use it to train AI models (the site's `robots.txt` and `noai` tags ask crawlers not to) |

## 2. The project's own terms

| What | Licence | Text |
|---|---|---|
| **Software** (everything under `src/`, `server/`, `scripts/`, `test/` and the build files, except the third-party items in §3.12) | **PolyForm Noncommercial License 1.0.0** | [`LICENSES/PolyForm-Noncommercial-1.0.0.md`](LICENSES/PolyForm-Noncommercial-1.0.0.md) |
| **Original data, text, translations, Kannada glosses, clues and game content, share images, social-post drafts and documentation** (the records the project compiled and wrote, in `src/data/`, `public/data/open/`, `docs/`) | **CC BY-NC-SA 4.0** (Attribution, NonCommercial, ShareAlike) | [`LICENSES/CC-BY-NC-SA-4.0.txt`](LICENSES/CC-BY-NC-SA-4.0.txt) |
| **Names, logos and artwork** (the Sanchaya and Sanchi Foundation logos, the Berunda mascot drawing in `src/BerundaArt.jsx`, the donation QR code) | **All rights reserved.** Not licensed for reuse; for use on this portal only. (The Berunda drawing's *code* is software under PolyForm Noncommercial; the mascot as a character and name is not licensed for other uses.) | , |

- Facts (names, dates, places, relationships) are not copyrightable. The licence applies to the project's wording, selection,
  structure, translations and review notes. Where a record only restates a cited fact, follow the cited source's terms.
- **Attribution to give:** `Source: Karnataka Historical Atlas · https://karnata.sanchaya.net` and keep the record-level
  source citations. Public exports carry a canonical origin and token (`kha:karnata.sanchaya.net`, see
  `src/data/public-attribution.js`). These are attribution markers, not copy protection.
- **ShareAlike** means a derived dataset or text must carry the same CC BY-NC-SA 4.0 terms (and so stays non-commercial). It
  cannot be combined with content that requires a *different* ShareAlike licence, such as CC BY-SA (see §3).

## 3. Third-party data, by area

"Used as" says how the project uses it: **data** (copied or derived into this repository), **pointer** (a link, identifier
or citation only) or **display** (shown with credit, not stored).

### 3.1 Research records (events, rulers, places, works, people, inscriptions)
Compiled by the project and volunteers from printed editions, catalogues and journal articles, each record carrying
citations with page or item locators. The sources are **cited, not reproduced**. Record texts are the project's own and
fall under §2; each cited work keeps its copyright. Many records are still `needs-review`: they are leads, not verified claims.

**A Historical Atlas of Karnataka** (H. Shashidhar and N. Sreenivasa Murthy, Directorate of Census Operations Karnataka, Census of India
2001 data product, published 2004; `src/data/census-historical-atlas.js`) is **Government of India copyright**. The project
records only dates, names, places and figures, **in its own wording**, each with its map number. No text or map from the book
is reproduced, and the book itself says its maps show approximate extents drawn from published literature, not from surveys.

### 3.2 Epigraphy and digitised books (Epigraphia Carnatica, Epigraphia Indica, Karnataka archaeology reports, Bidar and other archive items)
- Source: items on the **Internet Archive** (archive.org) and similar libraries. Used as: **pointer**, meaning identifiers,
  titles, years and search hits. Full texts are not copied here. The rights in each item are the library's and its
  publishers'; check the item page before reusing text or images.
- Discovery feeds **BharatRajya** (`bharatrajya.com`) and the **whatisindia.com** inscription index are used as **pointers**
  only. They are not citable authorities and their content is not republished.

### 3.3 People and freedom movement
- **Wikidata** (CC0): people born in Karnataka, labels, dates, identifiers. Used as **data**. Wikidata is public domain.
- **Dictionary of Martyrs of India's Freedom Struggle** (Indian Council of Historical Research): a printed compilation.
  Used as **pointer/leads**: names and facts with page locators, not the entries' text. Copyright in the volumes remains with
  the publisher.
- **Karnataka freedom-fighter master list and bibliography:** compiled by the project from cited sources. Original
  compilation under §2; individual facts keep their sources.
- **Wikimedia Commons portraits and images:** **display**, per file (see §3.5).

### 3.4 Heritage, monuments and institutions
- **Wikidata** entities (CC0) and the **Wikipedia lists of temples and heritage sites**: used as **data** for names, coordinates
  and identifiers (facts). Wikipedia's *prose* is CC BY-SA 4.0 and is **not copied** here. If you reuse an extract from a
  Wikipedia page, attribute Wikipedia and share alike.
- **ASI, UNESCO, state tourism and museum pages:** **pointers** (links and notification references). Their images and texts
  keep their own rights.
- **Bengaluru heritage KML catalogue** (`src/data/bengaluru-kml.js`): a review-only candidate list. **Provenance of the original
  KML is not recorded in the repository** (see Open items).
- **Nakshe site records:** private research records. **Not published**, not in the public build or the open data packets.

### 3.5 Photographs and images (Wikimedia Commons)
Photos are **display** only: the page hot-links Wikimedia Commons thumbnails and prints the author, the licence and a link
to the file page. Only files under **CC0, public domain, CC BY and CC BY-SA** are accepted (`src/species-images.js`);
NonCommercial, NoDerivatives, GFDL-only, fair-use and unknown terms are refused. Each file's licence is recorded in
`src/data/species/species-images.json` and `src/data/heritage-evidence-updates.js`. Commercial reuse of such a photo is governed by
its own licence, not by this project's non-commercial terms. If you copy a photo, follow its licence and give its credit.

### 3.6 Periodicals
**Patrika Sanchaya index** (`src/data/patrika-sanchaya.generated.js`): an index of Sanchaya's own periodical. Original
compilation under §2; the periodical's articles are not reproduced.

### 3.7 Boundaries and base maps
| Data | Source and terms | Used as |
|---|---|---|
| Karnataka district outlines (`public/karnataka-districts.geojson`) | BharatMaps / National Informatics Centre, Government of India, under the **National Data Sharing and Accessibility Policy (NDSAP)**. A simplified display boundary, **not for legal use** | data |
| World country outlines for the species globes (`src/data/species/world-countries.json`) | **Natural Earth** (public domain), the India point-of-view version, simplified. India is drawn as on the official map of India | data |
| India's official boundary overlay (`public/india-official-boundary.geojson`) | Derived from Natural Earth (public domain) | data |
| River courses (`public/karnataka-rivers.geojson`) | **© OpenStreetMap contributors, Open Database Licence (ODbL)**. This file is a derived database and **stays under the ODbL** (attribution and share-alike); it is not relicensed non-commercially | data |
| State outlines for the dynasty and language maps (`public/south-asia-states.geojson`) | **Origin not recorded** (see Open items). Draws Jammu and Kashmir and Ladakh by the de facto line | data |
| Map tiles | **OpenStreetMap** (data ODbL, tiles under the [OSM tile usage policy](https://operations.osmfoundation.org/policies/tiles/)) and **OpenTopoMap** (CC BY-SA, style) | display |

### 3.8 Geography and nature records
- **Protected areas, tiger reserves, Ramsar sites, biosphere reserve:** facts from the Wildlife Institute of India, the National
  Tiger Conservation Authority, MoEFCC and the Ramsar Sites Information Service. Used as **data** (names, designations, areas,
  approximate positions) with **source links**. **No statutory boundaries are included**; the page links to the Karnataka Forest
  Department / Bhuvan viewer.
- **Dams, lakes, river landmarks, peaks, hill stations, rock and mine sites, caves, estuaries, coastal sites, region facts:**
  compiled by the project from general knowledge, with Wikipedia, Karnataka Tourism, India-WRIS and the Geological Survey of
  India as **pointers**. Coordinates and heights are **approximate and `needs-review`**. They are not surveyed values.

### 3.9 Species, names and migration
- **GBIF** occurrence search, Karnataka, human observations; the bird list and month profiles come from the **eBird Observation
  Dataset on GBIF (CC BY 4.0, Cornell Lab of Ornithology)**. Used as **data** (species lists, counts, month profiles,
  countries and Indian states of sightings). Other GBIF datasets carry their own licences; cite GBIF and the dataset. The
  eBird *API* has separate terms; this project uses the GBIF copy.
- **Wikidata** taxon labels (CC0): used as **data**.
- **Photos:** see §3.5.
- **Kannada names:** from GBIF vernacular names and Wikidata, plus two published lists used as **names only** with source
  links: *Vismaya Jagattu* (blog, 2013), *Early Bird* (Kutuhali column, 2025) and *Hakkipukka* (hakkipukka.com, about 250 Kannada–English bird name pairs). The pages' prose and photos are not reproduced. **Open item:** Hakkipukka states no licence and its photos are credited to individual photographers (not used); the owners were asked for permission in November 2026 and the names are **on hold, not public** (`hold: true`) until they agree to publication and a link to their portal. Record their answer here, and remove `hakkipukka` from `kn-name-sources.json` if they decline. Every
  Kannada name is **awaiting review** and may be wrong.
- **Checklist of the Birds of Karnataka with Standardised Kannada Names, 2025** (`src/data/imports/karnataka-bird-checklist-2025.csv`):
  contributed to this project by **Team Karnataka Bird Monitoring Network**, compiled by **Dr. Narasimhan S. V. and Shivaprakash A.**,
  based on eBird region IN-KA (accessed 5 January 2025) and *Checklist of birds of Karnataka* by Praveen J., S. Subramanya and Vijay
  Mohan Raj (indianbirds.in, 18 June 2024). Used as **data**: the 557 species' standardised Kannada names, taxonomic groups, families
  and IUCN categories, shown with the credit above on the species page and in each species' details. **Open item:** the contributors
  have not yet stated the terms on which the project may redistribute the list (a Creative Commons licence such as CC BY 4.0 would
  settle it); until they do, the data is held as **contributed, terms to be confirmed**, credited by name, and not offered for
  commercial reuse. The IUCN categories are the contributors' copy of the Red List status, not a fresh Red List reading.
- **Migration origins** are where birds are *seen* in the other season, not tracked routes.
- **IUCN, Xeno-canto, eBird, GBIF, Wikidata pages:** **links only**. Their data and recordings keep their own terms.

### 3.10 Reader contributions
Corrections, sources and Kannada names submitted through the portal are reviewed before use. See §9 for the contributor terms.

### 3.11 Fonts
Era typefaces from **Fonts Sanchaya** (`src/fonts/`): Kadamba Kakusthavarman, Gangga Marasimha, Chalukya Vijayaditya,
Hoysala Regular, and print-culture faces Karnata F Kittel (Prashant Pandit, Sachin Shetty, Satish A.G.), Karnata German
Mission Press and Karnata Wesleyan Mission Press (Arun C Kallappanavar). **Their licences are not recorded in the
repository** (see Open items). Do not reuse them outside this project until confirmed. Body text uses Inter and Noto Sans
Kannada (SIL Open Font License) where installed on the reader's device; they are not bundled.

### 3.12 Software dependencies
Production dependencies and their licences (from `package.json`; transitive dependencies are in `package-lock.json`):

| Package | Licence | Note |
|---|---|---|
| react, react-dom 19 | MIT | |
| leaflet 1.9 | BSD-2-Clause | |
| **react-leaflet 5** | **Hippocratic License 2.1** | an "ethical source" licence with human-rights conditions; read it before redistributing |
| express 5, multer 2, vite 8, @vitejs/plugin-react | MIT | |
| jquery 3.7 | MIT | |
| @capacitor/core, @capacitor/android, @capacitor/ios 8 | MIT | wraps the static edition as the Android and iOS apps (see `docs/mobile-app.md`); the Android and iOS runtimes are MIT |
| **jquery.ime 0.2** (Wikimedia) | **GPL-2.0-or-later OR MIT** | used under the MIT option; the project's Kannada transliteration rule for it is MIT |
| mariadb (Node connector) | LGPL-2.1-or-later | server only, used as an unmodified library |
| d3-geo, topojson-client, world-atlas | ISC | the Globe page; world-atlas packages Natural Earth land outlines, which are public domain (§3.7) |
| maplibre-gl 6 | BSD-3-Clause | draws the Globe page, as Palimpsest does; its worker file is served from this site, so the script policy needs no change |

PolyForm Noncommercial applies to the project's own code, not to these packages, which keep their licences.

The year ruler (`src/TimeRuler.jsx`) follows the design of the timeline of Palimpsest (github.com/bebhuvan/Palimpsest, code under the MIT licence, Copyright (c) 2026 Bhuvanesh). It is a new React version written for this project, not a copy of its Svelte file; the MIT notice is kept here and in the file's header. Palimpsest's content (dossiers, trails, compiled data) is CC BY-SA 4.0 and none of it is used.

### 3.13 Visitor statistics
Anonymous counts (a hashed random browser id, no IP address or account link) are for the administrators and are not published.
See `docs/visitor-stats.md`.

### 3.14 Climate (NASA POWER)

District rainfall and temperature on the Rain and climate page (`public/data/climate/karnataka-districts.json`, made by `scripts/import-nasa-power.mjs`) come from NASA's POWER Project (Prediction Of Worldwide Energy Resources, https://power.larc.nasa.gov), monthly point data, API version v2.10.1, accessed 28 November 2026. NASA data are openly available; POWER asks that any work using them credit the project ("These data were obtained from the NASA Langley Research Center (LaRC) POWER Project funded through the NASA Earth Science/Applied Science Program"), name the service, version and date accessed, and **kindly asks** to be told about published uses and when data are passed on to others. Owner action: send POWER a short note about this use and about the derived file. The values are modelled, on a grid about 0.5 degrees wide, not rain-gauge records.

### 3.15 Sahitya Akademi awards for Kannada

The list of Kannada award winners (1955 to 2025: main award, translation, Bhasha Samman, Bala Sahitya Puraskar and Yuva Puraskar) on the Sahitya Akademi awards tab comes from a CSV supplied by the owner (`src/data/imports/sahitya-akademi-kannada.csv`, read by `scripts/import-sahitya-akademi.mjs`). Winner names, years and work titles are plain facts about public awards, recorded in our own table. The file's festival columns (whether a winner was matched by name to the speaker lists of five literature festivals) are the file author's own analysis and are shown as such. **Owner action:** record where the list was compiled from, confirm that the festival analysis may be published, and spell out the festival codes (BLF, BPF, KLF) the file uses.

### 3.16 Educational institutions and universities

The Education page uses names, founding years, towns and map points (facts) for Karnataka's universities and institutes from Wikipedia's "List of universities in Karnataka" and the articles it links, with Kannada names and some points from Wikidata (CC0), read by `scripts/import-karnataka-universities.mjs`. The historical entries (Salotgi college, Sringeri, Mahmud Gawan Madrasa, Central College and others) are written in our own words from articles that were opened, each cited on its card; the Salotgi account relies on A. S. Altekar's *Education in Ancient India* as quoted by Wikipedia, and the book itself has not been opened. Wikipedia prose is CC BY-SA 4.0; only facts are used, and anyone copying our notes should credit Wikipedia. A year in the list is not a verified date. Still to add from official lists (UGC, AISHE): colleges and schools.

### 3.17 Rain-gauge grids (GPCC, CRU TS)

The Rain and climate page also shows two gauge-based gridded rainfall records for comparison, read by `scripts/import-rainfall-sources.py` into `public/data/climate/karnataka-rainfall-sources.json` (district averages of the 0.5 degree cells inside each district; about 2 GB of NetCDF is downloaded once and is not kept in the repository).

- **GPCC** Full Data Monthly, Version 2025, 0.5 degree, from 1891: Global Precipitation Climatology Centre at Deutscher Wetterdienst, opendata.dwd.de. DWD asks all users to refer to GPCC and the product DOI; the citation on the page is "Rustemeier, E.; Finger, P.; Schirmeister, Z.; Ziese, M. (2025): GPCC Precipitation Analysis Monthly Version 2025 at 0.50°, DOI 10.5676/DWD_GPCC/MONTHLY_V2025_050". **Owner action:** read DWD's terms of use for the product and confirm that republishing district averages is allowed; the licence stays "check" until then.
- **CRU TS v4.10** precipitation, 0.5 degree, from 1901: Climatic Research Unit, University of East Anglia, published under the Open Database Licence (ODbL 1.0) with the Database Contents Licence: attribution and **share-alike**. Our district series are a derived database, so the file is offered under ODbL 1.0 and says so in its metadata. Credit: "Climatic Research Unit, University of East Anglia"; cite Harris, I., Osborn, T.J., Jones, P., Lister, D. (2020), Scientific Data 7, 109, doi:10.1038/s41597-020-0453-3.

## 4. How to cite

> Karnataka Historical Atlas (Sanchaya, Sanchi Foundation). *<record or page title>*. https://karnata.sanchaya.net/<page>.
> Accessed <date>. Records marked *needs review* are research leads. Cite the underlying sources listed on the record.

For a photograph: *Photo: <author>, <licence>, via Wikimedia Commons* with the link shown under the photo.

## 5. Data and licence changes

Third-party licences can change and individual items can be re-licensed or withdrawn. When you rely on an item, check its
source page. If you are a rights holder and want something corrected, credited or removed, write to
info@sanchifoundation.org with the record or page URL; we will respond and fix or remove it.

## 6. Data we still need

The project cannot complete some of its pages without official or openly licensed datasets: statutory forest boundaries,
rainfall, soil and geology maps, catchments, caves and mangroves, vetted Kannada species names, tracked migration data,
openly licensed inscription texts and photographs, and more. The full wish-list, with the licence each needs, is in
[`docs/data-wanted.md`](docs/data-wanted.md). On the portal, **Project & contribute > Data wanted** lets anyone point us to a
source. Please send only what you have the right to share, and tell us its licence.

## 7. Trademarks and names
"Sanchaya", "Sanchi Foundation", the logos and the Berunda mascot are used with the owners' permission on this portal. No
licence to use them elsewhere is granted.

## 8. Warranty
The data is provided as is, as research material, with no warranty of accuracy, completeness or fitness for any purpose.
Boundaries are for display, not for legal use.

## 9. Open items for the owner

These could not be confirmed from the repository and should be settled with counsel:

1. **Adopt or amend the project terms in §2.** PolyForm Noncommercial 1.0.0 (software) and CC BY-NC-SA 4.0 (original
   content) were chosen to match the "non-commercial" intent; change them here and in `LICENSES/` if you prefer others.
   Note CC BY-NC-SA material **cannot be merged into CC BY-SA** (for example Wikipedia text).
2. **Contributor terms.** The portal's "community terms" do not yet say under what licence contributions are given. Recommended:
   contributors license approved contributions under CC BY-NC-SA 4.0 and confirm they have the right to share what they send.
3. **Fonts Sanchaya typefaces:** confirm the licence and credit for each of the seven fonts in `src/fonts/`.
4. **`public/south-asia-states.geojson`:** record its source and licence, or replace it with an official Survey of India
   state outline (also fixes the Jammu and Kashmir and Ladakh depiction on the dynasty and language maps).
5. **Bengaluru heritage KML:** record where the KML came from and the right to use it.
6. **Government publications** such as the Census 2004 Historical Atlas of Karnataka: the project records only facts in its own
   wording; confirm this is within fair dealing and how the atlas may be cited.
7. **Dictionary of Martyrs of India's Freedom Struggle** and other print compilations: confirm the extent of use is within
   fair dealing and cite page locators only.
8. **Logos:** confirm that the Sanchaya and Sanchi Foundation logos and the donation QR may be published in the public repository.
9. **Public repository:** the repository and the GitHub Pages site are public. A non-commercial licence makes the source
   *available*, not open source in the OSI sense; say so in the README.

### 3.18 Palimpsest (palimpsest.world), linked and credited

Palimpsest, an open world-history globe by Bhuvanesh (code at github.com/bebhuvan/Palimpsest), is listed among the atlas's acknowledged resources. Its software is MIT (the year ruler follows its design, §3.12). Its writing, story dossiers, trails and compiled data are **CC BY-SA 4.0** (share-alike), and the licence file says third-party material inside it keeps its own licence (Wikipedia text CC BY-SA, Cliopatria borders CC BY 4.0, Wikidata CC0, museum images by their own terms).

- **What the atlas does:** the Globe page links to 12 Palimpsest realm pages and 9 story or trail pages about Karnataka and India, with each page's own title. Links are pointers; no text, data or image is copied.
- **Why nothing is copied:** CC BY-SA requires an adaptation to be offered under the same licence, and this atlas's data is under CC BY-NC-SA, which adds a non-commercial condition that BY-SA does not allow. Merging would breach one licence or the other.
- **To reuse more:** ask the author for written permission, or take the underlying open datasets directly from their own publishers (for example Cliopatria borders and Reba, Reitsma and Seto city data, both CC BY 4.0), with their credit lines.
- Being listed as a resource is an acknowledgement, not a claim that the author has agreed to anything.

### 3.19 Karnataka, Kannada and India collections, one by one

Everything the project itself compiles about Karnataka, the Kannada language and India is offered under the same terms as the rest of its original data: **CC BY-NC-SA 4.0** (§2), non-commercial, attribution and share-alike, with the record-level sources and the *needs-review* status kept. The works those records cite keep their own rights; where a collection uses third-party material the table says how. "Facts only" means dates, names, places and figures in our own wording, never the source's text.

| Collection (files in `src/data/`) | What it holds | Source material and how it is used |
|---|---|---|
| **Kannada poets and writers** (`kannada-authors.js`, `sahitya-akademi-kannada*.js`) and the tatvapada poets | 66 writers with works and birthplaces; 133 Sahitya Akademi awards | English and Kannada Wikipedia pages and Wikidata (CC0) for facts only; Sarvamangala Sakri's 2008 Kannada University thesis (archive.org `kuh.246.sar.049139`) for names, dates and places of Raichur's tatvapada poets, cited with chapter locators, no text copied; the awards file is owner-supplied (§3.15). Kannada wording is a draft |
| **Dynasties, kingdoms and relations** (`kingdoms.js`, `dynasty-areas.js`, `dynasty-evidence.js`, `events.js`, `political-relations.js`, `external-capitals.js`, `external-governance.js`, `karnataka-unification.js`) | Dynasty spans, areas drawn as washes, events, global relations shown on the Globe page | Our own research scaffolds from cited scholarship, all *needs-review*; extents are approximate, never survey borders. The Globe page draws them on Natural Earth land (public domain) |
| **Inscriptions and epigraphy** (`dynasty-inscriptions.js`, `foreign-inscriptions.js`, `literature-inscriptions.js`, `epigraphy-volume-registry.js`, `karnataka-archaeology-mining.js`, `itihasa-darshana.js`, `canonical/`) | Index records, findspots, volume registers, review queues | Epigraphia Carnatica and Indica, South Indian Inscriptions, archaeology reports and Itihasa Darshana are **pointers** with page locators (§3.2); full texts are not republished. `canonical/` holds only a pipeline demonstration record, not research data |
| **Heritage, institutions and places** (`heritage-*.js`, `hoysala-temple-inventory.js`, `offbeat-hoysala-temples.js`, `mysuru-heritage-buildings.js`, `bengaluru-*.js`, `cultural-institutions.js`, `bidar-*.js`, `education*.js`) | Sites, temples, buildings, museums, universities, Bidar research | §3.4 and §3.16; museum and government directories are cited as sources for facts; the Hoysala inventory has no coordinates and is held as a lead list; Bengaluru KML provenance is not recorded (§3.4) |
| **Culture and daily life** (`old-games.js`, `folk-game-catalogues.generated.js`, `food-culture.js`, `printing-history.js`, `press-coverage.js`, `trails.js`) | Games, food, printing presses, press coverage, guided trails | Each entry names what was read (`read`, `lead`, `oral`); notes are our own wording of cited pages and Internet Archive items; press coverage is links only; oral entries await testimony |
| **India research layer** (`india-research*.js`, `language-regions.js`, `census-historical-atlas.js`, `translation-glossary.js`) | India-wide leads, draft language and script regions, census atlas facts, an English to Kannada term list | Web and scholarly leads, unverified; census atlas is Government of India copyright, facts only (§3.1); the glossary is our own |
| **Land and climate** (`public/data/climate/`, `public/karnataka-*.geojson`) | Rain and temperature by district, district and river outlines | §3.7, §3.14 and §3.17 |

Nothing in this table lifts a source's own conditions. Commercial use of any collection needs the owner's separate written permission (§2); the cited works are not ours to license.

### 3.20 Map overlays: Cliopatria polity areas and European trading posts

- **Cliopatria (Seshat Global History Databank), CC BY 4.0.** The wider-polities layer uses the South Asia rows of Cliopatria v0.2.2 (github.com/Seshat-Global-History-Databank/cliopatria; polities lying mostly in 60 to 98 E, 5 to 37 N; years -300 to 1973), simplified to about 4 km for the web and stored in `public/data/cliopatria-south-asia.json`. CC BY 4.0 allows adaptation with credit; the atlas shows the credit line, the version and the licence beside the layer and states that the areas are one project's generalised reading, not surveyed borders. CC BY 4.0 is compatible with this atlas's CC BY-NC-SA terms for the atlas's own data, because the adapted layer keeps its own CC BY 4.0 licence and credit. The layer was derived by a script run once offline; to refresh, download the newer release, filter and simplify the same way, and update the version here.
- **European trading posts (`src/data/trading-posts.js`).** The sites, dates and reference numbers are facts about places and years that the cited works establish: Schwartzberg's *Historical Atlas of South Asia* (1978), the TANAP inventory of the VOC archives, Foster's *English Factories in India* (1914), Danvers's *Report on the Portuguese Records* (1892), B. S. Shastry (1987), S. Pendse (2018), the Durham thesis on the English factories of south-west India, the British Library India Office Records, the National Museum of Denmark and others, all listed with links on the register page. Facts are not copyrightable; no text, plate or drawing of any of these works is copied, and the atlas's own coordinates are approximate. Start years that no listed source gives are marked `fromApprox` and shown as approximate. Links are pointers and keep their own terms; some are to paywalled or restricted works.
- **The reference sheet.** A 1650 historical-atlas sheet that cites these works was the guide to which works to consult; it is not copied and is not credited as a source of data here.
- **Ports and trade routes (`src/data/trade-routes.js`).** Schematic lines and rounded year spans drawn from general scholarly works (Chaudhuri 1985, Subrahmanyam 1993, Das Gupta 1979, Pearson 1976, Dale 1994, Schwartzberg 1978, Shastry 1987), listed on the year sheet and in every popup. They are the project's own compilation (CC BY-NC-SA 4.0); no text, table or map of those works is copied. Every item is marked `schematic` and awaits a reviewer who can tie it to a page.
- **Historical maps (`src/data/historical-maps.js`, page `#historical-maps`, layer “Historic map overlay (1914)”).** (a) The 33 plates of Charles Joppen, S.J., *Historical Atlas of India* (Longmans, Green, London, 1914), from the Internet Archive scan (`historicalatlaso00jopprich`), which the Archive marks `NOT_IN_COPYRIGHT` (US). Double-page plates were stitched, turned upright and resized; nothing else was altered. **Open point:** whether the work is also out of copyright in India (and in any other country that matters to users) has not been checked; confirm before promoting it widely. (b) Four maps from Wikimedia Commons, Category:1650s maps of India, only those Commons marks public domain: Nicolas Sanson (two maps, 1651, published 1695), Sanson (1658, BnF Gallica btv1b52510038g) and the Hondius/Mercator-derived “Indes orientales” (1659, BnF btv1b52511195b), each with its Commons page and credit shown. The category's fifth file (Sanson, 1654, Sorbonne library scan) is offered under CC BY-SA 4.0, which cannot be merged into this atlas's licence, so it is linked, not copied. (c) The overlay is a translucent, approximately aligned view of the 1914 plates (about a degree of drift at the edges) and says so.
- **Terrain background.** The optional “Terrain background” loads OpenTopoMap tiles (map data OpenStreetMap contributors and SRTM; style CC BY-SA) from their servers at the viewer's request, with the required credit in the map corner; nothing is stored or redistributed by the atlas. It is not Natural Earth; a self-hosted Natural Earth relief would need its own tile build.

