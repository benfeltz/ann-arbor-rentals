import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import places from '../data/places.json'
import {
  DEFAULTS, filterListings, findListingProblems, fromGeoJSON, fromParams, miles, priceStatus, sortListings, tierOf, toParams,
} from '../src/listings.js'

const published = fromGeoJSON(JSON.parse(readFileSync('data/listings.geojson', 'utf8'))).map((l) => ({ ...l, ...places[l.name] }))
const elm = {
  name: 'Elm Court', address: '1 Elm St', area: 'West side', beds: 2, rent_min: 1600, rent_max: 1700, rent_basis: 'base', required_fees: null, heat_included: false,
  baths_min: 1, baths_max: 2, sqft_min: 900, sqft_max: 1000, laundry: 'yes', parking: 'Garage', garage: true,
  availability: 'Now', bus_stop_mi: 0.1, price_url: 'https://example.com', price_date: '2026-12-20',
  lat: 42.28, lng: -83.74,
}
const ash = { ...elm, name: 'Ash Place', area: 'Downtown', rent_min: 2600, rent_max: 3200, baths_min: null, baths_max: null,
  sqft_min: null, sqft_max: null, laundry: 'some', garage: false, bus_stop_mi: 0.4, lat: 42.3 }
const names = (f) => filterListings([elm, ash], { ...DEFAULTS, ...f }).map((l) => l.name)

test('the published listings have no problems', () => {
  expect(published.length).toBeGreaterThan(0)
  expect(findListingProblems(published)).toEqual([])
})

test('every published listing has its surroundings worked out', () => {
  // If this fails, run `npm run layers`.
  expect(Object.keys(places).sort()).toEqual(published.map((l) => l.name).sort())
})

test('the default filters show every published listing', () => {
  expect(filterListings(published, DEFAULTS)).toHaveLength(published.length)
})

test('each filter keeps only listings that can match', () => {
  expect(names({})).toEqual(['Elm Court', 'Ash Place'])
  expect(names({ tiers: [0] })).toEqual([])
  expect(names({ tiers: [3] })).toEqual(['Ash Place'])
  expect(names({ tiers: [] })).toEqual([])
  for (const f of [{ max: 2500 }, { area: 'West side' }, { baths: 2 }, { sqft: 1000 }, { laundry: true }, { garage: true }, { bus: true }]) {
    expect(names(f), JSON.stringify(f)).toEqual(['Elm Court'])
  }
})

test('tiers split at their starting rents', () => {
  expect([1249, 1499, 1500, 1999, 2000, 2500, 3000].map((rent_min) => tierOf({ rent_min }))).toEqual([0, 0, 1, 1, 2, 3, 3])
})

test('sorting covers every order and puts unknown sizes last', () => {
  const order = (sort, point) => sortListings([elm, ash], sort, point)[0].name
  expect(order('rent')).toBe('Elm Court')
  expect(order('rent_high')).toBe('Ash Place')
  expect(order('cost')).toBe('Elm Court')
  expect(sortListings([{ ...elm, name: 'Cold' }, { ...elm, name: 'Warm', rent_min: 1620, heat_included: true }], 'cost')[0].name).toBe('Warm')
  expect(order('size')).toBe('Elm Court')
  expect(order('bus')).toBe('Elm Court')
  expect(order('distance', { lat: 42.31, lng: -83.74 })).toBe('Ash Place')
  expect(order('distance', null)).toBe('Elm Court')
})

test('a link restores the same filters, and bad values fall back', () => {
  const f = { tiers: [0, 3], max: 2750, area: 'South, near Briarwood', baths: 1.5, sqft: 1000, laundry: true, garage: false, bus: true, sort: 'size' }
  expect(fromParams(new URLSearchParams(toParams(f).toString()))).toEqual(f)
  expect(fromParams(toParams({ ...f, tiers: [] })).tiers).toEqual([])
  expect(toParams(DEFAULTS).size).toBe(0)
  expect(fromParams(new URLSearchParams('max=lots&sort=toString&tiers=9'))).toEqual({ ...DEFAULTS, tiers: [] })
})

test('prices turn old after 30 days and expire after 60', () => {
  expect(priceStatus('2026-12-20', '2027-01-19')).toBe('current')
  expect(priceStatus('2026-12-20', '2027-01-20')).toBe('old')
  expect(priceStatus('2026-12-20', '2027-02-18')).toBe('old')
  expect(priceStatus('2026-12-20', '2027-02-19')).toBe('expired')
})

test('distance is in miles', () => {
  expect(miles({ lat: 42, lng: -83 }, { lat: 43, lng: -83 })).toBeCloseTo(69.1, 1)
})

test('data problems are reported by name', () => {
  expect(findListingProblems([elm])).toEqual([])
  expect(findListingProblems([ash])).toEqual([])
  expect(findListingProblems([elm, elm])).toEqual(['Elm Court: listed twice'])
  for (const change of [{ rent_min: 900 }, { rent_max: 100 }, { lat: 40 }, { price_url: 'javascript:x' }, { price_date: 'today' }, { sqft_min: 1100 }, { beds: '2' }, { required_fees: 0 }, { rent_basis: 'total', required_fees: 50 }, { heat_included: 'yes' }]) {
    expect(findListingProblems([{ ...elm, ...change }]), JSON.stringify(change)).toHaveLength(1)
  }
})
