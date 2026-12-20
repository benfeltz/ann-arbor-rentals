/**
 * Turns the raw downloads in layers/ into public/layers/*.geojson for the map,
 * and works out each listing's surroundings into data/places.json.
 * Run `npm run layers` after changing a download or adding a listing.
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import mapshaper from 'mapshaper'
import { contains, milesBetween, milesToArea } from './geo.js'
import { readTable, transit } from './gtfs.js'
import { PATH_GROUPS, ZONING_GROUPS } from '../src/groups.js'

const OUT = 'public/layers'
const FEED = 'layers/transit/theride_google_transit.zip'
mkdirSync(OUT, { recursive: true })

const collection = (features) => ({ type: 'FeatureCollection', features })

async function convert(commands, input) {
  const out = await mapshaper.applyCommands(`${commands} -o out.json format=geojson precision=0.00001`, input)
  const json = JSON.parse(out['out.json'])
  return json.features ?? json.geometries.map((geometry) => ({ type: 'Feature', properties: {}, geometry }))
}

const unzip = (...args) => execFileSync('unzip', args, { maxBuffer: 1 << 28 })

/** A city shapefile in longitude and latitude. `keep` is the share of shape detail to keep. */
async function city(file, keep) {
  const zip = `layers/${file}`
  const simplify = keep ? `-simplify ${keep}% keep-shapes` : ''
  // Some zips also hold a .geojson copy that mapshaper can't read, so take only the shapefile parts.
  const parts = unzip('-Z1', zip).toString().split('\n').filter((name) => /\.(shp|dbf|prj)$/.test(name))
  const input = Object.fromEntries(parts.map((name) => [`in.${name.split('.').pop()}`, unzip('-p', zip, name)]))
  const features = await convert(`-i in.shp -proj wgs84 ${simplify}`, input)
  return features.filter((f) => f.geometry)
}

function save(id, features, properties) {
  const body = JSON.stringify(collection(features.map((f) => ({ type: 'Feature', properties: properties?.(f.properties) ?? {}, geometry: f.geometry }))))
  writeFileSync(`${OUT}/${id}.geojson`, body)
  console.log(`${id}: ${features.length} shapes, ${Math.round(body.length / 1024)} KB`)
}

function groupOf(groups, code) {
  const found = groups.find((g) => g.codes.includes(code))
  if (!found) throw new Error(`No group for the code "${code}". Add it to src/groups.js.`)
  return found.id
}

const title = (s) => s.toLowerCase().replace(/(^|[\s/-])[a-z]/g, (c) => c.toUpperCase())
const NOT_SCHOOLS = /administration|transportation|playground|vacant/i

const saveCity = async (id, file, keep, properties, filter = () => true) =>
  save(id, (await city(file, keep)).filter((f) => filter(f.properties)), properties)

await Promise.all([
  saveCity('boundary', 'aa_city_boundary.zip', 20),
  saveCity('parks', 'AA_Parks.zip', 20, (p) => ({ name: p.NAME })),
  saveCity('neighborhoods', 'aa_neighborhoods.shp.zip', 40, (p) => ({ name: title(p.NEIGHBORHO) })),
  saveCity('paths', 'aa_nonmotorized.zip', 20, (p) => ({ type: p.NonMotoriz, group: groupOf(PATH_GROUPS, p.NonMotoriz) })),
  saveCity('schools', 'aa_schools.zip', 20, (p) => ({ name: p.NAME }), (p) => !NOT_SCHOOLS.test(p.NAME)),
  saveCity('university', 'aa_university.zip', 20, (p) => ({ name: p.MWNERNAME1 })),
  saveCity('zoning', 'aa_zoning_districts.zip', 20, (p) => ({ code: p.ZONINGCLAS, group: groupOf(ZONING_GROUPS, p.ZONINGCLAS) })),
  saveCity('historic', 'aa_historic_districts.zip', 20, (p) => ({ name: p.FullName })),
  saveCity('downtown', 'aa_dda_boundary.zip', 20),
  saveCity('floodplain', 'AA_Floodplain.zip', 10),
  saveCity('floodway', 'aa_floodway.zip', 10),
])

const bus = transit({
  routes: readTable(FEED, 'routes'), trips: readTable(FEED, 'trips'), stops: readTable(FEED, 'stops'),
  stopTimes: readTable(FEED, 'stop_times'), shapes: readTable(FEED, 'shapes'),
})
// Outbound, inbound and variant trips mostly share streets, so overlapping pieces are merged.
save('bus-routes', await convert('-i in.json -simplify 15% -snap -dissolve line copy-fields=name,color', { 'in.json': JSON.stringify(bus.routes) }), (p) => p)
save('bus-stops', bus.stops.features, (p) => ({ name: p.name, lines: p.lines.join(', ') }))

const shops = JSON.parse(readFileSync('data/shops.geojson', 'utf8')).features
save('shops', shops, (p) => p)

// Surroundings use the full-detail shapes, not the simplified ones drawn on the map.
const [limits, hoods, parks, floodplain, floodway] = await Promise.all([
  city('aa_city_boundary.zip'), city('aa_neighborhoods.shp.zip'), city('AA_Parks.zip'), city('AA_Floodplain.zip'), city('aa_floodway.zip'),
])
const nearest = (items, distance) => items.map((item) => ({ item, miles: distance(item) })).sort((a, b) => a.miles - b.miles)
const round = (n) => Math.round(n * 100) / 100
const MAIN_SHOPS = ['Whole Foods', 'Target', 'Costco', 'Walmart']
const listings = JSON.parse(readFileSync('data/listings.geojson', 'utf8')).features
const places = Object.fromEntries(listings.map(({ properties, geometry: { coordinates: at } }) => {
  const stops = nearest(bus.stops.features, (s) => milesBetween(at, s.geometry.coordinates))
  const [park] = nearest(parks, (p) => milesToArea(p.geometry, at))
  const near = stops.filter((s) => s.miles <= 0.25).flatMap((s) => s.item.properties.lines)
  const inside = (areas) => areas.find((a) => contains(a.geometry, at))
  const hood = inside(hoods)
  return [properties.name, {
    in_city: Boolean(inside(limits)),
    neighborhood: hood ? title(hood.properties.NEIGHBORHO) : null,
    in_floodplain: Boolean(inside(floodplain) ?? inside(floodway)),
    bus_stop: stops[0].item.properties.name,
    bus_stop_mi: round(stops[0].miles),
    bus_lines: [...new Set(near)].sort((a, b) => a.localeCompare(b, 'en', { numeric: true })),
    park: park.item.properties.NAME,
    park_mi: round(park.miles),
    shops_mi: Object.fromEntries(MAIN_SHOPS.map((chain) => {
      const [shop] = nearest(shops.filter((s) => s.properties.chain === chain), (s) => milesBetween(at, s.geometry.coordinates))
      return [chain, Math.round(shop.miles * 10) / 10]
    })),
  }]
}))
writeFileSync('data/places.json', `${JSON.stringify(places, null, 1)}\n`)
console.log(`places: ${listings.length} listings`)
