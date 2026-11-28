// Reads Wikipedia's "List of universities in Karnataka", then fetches each article's coordinates and Wikidata id (Wikipedia API)
// and the Kannada name (Wikidata), and writes src/data/education-universities.generated.js. Run: node scripts/import-karnataka-universities.mjs
// Network needed; the output is committed. Coordinates are the articles' own; districts are worked out from the district boundary file.
import { readFile, writeFile } from 'node:fs/promises'

const UA = { 'user-agent': 'research-script (non-commercial atlas)' }
const sleep = ms => new Promise(r => setTimeout(r, ms))
const text = html => html.replace(/<sup.*?<\/sup>/gs, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#160;/g, ' ').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim()
async function api(base, params, tries = 4) {
  const url = `${base}?${new URLSearchParams({ format: 'json', ...params })}`
  for (let i = 1; i <= tries; i++) {
    const res = await fetch(url, { headers: UA })
    if (res.ok) return res.json()
    await sleep(5000 * i)
  }
  throw new Error(`API failed: ${base}`)
}
const WP = 'https://en.wikipedia.org/w/api.php'
const page = (await api(WP, { action: 'parse', page: 'List of universities in Karnataka', prop: 'text', redirects: 1 })).parse.text['*']

const CATEGORY = { 'Institutes of National Importance': 'national-importance', 'Institutes of Eminence': 'eminence', Central: 'central', State: 'state', Private: 'private', 'Deemed to be University': 'deemed', 'Open University': 'open' }
const rows = []
let heading = ''
for (const part of page.split(/(<h[23][^>]*>.*?<\/h[23]>|<table.*?<\/table>)/s)) {
  if (part.startsWith('<h')) heading = text(part).replace('[edit]', '').trim()
  else if (part.startsWith('<table') && CATEGORY[heading]) {
    const trs = [...part.matchAll(/<tr.*?<\/tr>/gs)].map(m => m[0])
    const header = [...trs[0].matchAll(/<t[dh].*?<\/t[dh]>/gs)].map(m => text(m[0]))
    for (const tr of trs.slice(1)) {
      const cells = [...tr.matchAll(/<t[dh].*?<\/t[dh]>/gs)].map(m => m[0])
      const link = /<a [^>]*href="\/wiki\/([^"#]+)"[^>]*title="([^"]+)"/.exec(cells[0] || '')
      const get = name => { const i = header.findIndex(h => h.toLowerCase().startsWith(name)); return i >= 0 ? text(cells[i] || '') : '' }
      const founded = get('found') || get('establ')
      rows.push({ name: text(cells[0]).replace(/\s+/g, ' '), location: get('location'), kind: get('type'), foundedText: founded, deemedText: get('university status'), category: CATEGORY[heading], title: link ? decodeURIComponent(link[2]) : null })
    }
  }
}
console.log('rows', rows.length)

// coordinates and Wikidata ids
const info = new Map()
const titles = [...new Set(rows.map(r => r.title).filter(Boolean))]
for (let i = 0; i < titles.length; i += 40) {
  const chunk = titles.slice(i, i + 40)
  const d = await api(WP, { action: 'query', prop: 'coordinates|pageprops', ppprop: 'wikibase_item', colimit: 'max', redirects: 1, titles: chunk.join('|') })
  const redirect = new Map((d.query.redirects || []).map(x => [x.from, x.to])), norm = new Map((d.query.normalized || []).map(x => [x.from, x.to]))
  for (const p of Object.values(d.query.pages)) info.set(p.title, { lat: p.coordinates?.[0]?.lat ?? null, lng: p.coordinates?.[0]?.lon ?? null, q: p.pageprops?.wikibase_item || null })
  for (const t of chunk) { const title = redirect.get(norm.get(t) || t) || norm.get(t) || t; if (info.has(title)) info.set(t, info.get(title)) }
  await sleep(2500)
}
// Kannada names from Wikidata
const qids = [...new Set([...info.values()].map(v => v.q).filter(Boolean))]
const kn = new Map()
for (let i = 0; i < qids.length; i += 50) {
  const d = await api('https://www.wikidata.org/w/api.php', { action: 'wbgetentities', ids: qids.slice(i, i + 50).join('|'), props: 'labels', languages: 'kn' })
  for (const [q, e] of Object.entries(d.entities || {})) if (e.labels?.kn) kn.set(q, e.labels.kn.value)
  await sleep(2500)
}
// districts by point in polygon
const geo = JSON.parse(await readFile(new URL('../public/karnataka-districts.geojson', import.meta.url), 'utf8'))
const inRing = (x, y, ring) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c } return c }
const haversineKm = (la1, lo1, la2, lo2) => { const t = Math.PI / 180, dl = (la2 - la1) * t, dn = (lo2 - lo1) * t, h = Math.sin(dl / 2) ** 2 + Math.cos(la1 * t) * Math.cos(la2 * t) * Math.sin(dn / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)) }
const districtOf = (lng, lat) => { for (const f of geo.features) { const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates; for (const p of polys) if (inRing(lng, lat, p[0]) && !p.slice(1).some(h => inRing(lng, lat, h))) return f.properties.district } return null }

