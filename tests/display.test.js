import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import places from '../data/places.json'
import { compareRows } from '../src/compare.js'
import { facts, pinLabel, rentText, summaryLine } from '../src/describe.js'
import { fromGeoJSON } from '../src/listings.js'
import { spread } from '../src/spread.js'

const listings = fromGeoJSON(JSON.parse(readFileSync('data/listings.geojson', 'utf8'))).map((l) => ({ ...l, ...places[l.name] }))
const today = '2026-12-22'

test('every building can be described', () => {
  for (const l of listings) {
    const text = [summaryLine(l), ...facts(l, { lat: 42.28, lng: -83.74 }).map(([, t]) => t ?? '')].join('\n')
    expect(text, l.name).not.toMatch(/undefined|null|NaN/)
  }
})

test('an out-of-date rent is never shown', () => {
  const l = { ...listings[0], rent_min: 1595, price_date: '2026-10-01' }
  expect(pinLabel(l, today)).toBe('Ask')
  expect(rentText(l, today)).toMatchObject({ rent: 'Rent out of date', cost: null })
  expect(pinLabel({ ...l, price_date: today }, today)).toBe('$1.6k')
})

test('comparing leaves out rows nobody has', () => {
  const pair = listings.slice(0, 2).map((l) => ({ ...l, heat_included: false, special: null }))
  const terms = (options) => compareRows(pair, { today, point: null, noteOf: () => '', ...options }).map(([t]) => t)
  expect(terms()).toContain('Rent')
  for (const t of ['Heat', 'Offer', 'My point', 'My note']) expect(terms()).not.toContain(t)
  expect(terms({ point: { lat: 42.28, lng: -83.74 }, noteOf: () => 'quiet' })).toEqual(expect.arrayContaining(['My point', 'My note']))
  expect(compareRows([], { today })).toEqual([])
})

test('crowded pins end up apart, and lone pins stay put', () => {
  const box = (x, y) => ({ x, y, w: 44, h: 22 })
  const boxes = [box(0, 0), box(0, 0), box(6, 3), box(20, 10), box(500, 500)]
  const moved = spread(boxes).map(({ dx, dy }, i) => ({ x: boxes[i].x + dx, y: boxes[i].y + dy }))
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
    expect(Math.abs(moved[i].x - moved[j].x) > 43.9 || Math.abs(moved[i].y - moved[j].y) > 21.9, `${i} and ${j}`).toBe(true)
  }
  expect(moved[4]).toEqual({ x: 500, y: 500 })
})
