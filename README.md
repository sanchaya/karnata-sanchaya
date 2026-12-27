# Karnataka Historical Atlas

A Kannada-first, bilingual digital atlas for exploring Karnataka through maps,
timelines, polities, people, inscriptions, literature, heritage, districts and
global relations.

The public Explore workspace also includes [ಆಟ–ಪಾಠ](docs/aata-paata.md):
Kannada-first seven games (word, historical-year, crossword, map-pin, dynasty, script and species photo) and a printable worksheet generated directly
from atlas records without maintaining a separate puzzle dataset.

The project has two publication surfaces:

- **GitHub Pages:** a read-only static release with no server dependency.
- **Live portal:** the same public application plus MariaDB-backed accounts,
  contributions, review, administration and immutable dataset revisions.

Research leads remain visibly `needs-review`. OCR matches, approximate map
points and reconstructed boundaries are not presented as verified evidence.
The main timeline includes a dedicated Karnataka-unification view. Dragging the time ruler updates historical layers without resetting a manually positioned map; selecting a timeline story or map scope still focuses the corresponding geography. The
geography page maps source-backed parks, sanctuaries, Ramsar wetlands, the
Nilgiri biosphere reserve and a reserved-forest research lead, plus dams, lakes and river landmarks (approximate, needs-review), while linking
to the official Bhuvan viewer for statutory forest and protected-area
boundaries. The Epigraphy Explorer separates records, review packets and
archive/source volumes into a compact tabbed workspace. Dynasties are drawn as
soft washes around recorded evidence, never as district borders; see the
`#dynasties` and `#who-ruled` pages and [dynasty maps](docs/dynasty-maps.md).

## Current release

Atlas v0.30 derives its public, Admin and static-export statistics from the
same dataset collections; totals are not maintained by hand. `npm run build`
refreshes the GitHub Pages/open-data statistics, while `npm run db:sync-dataset`
creates the corresponding permanent MariaDB revision for the live portal.

See [milestone status and roadmap](docs/roadmap-status.md) for detailed coverage
and open research work.

## Local development

```bash
npm install
npm run dev
```

Validate data, run tests and build the static portal:

```bash
npm run check
```

The production bundle is written to `dist/`. It is installable as a PWA and
caches the application shell, boundaries and previously visited tiles; it does
not bulk-download a world map tile archive.

## Live MariaDB portal

Copy `.env.example` to `.env`, configure MariaDB, then run:

```bash
npm run db:migrate
npm run db:sync-dataset
npm run db:sync-research-discovery
npm run build
npm start
```

`db:sync-dataset` creates a permanent revision from repository seed records
without deleting server-only edits. `db:sync-research-discovery` updates the
separate India-wide discovery queue while preserving Admin review metadata.
The browser is never the source of truth for research data or drafts.

For routine Linux/systemd deployment use `scripts/update-live.sh`. The Coolify
container automatically migrates and synchronizes the public dataset before
starting; run `db:sync-research-discovery` separately after discovery imports.
See [live deployment](docs/live-deployment.md) and
[data import and deployment](docs/data-import-and-deployment.md).

## Static GitHub Pages release

Pushes to `main` build the committed repository dataset with the GitHub Actions
Pages workflow. A reviewed MariaDB revision can be deliberately exported with:

```bash
npm run publish:static
```

Commit the generated publication artifacts before the Pages build. Live Admin
edits do not appear on GitHub Pages until this approved export occurs.
Without that export, the frontend uses the repository dataset directly.
Sign-in and administration are handled on the live site.

## Educational institutions

`#education` maps 87 universities, institutes and older centres of learning (the Salotgi college, Sringeri, the Bidar madrasa, Central College and others) with founding year and place, each with its source. See `docs/education.md`.

## Rain and climate

`#climate` shows district rainfall from 1891 (GPCC rain-gauge analysis), 1901 (CRU TS) and 1981 (NASA POWER, modelled) against the 1991–2020 normal, with a side-by-side comparison of the three, and temperature from 1981. See `docs/land-climate.md` for sources, the crop-data plan and what is still needed.

## How AI is used

AI drafts and searches; it never decides what is true and nothing it makes is published without a person. See `docs/ai-use.md` (the policy, the guardrails that exist, and what contributors should do) and the About page.

## Improvement agents

Agents scout new data, check it, rank ideas and draft quiz questions; you accept or reject what they propose in the **Agents** tab of the administrator portal. Nothing they make is public. A nightly Guardian and a pull-request check also run on GitHub. See `docs/agents.md`.

## Globe and year ruler

