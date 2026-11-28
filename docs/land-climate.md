# Land and climate: rain, temperature, and the crop data to come (`#climate`)

## What is built

The **Rain and climate** page (Nature menu; `src/ClimatePage.jsx`, data `public/data/climate/karnataka-districts.json`, script `scripts/import-nasa-power.mjs`, tests `test/climate.test.js`) shows, for each of the 31 districts, yearly and seasonal rainfall and mean maximum and minimum temperature for 1981 to 2024. Pick a year and a district: a district map coloured by how far that year's rain (yearly or one season) was above or below normal, season cards, temperature against normal, and a bar chart of all years. Normal is the 1991–2020 average; the classes (excess, normal, deficient, large deficient) use the India Meteorological Department's percentage limits. "Karnataka" is the plain average of the districts.

Refresh with `node scripts/import-nasa-power.mjs` (about a minute; set `POWER_END_YEAR` for the last full year). It needs the network and is not part of `npm run build` or the tests.

## Three sources, side by side

The page now has a **Rainfall source** choice and a **Comparing the sources** section. The map, season cards, year slider and the 30-year charts follow the chosen source; temperature is always NASA POWER (the others have rainfall only) and is shown from 1981.

| Source | From | What it is |
|---|---|---|
| **GPCC** Full Data Monthly V2025 (Deutscher Wetterdienst) | 1891 | Rain-gauge analysis on a 0.5° grid. Default. |
| **CRU TS v4.10** (University of East Anglia) | 1901 | Station data interpolated to a 0.5° grid. |
| **NASA POWER** | 1981 | Modelled, centre-point of each district. |

