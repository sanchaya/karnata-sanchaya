# Educational institutions and universities (`#education`)

An Explore page (`src/EducationPage.jsx`, data `src/data/education.js` and `src/data/education-universities.generated.js`, test `test/education.test.js`) lists 87 institutions on a map and in a list: filters by period (before or after 1900), kind, category and name, a "foundings by decade" chart, and a link from each card to the atlas map at its founding year.

## What is in it

- **Current universities and institutes (79)** from Wikipedia's "List of universities in Karnataka": institutes of national importance and eminence, the central university, 35 state, 19 private and 15 deemed universities. Founding year, town and type are the list's own. `node scripts/import-karnataka-universities.mjs` rebuilds the generated file (network needed; about half a minute).
- **Historical and older institutions (8, written by hand)**, each from a page that was opened and cited on its card: the Sanskrit college at Salotgi (10th–11th century, from Altekar as quoted on Wikipedia), Sringeri Sharada Peetham (a tradition, no year), the Mahmud Gawan Madrasa at Bidar (1471/72), the Government Samskrita College at Melukote (1854), Central College Bengaluru (1858), Maharaja's College Mysuru (1889), the Karnataka Vidyavardhaka Sangha at Dharwad (1890) and Karnataka Vidyalaya at Bidar (1941). The last two and the Bidar and Sringeri links use the atlas's own event and place records.
- Nothing is invented: an institution is on the page only with a source row on its card.

## Points, and where they can be wrong

- Each point is the institution's own where Wikipedia or Wikidata had one, and otherwise the town's (marked "town centre only" with a gold halo): 20 of the 87.
- The importer rejects a point more than 100 km from its own town and falls back to the town (this caught a Hubballi university shown in Bengaluru and the town of Vijayapura resolving to a village near Bengaluru). The Shivamogga agricultural and horticultural university was off by 76 km and is forced to the town. The test checks that every point lies inside the district it names.
- Bengaluru North University is listed under Bengaluru but its campus point is at Kolar, as its own point says; the card shows Kolar.

## Dates: read the note

A year in the list is not a checked date. For an institution that grew from an older college (St Aloysius 1880, St Joseph's 1882, Mount Carmel, NIMHANS 1847) it can be the college's or an older body's year, not the university's. Those cards carry a note saying so, and the history behind them has not been read.

## Not yet in

- **Colleges and schools.** Wikidata has about 1,000 colleges and 350 schools in the area but its dates and places are too uneven to publish unchecked (a Karwar school placed in Dharwad, a park typed as an institution). The right source is the official lists: the UGC list of recognised universities and colleges, the AISHE directory, and the Karnataka Department of Collegiate Education. Check each one's licence first, add a row on the Licences page, and write an import like the university one.
- **More historical centres.** Ghatikas and agraharas known from inscriptions (the atlas has several grants), Jain basadi schools, mathas, early mission schools (the Basel Mission schools at Mangaluru, 1830s), the Mysore palace schools, women's education and the early colleges at Dharwad, Belagavi and Bidar. Each needs a page read.
- Kannada names for 31 universities (Wikidata has none) and Kannada district names.
- Links to the atlas's `heritageInventoryLeads` (Mysore University and other education leads) once checked.

Kannada text is a draft and needs a native proofread. Licence: `LICENSING.md` 3.16.