`#globe` is a draggable globe of the atlas's dated global relations, and the main atlas timeline is now a needle over a sliding year ruler (design after Palimpsest, MIT). See `docs/globe-and-ruler.md`.

## Kannada poets and writers

`#authors` maps 66 Kannada writers (12 women, 54 men), among them 22 tatvapada poets (folk-mystic verse) with their works and birthplaces, women highlighted. See `docs/kannada-authors.md` for sources and the doubts shown on the page.

## Mobile apps

The static edition is wrapped with Capacitor for Google Play and the Apple App Store (`android/`, `ios/`, `capacitor.config.json`). Build and release steps, and what is still to do, are in `docs/mobile-app.md`.

## Data and research workflow

- Model and collections: [data model](docs/data-model.md)
- EC/EI canonical ingestion: [canonical epigraphy](docs/canonical-epigraphy.md)
- Repeatable imports and citations: [research intake](docs/research-intake.md)
- Dynasty maps, Who ruled here, the name and administrative history of Karnataka (from the Census 2004 Historical Atlas of Karnataka) and their evidence: [dynasty maps](docs/dynasty-maps.md)
- Page layout rules and pitfalls: [front-end notes](docs/front-end-notes.md)
- Atlas learning games: [ಆಟ–ಪಾಠ](docs/aata-paata.md)
- Newspapers, magazines, editors and publishers on a map: [press](docs/press.md)
- Anonymous visitor counts for administrators: [visitor statistics](docs/visitor-stats.md)
- Instagram support campaign (plan, captions, creatives): [instagram campaign](docs/instagram-campaign.md)
- [Embedding the games on other portals](docs/embedding-games.md)
- [Games played in Karnataka (working list)](docs/games-of-karnataka.md)
- [Food culture of Karnataka (working list and page)](docs/food-culture.md)
- Search engine indexing, prerendered pages and sitemap: [SEO](docs/seo.md)
- Birds, animals, plants and crowdsourced Kannada names, including the 2025 Karnataka bird checklist with standardised Kannada names (557 species, IUCN categories) contributed by Team Karnataka Bird Monitoring Network: [species](docs/species.md)
- Contributor and reviewer use: [user guide](docs/user-guide.md)
- Evidence and governance: [community governance](docs/community-governance.md)
- P2/P3 review packets: [corpus maturity](docs/p2-p3-corpus-maturity.md)

Administrators edit permanent records in `#admin`; contributors submit cited
proposals through `#contribute`; reviewers work in `#reviews` and `#evidence`.
The public `#research-tasks` board keeps unresolved work visible without
promoting it prematurely.

## Verification before release

```bash
npm run validate:data
node --test
npm run build
```

Add a regression test for every new page, map layer, timeline category or
cross-collection relationship. The public dataset must exclude private reviewer
notes, institution IDs, unapproved drafts and moderation data.

## Licence and non-commercial use

**This project is for non-commercial use only.** The Karnataka Historical Atlas is a non-profit educational and research project of
Sanchaya (now part of Sanchi Foundation). What the project created is offered for study, teaching, research, journalism and personal
use with attribution, and **may not be used commercially without written permission** (info@sanchifoundation.org). The source is
*available*, not open source in the OSI sense.

- **Software:** [PolyForm Noncommercial 1.0.0](LICENSES/PolyForm-Noncommercial-1.0.0.md).
- **Original data, text and documentation:** [CC BY-NC-SA 4.0](LICENSES/CC-BY-NC-SA-4.0.txt).
- **Logos and artwork:** all rights reserved.
- **Third-party data keeps its own licence** (Natural Earth, OpenStreetMap, GBIF/eBird, Wikidata, Wikimedia Commons photos and
  others). Some of it allows commercial use on its own; follow each item's licence.

The portal shows the same list on its **Licences & sources** page. **[LICENSING.md](LICENSING.md)** lists every kind of data in this project with its source, licence and what you must do, the
dependency licences, how to cite, and the open items for the owner. **[Data we still need](docs/data-wanted.md)** lists the datasets
we are looking for; the portal's **Data wanted** page lets anyone point us to a source.

Research leads remain visibly `needs-review`. Source rights and image licences are item-specific. Discovery portals and OCR are
pointers only; publication claims should cite primary editions, institutional registers, authority records or independently reviewed
field documentation with page/item locators.

Public JSON exports and the live dataset API carry the canonical origin
`https://karnata.sanchaya.net`, a compact origin token and a payload
fingerprint. These provenance markers support attribution; they are not DRM and
cannot make a public GitHub Pages dataset impossible to copy. The live API also
applies request throttling and same-site resource headers.
