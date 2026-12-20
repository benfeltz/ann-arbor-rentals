/**
 * Checks rents on the building sites a script can read. `npm run refresh` only reports;
 * `npm run refresh -- --save` also writes data/listings.geojson and data/companies.json.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
import { findListingProblems, fromGeoJSON } from '../src/listings.js'
import { pageText, readerFor, robotsAllow, summarize } from './readers.js'

const LISTINGS = 'data/listings.geojson'
const COMPANIES = 'data/companies.json'
const save = process.argv.includes('--save')
const today = new Date().toLocaleDateString('en-CA')
const data = JSON.parse(readFileSync(LISTINGS, 'utf8'))
const companies = JSON.parse(readFileSync(COMPANIES, 'utf8'))

async function get(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'ann-arbor-rentals-check' }, signal: AbortSignal.timeout(30000) })
  return { status: res.status, ok: res.ok, host: new URL(res.url).host, text: await res.text() }
}

/** Reads one building. Returns the new values, or throws with the reason. */
async function read(feature, robots) {
  const url = new URL(feature.properties.price_url)
  if (!robotsAllow(robots, url.pathname + url.search)) throw new Error('its robots.txt no longer allows this page')
  const page = await get(url)
  if (!page.ok) throw new Error(`the page answered ${page.status}`)
  if (page.host !== url.host) throw new Error(`the page moved to ${page.host}`)
  const found = summarize(readerFor(url)(page.text), today)
  if (!found) throw new Error(`no 2-bedroom rents found in ${pageText(page.text).length} characters of text. None may be open, or the page changed`)
  const old = feature.properties
  for (const key of ['rent_min', 'rent_max']) {
    if (Math.abs(found[key] / old[key] - 1) > 0.25) throw new Error(`${key} went from $${old[key]} to $${found[key]}. Check it by hand`)
  }
  const updated = { ...feature, properties: { ...old, ...found, price_date: today } }
  const [problem] = findListingProblems(fromGeoJSON({ features: [updated] }))
  if (problem) throw new Error(problem)
  return updated.properties
}

async function readSite(origin, features) {
  const results = []
  let robots
  try {
    const res = await get(`${origin}/robots.txt`)
    if (!res.ok && res.status !== 404) throw new Error(`robots.txt answered ${res.status}`)
    robots = res.ok ? res.text : ''
  } catch (e) {
    return features.map((feature) => ({ feature, error: e.message }))
  }
  for (const feature of features) {
    await wait(1000)
    results.push(await read(feature, robots).then((updated) => ({ feature, updated }), (e) => ({ feature, error: e.message })))
  }
  return results
}

const readable = data.features.filter(({ properties: l }) => l.price_source === 'Building site' && readerFor(l.price_url))
const sites = Object.groupBy(readable, ({ properties: l }) => new URL(l.price_url).origin)
const results = (await Promise.all(Object.entries(sites).map(([origin, features]) => readSite(origin, features)))).flat()

const show = (v) => v ?? 'not listed'
console.log(`Read by script (${results.length})`)
for (const { feature, updated, error } of results) {
  const old = feature.properties
  if (error) {
    console.log(`  FAILED   ${old.name}: ${error}`)
    continue
  }
  const changes = Object.keys(updated).filter((k) => k !== 'price_date' && updated[k] !== old[k])
  console.log(`  ${changes.length ? 'CHANGED ' : 'same    '} ${old.name}`)
  for (const k of changes) console.log(`             ${k}: ${show(old[k])} -> ${show(updated[k])}`)
  if (changes.length && (old.special || old.notes)) console.log(`             Check these still hold: ${[old.special, old.notes].filter(Boolean).join(' / ')}`)
}

const companyOf = new Map(companies.map((c) => [c.property, c]))
const daysLeft = (l) => 60 - Math.round((Date.parse(today) - Date.parse(l.price_date)) / 86400000)
const byHand = data.features.filter((f) => !readable.includes(f)).map((f) => f.properties).sort((a, b) => daysLeft(a) - daysLeft(b))
const list = (title, rows) => {
  console.log(`\n${title} (${rows.length})`)
  for (const l of rows) {
    const c = companyOf.get(l.name)
    const left = daysLeft(l)
    console.log(`  ${left < 0 ? 'hidden now  ' : `${String(left).padStart(2)} days left`}  ${l.name}  ${c?.floorplans_url ?? c?.site_url ?? 'no known site'}`)
  }
}
list('Open in a browser', byHand.filter((l) => l.price_source === 'Building site'))
list('Call, or look for yourself', byHand.filter((l) => l.price_source !== 'Building site'))

const good = results.filter((r) => r.updated)
if (save && good.length) {
  for (const { feature, updated } of good) {
    feature.properties = updated
    const c = companyOf.get(updated.name)
    if (c) c.checked = today
  }
  writeFileSync(LISTINGS, `${JSON.stringify(data, null, 1)}\n`)
  writeFileSync(COMPANIES, `${JSON.stringify(companies, null, 2)}\n`)
  console.log(`\nSaved ${good.length}. Review with git diff, run npm test, then commit and push.`)
} else if (good.length) console.log('\nNothing saved. To save these: npm run refresh -- --save')
if (good.length < results.length) process.exitCode = 1
