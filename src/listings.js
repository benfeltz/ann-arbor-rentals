import { monthlyCost } from './costs.js'

export const TIERS = [
  { id: 0, min: 0, label: 'Under $1,500' },
  { id: 1, min: 1500, label: '$1,500 to $1,999' },
  { id: 2, min: 2000, label: '$2,000 to $2,499' },
  { id: 3, min: 2500, label: '$2,500 to $3,000' },
]

export const DEFAULTS = {
  tiers: TIERS.map((t) => t.id), max: 3000, area: '', baths: 0, sqft: 0,
  laundry: false, garage: false, bus: false, sort: 'rent',
}

export const tierOf = (l) => TIERS.findLast((t) => l.rent_min >= t.min)?.id

/** 'current', 'old' after 30 days, 'expired' after 60. Both dates are YYYY-MM-DD. */
export function priceStatus(priceDate, today) {
  const days = (Date.parse(today) - Date.parse(priceDate)) / 86400000
  if (days > 60) return 'expired'
  return days > 30 ? 'old' : 'current'
}

/** Straight-line miles between two {lat, lng} points. */
export function miles(a, b) {
  const rad = (x) => (x * Math.PI) / 180
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2
    + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2
  return 2 * 3958.8 * Math.asin(Math.sqrt(h))
}

/** Listings that can meet every filter. A missing size or bath count doesn't match a minimum. */
export function filterListings(listings, f) {
  return listings.filter((l) =>
    f.tiers.includes(tierOf(l))
    && l.rent_min <= f.max
    && (!f.area || l.area === f.area)
    && (l.baths_max ?? 0) >= f.baths
    && (l.sqft_max ?? 0) >= f.sqft
    && (!f.laundry || l.laundry === 'yes')
    && (!f.garage || l.garage)
    && (!f.bus || l.bus_stop_mi <= 0.25))
}

const SORTS = {
  rent: (a, b) => a.rent_min - b.rent_min,
  rent_high: (a, b) => b.rent_min - a.rent_min,
  cost: (a, b) => monthlyCost(a).min - monthlyCost(b).min,
  size: (a, b) => (b.sqft_max ?? 0) - (a.sqft_max ?? 0),
  bus: (a, b) => a.bus_stop_mi - b.bus_stop_mi,
}

export function sortListings(listings, sort, point) {
  const compare = sort === 'distance' && point
    ? (a, b) => miles(a, point) - miles(b, point)
    : SORTS[sort] ?? SORTS.rent
  return listings.toSorted((a, b) => compare(a, b) || a.name.localeCompare(b.name))
}

/** Only settings that differ from the defaults go in the link. */
export function toParams(f) {
  const p = new URLSearchParams()
  for (const [key, value] of Object.entries(f)) {
    if (String(value) === String(DEFAULTS[key])) continue
    p.set(key, value === true ? '1' : String(value))
  }
  return p
}

export function fromParams(p) {
  const f = { ...DEFAULTS }
  const number = (key) => {
    const n = Number(p.get(key))
    return p.has(key) && Number.isFinite(n) ? n : DEFAULTS[key]
  }
  if (p.has('tiers')) {
    const chosen = p.get('tiers').split(',')
    f.tiers = DEFAULTS.tiers.filter((t) => chosen.includes(String(t)))
  }
  for (const key of ['max', 'baths', 'sqft']) f[key] = number(key)
  for (const key of ['laundry', 'garage', 'bus']) f[key] = p.get(key) === '1'
  f.area = p.get('area') ?? ''
  if (p.get('sort') === 'distance' || Object.hasOwn(SORTS, p.get('sort') ?? '')) f.sort = p.get('sort')
  return f
}

/** GeoJSON features as flat objects with lat and lng. */
export const fromGeoJSON = (data) => data.features.map((f) => ({
  ...f.properties, lng: f.geometry.coordinates[0], lat: f.geometry.coordinates[1],
}))

/** Problems in the listing data, as readable strings. Empty when the data is good. */
export function findListingProblems(listings) {
  const problems = []
  const seen = new Set()
  for (const l of listings) {
    const bad = (what) => problems.push(`${l.name || '(no name)'}: ${what}`)
    if (!l.name || !l.address || !l.area || !l.availability || !l.parking) bad('missing a required field')
    if (seen.has(l.name)) bad('listed twice')
    seen.add(l.name)
    if (!Number.isInteger(l.beds)) bad('bad beds')
    if (!(l.rent_min >= 1000 && l.rent_min <= 3000)) bad('starting rent outside $1,000 to $3,000')
    if (!(l.rent_max >= l.rent_min)) bad('rent range is backwards')
    for (const key of ['baths', 'sqft']) {
      const [min, max] = [l[`${key}_min`], l[`${key}_max`]]
      if (min === null && max === null) continue
      if (!(min > 0 && max >= min)) bad(`bad ${key}`)
    }
    if (!['base', 'total'].includes(l.rent_basis)) bad('bad rent_basis')
    if (l.required_fees !== null && !(l.rent_basis === 'base' && l.required_fees > 0)) bad('bad required_fees')
    if (typeof l.heat_included !== 'boolean') bad('bad heat_included')
    if (!['yes', 'no', 'some', 'unknown'].includes(l.laundry)) bad('bad laundry')
    if (typeof l.garage !== 'boolean') bad('bad garage')
    if (!/^https:\/\/\S+$/.test(l.price_url)) bad('bad price_url')
    if (!/^\d{4}-\d{2}-\d{2}$/.test(l.price_date) || Number.isNaN(Date.parse(l.price_date))) bad('bad price_date')
    if (!(l.lat > 42.15 && l.lat < 42.4 && l.lng > -83.95 && l.lng < -83.55)) bad('pin is outside the Ann Arbor area')
  }
  return problems
}
