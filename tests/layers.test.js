import { existsSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { contains, milesBetween, milesToArea } from '../scripts/geo.js'
import { parseCsv, transit } from '../scripts/gtfs.js'
import { LAYERS, layersFromParam, layersToParam } from '../src/layers.js'

const square = { type: 'Polygon', coordinates: [[[0, 0], [2, 0], [2, 2], [0, 2], [0, 0]], [[0.5, 0.5], [1, 0.5], [1, 1], [0.5, 1], [0.5, 0.5]]] }

test('every layer has a published file whose shapes can be described', () => {
  for (const l of LAYERS) {
    const file = `public/layers/${l.id}.geojson`
    expect(existsSync(file), file).toBe(true)
    const { features } = JSON.parse(readFileSync(file, 'utf8'))
    expect(features.length, file).toBeGreaterThan(0)
    const text = l.labels ?? l.about
    if (text) for (const f of features) expect(text(f.properties), file).not.toMatch(/undefined|null|^$/)
  }
})

test('a link keeps the chosen layers', () => {
  expect(layersToParam(layersFromParam(null))).toBe(null)
  expect(layersFromParam('none').size).toBe(0)
  expect(layersToParam(new Set())).toBe('none')
  expect(layersToParam(layersFromParam('zoning,bus-stops,nonsense'))).toBe('bus-stops,zoning')
})

test('points are tested against shapes and their holes', () => {
  expect(contains(square, [1.5, 1.5])).toBe(true)
  expect(contains(square, [0.75, 0.75])).toBe(false)
  expect(contains(square, [3, 1])).toBe(false)
  expect(milesToArea(square, [1.5, 1.5])).toBe(0)
  expect(milesToArea(square, [1, 3])).toBeCloseTo(69.09, 1)
  expect(milesBetween([0, 0], [0, 1])).toBeCloseTo(69.09, 1)
})

test('CSV fields can be quoted, empty or hold commas', () => {
  expect(parseCsv('\uFEFFa,b,c\r\n1,"x, ""y""",\r\n,2,3\r\n')).toEqual([{ a: '1', b: 'x, "y"', c: '' }, { a: '', b: '2', c: '3' }])
})

test('bus lines get their shapes in order, and stops get the lines that serve them', () => {
  const { routes, stops } = transit({
    routes: [{ route_id: 'r', route_short_name: '6', route_long_name: 'ELLSWORTH - STATE', route_color: 'cc3399' }, { route_id: 'x', route_short_name: '9' }],
    trips: [{ trip_id: 't', route_id: 'r', shape_id: 's' }, { trip_id: 'u', route_id: 'r', shape_id: 's' }],
    shapes: [{ shape_id: 's', shape_pt_sequence: '10', shape_pt_lon: '2', shape_pt_lat: '2' }, { shape_id: 's', shape_pt_sequence: '9', shape_pt_lon: '1', shape_pt_lat: '1' }],
    stops: [{ stop_id: 'a', stop_name: 'A', stop_lon: '1', stop_lat: '1' }, { stop_id: 'unused', stop_name: 'U', stop_lon: '1', stop_lat: '1' }],
    stopTimes: [{ trip_id: 't', stop_id: 'a' }],
  })
  expect(routes.features).toHaveLength(1)
  expect(routes.features[0].properties).toEqual({ line: '6', name: 'Ellsworth - State', color: '#cc3399' })
  expect(routes.features[0].geometry.coordinates).toEqual([[[1, 1], [2, 2]]])
  expect(stops.features.map((s) => s.properties)).toEqual([{ name: 'A', lines: ['6'] }])
})