// Fallbacks for a missing or wrong point: Wikidata's coordinate for the institution, then the town's own Wikipedia point (marked "town").
const wikidataPoint = new Map()
const needPoint = rows.filter(r => { const i = info.get(r.title) || {}; return i.q && (i.lat == null || !districtOf(i.lng, i.lat)) })
for (let i = 0; i < needPoint.length; i += 40) {
  const ids = needPoint.slice(i, i + 40).map(r => info.get(r.title).q)
  const d = await api('https://www.wikidata.org/w/api.php', { action: 'wbgetentities', ids: ids.join('|'), props: 'claims' })
  for (const [q, e] of Object.entries(d.entities || {})) { const c = e.claims?.P625?.[0]?.mainsnak?.datavalue?.value; if (c) wikidataPoint.set(q, c) }
  await sleep(2500)
}
const TOWN = { Kalburgi: 'Kalaburagi', Kalaburgi: 'Kalaburagi', Kolara: 'Kolar, Karnataka', Vijayapura: 'Bijapur, Karnataka', Tumakuru: 'Tumakuru', Davanagere: 'Davanagere', Shiggavi: 'Shiggaon', Kushalnagar: 'Kushalnagar' }
const townNames = [...new Set(rows.map(r => TOWN[r.location] || r.location))].filter(t => t && !t.includes('Delhi'))
const townPoint = new Map()
for (let i = 0; i < townNames.length; i += 40) {
  const d = await api(WP, { action: 'query', prop: 'coordinates', colimit: 'max', redirects: 1, titles: townNames.slice(i, i + 40).join('|') })
  const redirect = new Map((d.query.redirects || []).map(x => [x.from, x.to])), norm = new Map((d.query.normalized || []).map(x => [x.from, x.to]))
  const byTitle = new Map(Object.values(d.query.pages).map(p => [p.title, p.coordinates?.[0]]))
  for (const t of townNames.slice(i, i + 40)) { const title = redirect.get(norm.get(t) || t) || norm.get(t) || t; if (byTitle.get(title)) townPoint.set(t, byTitle.get(title)) }
  await sleep(2500)
}
const seen = new Set()
const deduped = rows.filter(r => { if (/Indira Gandhi National Open University|Distance Education/.test(r.name)) return false; const key = `${r.title || r.name}|${r.location}`; if (seen.has(key)) return false; seen.add(key); return true })

const out = deduped.map(r => {
  const i = info.get(r.title) || {}
  const year = Number((/\b(1[0-9]{3}|20[0-9]{2})\b/.exec(r.foundedText) || [])[1]) || null
  const deemedYear = Number((/\b(19[0-9]{2}|20[0-9]{2})\b/.exec(r.deemedText) || [])[1]) || null
  let lat = i.lat ?? null, lng = i.lng ?? null, precision = 'institution'
  // A point more than 100 km from its own town is a data error (a Hubballi university shown in Bengaluru); two more are known to be off.
  const own = townPoint.get(TOWN[r.location] || r.location)
  const far = lat != null && own && haversineKm(lat, lng, own.lat, own.lon) > 100
  const FORCE_TOWN = new Set(['University of Agricultural and Horticultural Sciences, Shivamogga'])
  if (far || FORCE_TOWN.has(r.name)) { lat = null; lng = null }
  if (lat == null || !districtOf(lng, lat)) {
    const w = wikidataPoint.get(i.q), t = townPoint.get(TOWN[r.location] || r.location)
    if (w && districtOf(w.longitude, w.latitude) && !FORCE_TOWN.has(r.name) && !(t && haversineKm(w.latitude, w.longitude, t.lat, t.lon) > 100)) { lat = w.latitude; lng = w.longitude }
    else if (t) { lat = t.lat; lng = t.lon; precision = 'town' }
    else { lat = null; lng = null; precision = null }
  }
  return { name: r.name, kn: kn.get(i.q) || null, q: i.q || null, wikipedia: r.title, category: r.category, kind: r.kind || null, location: r.location, founded: year, foundedText: r.foundedText, deemedYear, lat: lat == null ? null : Math.round(lat * 1e4) / 1e4, lng: lng == null ? null : Math.round(lng * 1e4) / 1e4, precision, district: lat != null ? districtOf(lng, lat) : null }
})
console.log('with coordinates', out.filter(o => o.lat != null).length, 'town-level', out.filter(o => o.precision === 'town').length, 'in a district', out.filter(o => o.district).length, 'with Kannada name', out.filter(o => o.kn).length)
await writeFile(new URL('../src/data/education-universities.generated.js', import.meta.url), `// Generated by scripts/import-karnataka-universities.mjs from Wikipedia's "List of universities in Karnataka" (en.wikipedia.org, CC BY-SA), Wikipedia article coordinates and Wikidata labels. Do not edit by hand.\nexport const educationUniversityRows = ${JSON.stringify(out, null, 1)}\nexport const educationUniversitiesAccessed = ${JSON.stringify(new Date().toISOString().slice(0, 10))}\n`)
