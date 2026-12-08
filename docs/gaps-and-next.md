# Gaps and what to take up next

Written 2026-12-08, after the map overlays, the map library, the weekly collection workflow and the account workspace. Each item says what is missing, why it matters and the smallest next step. Items marked **(unverified)** were built but never seen working in a browser or on the live site.

## Statistics snapshot (2026-12-08)

Totals are computed from the data, not typed by hand; the numbers below were read after the last build.

| Measure | Value |
|---|---|
| Records in the dataset | 48,431 (research leads 38,571; geography 2,655; language regions 7) |
| Sources / relationships / inscriptions | 2,078 / 8,259 / 113 (1,072 curated source records) |
| Places / polities / external polities / events / people / works | 204 / 10 / 73 / 118 / 494 / 25 |
| Species (runtime) | 2,591 in all: 587 birds (552 + 35 from the 2025 checklist), 90 mammals, 126 reptiles, 88 amphibians, 500 insects, 1,200 plants |
| Dynasty phases drawn on the map | 41 |
| Trading posts / references | 39 sites, 24 numbered works |
| Ports / trade routes | 17 / 8 (all schematic) |
| Wider polities (Cliopatria v0.2.2, South Asia) | 1,351 polity-year rows, years -300 to 1973 |
| Historical maps | 33 Joppen plates (14 overlaid) and 4 Commons maps |
| Agents | 11 (9 scheduled on the server; Builder and Exam on demand) |
| Weekly inbox (first run, 2026-12-08) | 318 candidates kept (Wikidata 200, Internet Archive 80, library 38) |
| Tests | 393 passing |

The open-data files in `public/data/open/` and the Admin "Data statistics" tab recompute from the same collections on every build.

## 1. Maps and overlays

| Gap | Why it matters | Next step |
|---|---|---|
| Routes and ports are schematic and unsourced line by line | They read as facts on the map | A reviewer ties each route and port to a page of a listed work, then removes `schematic` |
| 13 trading posts have a rounded start year | A wrong start date shows a post too early | Replace each `fromApprox` year with a cited date |
| Only the 14 shared-frame Joppen plates are overlaid; 19 are gallery-only | Alexander, Mauryan, Gupta and later single plates cannot be compared on the map | Align each by control points (or a polynomial warp) |
| Overlay alignment is by eye; the printed projection is conic | Up to about 1 degree of drift at the edges | Warp the plates to Web Mercator with graticule control points |
| Terrain background uses OpenTopoMap tiles, not Natural Earth | Style and licence differ from the plan | Build and host Natural Earth relief tiles, or keep OpenTopoMap with its credit |
| Karnataka coast ports are few (6 added, none sourced beyond one thesis) | The coast is the focus | Add ports from Shastry (1987) and district gazetteers with page citations |
| Regional insets have four presets only | Other regions (Deccan, Bengal) have none | Add presets and a free-choice inset |
| Popups were seen under dynasty labels on the live year sheet; not reproduced locally | Hard to read | Popup pane raised to z-index 900 in this commit **(unverified)**; check on the live site |
| The year sheet's print layout was never printed **(unverified)** | A PDF may break across pages | Print to PDF in two browsers and adjust page breaks |
| Phones **(unverified)** | Map layers, year sheet, library viewer and the stories bar were measured on desktop only | Test at 390 px and 768 px |
| Year-comparison mode has no button in the current build | The shared bottom stack was written for it but never exercised | Restore or remove the mode |

## 2. Data and sources

| Gap | Next step |
|---|---|
| 8 new birds have no GBIF key; the 35 new birds have no photos, counts or migration data | Fill from GBIF, eBird and Xeno-canto by the weekly collectors |
| 5 split species (e.g. Banasura and Nilgiri Laughingthrush) are unmerged | An expert decides which taxonomy the atlas follows |
| Bird checklist redistribution terms are unconfirmed | Ask the contributors to confirm, ideally CC BY |
| Reference links: 6 of the 24 trading-post links fail automated checks (paywalls and bot blocks), 2 have no link | Open each by hand; add the Guardian's link check to this data |
| India-research data is not tied to the new layers | Decide what to show (for example Karnataka-linked inscriptions on the year sheet) |
| Joppen's 1914 atlas: copyright status in India unchecked | Confirm before promoting the maps widely (`LICENSING.md` 3.20) |
| Only 2 atlas records are marked reviewed or published | Most exam questions read "provisional"; the review backlog is the bottleneck |

## 3. Agents and collection

| Gap | Next step |
|---|---|
| The weekly GitHub collection ran once; the first pull request was merged but the import into the Agents tab was not checked on the live server **(unverified)** | After the next deploy, confirm the 318 candidates appear as proposed items |
| Screening, deep-read, segments, verify, strategist and the Exam coach still run on the server, not in GitHub | Move the network-bound ones as `data/inbox` collectors (plan phases 3 to 5) |
| The new `scout-ports` has only been tested with fake Wikidata data | Watch the next weekly run for its first real results and its false positives |
| The server's Guardian skips tests and the git-based Kannada list | Keep the manual full Guardian workflow, or run a weekly full check on GitHub |
| Duplicate proposals can appear while both the server scouts and the GitHub collectors run | Switch the server scouts off (`AGENTS_AUTORUN=false` for them) once the pull requests flow |
| Actions are pinned by tag, not commit hash | Pin by SHA |
| The Builder agent needs a git checkout | Run on a developer machine or in a workflow that opens a pull request |

## 4. Platform and operations

| Gap | Next step |
|---|---|
| The admin overview speed-up was never timed on the live site **(unverified)** | Open Admin on the live site and time the Overview and Dataset editor |
| Dataset editor layout inside the portal shell **(unverified)** | Check every admin sub-tab as an administrator |
| The front page ships a 13 MB script (1.2 MB compressed) with the whole dataset bundled | Load the atlas data from the database and keep only a small fallback |
| Cloudflare analytics script is blocked by the strict security policy (two console errors) | Remove the beacon in Cloudflare or leave it; no user impact |
| Exam coach has never run against the live database **(unverified)** | Accept a few drafts and open `#exam` |
| `check` is a required status; pull requests opened by workflows need the status posted by hand | Already handled in `collect.yml`; keep it in mind for other bot workflows |

## 5. Content and language

| Gap | Next step |
|---|---|
| All Kannada written for this work is a draft: account pages, exam coach, map layers, library, register, year sheet, What's new | A native reader proofreads (the Guardian lists new Kannada from git history) |
| Kannada names of ports, forts and routes are drafts | Same |
| What's new covers up to 2026-12-08; the Instagram campaign numbers were refreshed from the build | Re-read before each campaign post |

## 6. Suggested order for the next session

1. Verify on the live site: front page, atlas panels and stories bar, popups on the year sheet, Exam coach, Agents tab runner and inbox import, Admin timings.
2. Source the routes and the 13 approximate start years.
3. Align the remaining Joppen plates and warp the shared frame to Mercator.
4. Move the next agents (screening, deep-read) to inbox collectors.
5. Native proofreading round of the new Kannada.
