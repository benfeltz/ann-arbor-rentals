/** Downloads chain store locations from OpenStreetMap into data/shops.geojson. Run `npm run shops`. */
import { writeFileSync } from 'node:fs'

const CHAINS = ['Costco', 'Walmart', 'Target', 'Whole Foods', 'Trader Joe’s', 'Meijer', 'Kroger', 'Aldi', 'Busch’s', 'Plum Market']
const plain = (s) => s.toLowerCase().replace(/[’']/g, '')
const pattern = CHAINS.map((c) => c.replace('’', '.?')).join('|')
const query = `[out:json][timeout:60];nwr["shop"~"^(supermarket|department_store|wholesale|general)$"]["name"~"^(${pattern})",i](42.15,-83.95,42.36,-83.55);out center tags;`

const res = await fetch('https://overpass-api.de/api/interpreter', {
  method: 'POST',
  headers: { 'User-Agent': 'ann-arbor-rentals-check' },
  body: new URLSearchParams({ data: query }),
})
if (!res.ok) throw new Error(`OpenStreetMap answered ${res.status}`)
const { elements } = await res.json()
if (!elements.length) throw new Error('OpenStreetMap returned no stores')

const stores = elements.map(({ tags, lat, lon, center }) => ({
  type: 'Feature',
  properties: {
    chain: CHAINS.find((c) => plain(tags.name).startsWith(plain(c))),
    name: tags.name,
    address: [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' ') || null,
  },
  geometry: { type: 'Point', coordinates: [lon ?? center.lon, lat ?? center.lat] },
})).sort((a, b) => a.properties.chain.localeCompare(b.properties.chain) || a.geometry.coordinates[0] - b.geometry.coordinates[0])
// A store's departments can be listed separately at the same address.
const key = ({ properties: p }) => `${p.chain} ${p.address}`
const features = stores.filter((s, i) => !s.properties.address || stores.findIndex((o) => key(o) === key(s)) === i)
writeFileSync('data/shops.geojson', `${JSON.stringify({ type: 'FeatureCollection', features }, null, 1)}\n`)
for (const f of features) console.log(f.properties.name, '|', f.properties.address, '|', f.geometry.coordinates.join(', '))