`python3 scripts/import-rainfall-sources.py --cache <dir>` (needs `pip install netCDF4 numpy`; downloads about 2 GB once, keeps it in `--cache`, and checks each download's size and retries) writes `public/data/climate/karnataka-rainfall-sources.json` (206 KB). For GPCC and CRU a district's value is the average of the 0.5° cells whose centres lie inside it (the nearest cell if none does; every Karnataka district has at least one), which avoids the centre-point problem that makes NASA POWER read wet for Mysuru (NASA 1,754 mm, CRU 1,298, GPCC 848 for 1991–2020).

What the comparison shows (checked on 29 November 2026):

- **Agreement is moderate, not tight.** Over the years they share, annual totals for a district correlate at roughly 0.4 to 0.9 with GPCC. For the Karnataka average (equal weight per district): GPCC with CRU r = 0.81, GPCC with NASA POWER r = 0.83. The three 1991–2020 state averages are 1,234 (GPCC), 1,245 (CRU) and 1,260 mm (NASA).
- **They disagree in particular years.** 2018: GPCC and NASA POWER both say about 27% below normal, CRU says 12% below. 2019: CRU +26%, GPCC −7%. The page does not say which is right.
- **GPCC's gauges thin out.** Mean gauges per grid cell for Karnataka: about 2.4 in 1901, 2.7 in 1931, 5.0 in 1961, 0.8 in 1991, 0.1 in 2011, 0.2 in 2024. So the record is most strongly gauge-based from about 1930 to 1990; after that, recent years rest on very few gauges. The page draws the gauge count by year under the comparison and says so.
- **Real extremes appear in both gauge records**, for example the very wet 1961 monsoon on the coast (7,361 mm GPCC and 7,500 mm CRU in Udupi).
- Still not the India Meteorological Department's official district figures. The IMD gridded files (0.25°, 1901 on; data request needed) remain the best further source.

Licences: CRU TS is ODbL 1.0 with share-alike, so the extract is offered under ODbL (stated in the file and in `LICENSING.md` 3.17); GPCC asks users to cite it and the product DOI, and its terms of use still need the owner's reading.

## The last 30 years section

Under the map, a section shows the last 30 years (1995–2024) for the chosen district or for Karnataka (the average of the districts): four figures (the 30-year average with its spread, the wettest year, the driest year, and how many years were excess, normal or deficient), then three charts: **yearly rainfall** with the average line, the **difference from the 30-year average in percent** with the IMD ±20% limits, and **rain by season** stacked (south-west monsoon, north-east monsoon, pre-monsoon, winter). The sums live in `src/climate-stats.js` (tested in `test/climate.test.js`). Each year is compared with the average of those same 30 years, while the map above uses the 1991–2020 normal; the page says so. Thirty years are too few for a climate trend, and the page says that too.

## What the numbers are, and are not

- **Source:** NASA POWER monthly point data, API v2.10.1, at the centre of each district (area-weighted centroid of the largest polygon). It is a **modelled** product on a grid about 0.5° (50 km) wide, **not** rain-gauge or IMD station records. Sanity checks: coast about 3,600 mm a year, Ghats districts 2,200–3,000, Bengaluru about 860, Ballari about 600, Bidar about 870.
- **Known weakness:** a coarse cell can pull a district near the Western Ghats toward the wet side (Mysuru reads about 1,750 mm, far above the city's own figure). The page says so. Do not use these values for local or farming decisions; use IMD and KSNDMC records for that.
- **Licence:** open, but NASA POWER asks for the credit line shown on the page (service, version, date accessed) and kindly asks to be told of uses and of redistribution. See `LICENSING.md` 3.14. **Owner action:** send the POWER team a short note about this use.

## Sources checked for the next step (28 November 2026)

Tested from the development Mac with plain HTTPS (no certificate bypass):

| Source | Reachable from here | Use |
|---|---|---|
| NASA POWER API | yes | in use |
| UPAg (upag.gov.in), IMD Pune (imdpune.gov.in), DES Karnataka (des.karnataka.gov.in), karnataka.data.gov.in, Agriculture Census (agcensus.da.gov.in) | home pages answer | need the specific tables and their licence terms read before importing |
| DA&FW data.desagri.gov.in and aps.dac.gov.in, ICRISAT data.icrisat.org/dld, KSNDMC (ksndmc.org), opendata.karnataka.gov.in | no answer | the owner can download the files in a browser and drop them in `src/data/imports/` |
| data.gov.in API | needs an API key | only the owner can create one |

The IMD gridded files (1901 on, NetCDF, 0.25° rain) are the proper next climate layer: they are observation-based and finer than all three sources now on the page. IMD asks for a data request and its terms limit redistribution, so confirm the terms before publishing derived values.

## Planned crop join (not built)

When the crop files arrive, import them as district-year-season records with a source and review status, keyed so they join to the climate series:

- **Keys:** `state_code` and `district_code` (LGD), `crop_year` (July–June), `season` (Kharif, Rabi, Summer, Whole year). Karnataka's district ids and `lgdCode` already exist in `public/karnataka-districts.geojson`.
- **Crop fields:** `crop`, `crop_category`, `area_ha`, `production_tonnes` (cotton in bales of 170 kg), `yield_kg_ha`, `irrigated_area_ha` and source of irrigation.
- **Climate fields per crop season:** seasonal rainfall and departure (already computed), rainy days (2.5 mm or more), longest dry spell, mean Tmax and Tmin, heat-stress days, growing degree days. The last four need daily data, so they wait for the IMD grids.
- **District changes:** Karnataka has gained districts since 1997 (Vijayanagara in 2021, Chikkaballapur, Ramanagara and others earlier). Older figures must be mapped to today's districts and marked approximate where a district split; ICRISAT's database has apportioned and unapportioned versions for exactly this.
- **Agro-climatic zones:** the ten Karnataka zones are a useful grouping, once a district-to-zone table with a source is in hand.
- Every file gets a row on the Licences page before anything derived from it is published.

## What the owner needs to do

1. Download DA&FW district-wise APY (crop area, production, yield) for Karnataka, and the ICRISAT district-level database if its terms allow reuse, and put them in `src/data/imports/`.
2. Send NASA POWER the courtesy note.
3. Decide whether to request IMD gridded data for research and what the licence allows.
