import { execFileSync } from 'node:child_process'

/** Rows of a CSV as objects keyed by its header. Handles quoted fields. */
export function parseCsv(text) {
  const rows = []
  for (const line of text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    if (!line) continue
    rows.push(line.includes('"')
      ? [...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map((m) => m[1]?.replaceAll('""', '"') ?? m[2])
      : line.split(','))
  }
  const [header, ...body] = rows
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])))
}

/** Reads one table from a GTFS zip. */
export const readTable = (zip, name) =>
  parseCsv(execFileSync('unzip', ['-p', zip, `${name}.txt`], { encoding: 'utf8', maxBuffer: 1 << 28 }))

const tidy = (name) => (name === name.toUpperCase() ? name.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase()) : name)

/** Bus lines and the stops they serve, as GeoJSON. */
export function transit({ routes, trips, stops, stopTimes, shapes }) {
  const points = Map.groupBy(shapes, (s) => s.shape_id)
  const line = (id) => points.get(id)
    .toSorted((a, b) => a.shape_pt_sequence - b.shape_pt_sequence)
    .map((s) => [Number(s.shape_pt_lon), Number(s.shape_pt_lat)])
  const byRoute = Map.groupBy(trips, (t) => t.route_id)
  const order = (a, b) => a.route_short_name.localeCompare(b.route_short_name, 'en', { numeric: true })

  const lines = routes.filter((r) => byRoute.has(r.route_id)).sort(order).map((r) => ({
    type: 'Feature',
    properties: { line: r.route_short_name, name: tidy(r.route_long_name), color: `#${r.route_color || '444444'}` },
    geometry: { type: 'MultiLineString', coordinates: [...new Set(byRoute.get(r.route_id).map((t) => t.shape_id))].map(line) },
  }))

  const lineOfRoute = new Map(routes.map((r) => [r.route_id, r.route_short_name]))
  const lineOfTrip = new Map(trips.map((t) => [t.trip_id, lineOfRoute.get(t.route_id)]))
  const served = new Map()
  for (const t of stopTimes) {
    if (!served.has(t.stop_id)) served.set(t.stop_id, new Set())
    served.get(t.stop_id).add(lineOfTrip.get(t.trip_id))
  }
  const stopPoints = stops.filter((s) => served.has(s.stop_id)).map((s) => ({
    type: 'Feature',
    properties: {
      name: s.stop_name,
      lines: [...served.get(s.stop_id)].sort((a, b) => a.localeCompare(b, 'en', { numeric: true })),
    },
    geometry: { type: 'Point', coordinates: [Number(s.stop_lon), Number(s.stop_lat)] },
  }))
  return {
    routes: { type: 'FeatureCollection', features: lines },
    stops: { type: 'FeatureCollection', features: stopPoints },
  }
}
