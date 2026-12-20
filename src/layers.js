import { PATH_GROUPS, ZONING_GROUPS } from './groups.js'

const CITY = '<a href="https://data.a2gov.org/" rel="noopener">City of Ann Arbor</a>'
const THERIDE = 'Transit scheduling, geographic, and real-time data provided by permission of AAATA/TheRide'

const byGroup = (groups) => ['match', ['get', 'group'], ...groups.flatMap((g) => [g.id, g.color]), '#888888']
const area = (color, opacity = 0.25) => [
  { type: 'fill', paint: { 'fill-color': color, 'fill-opacity': opacity } },
  { type: 'line', paint: { 'line-color': color, 'line-width': 1.2 } },
]

/**
 * The map's layers, in panel order. `level` sets drawing order, low first.
 * `about` turns a clicked shape's properties into text. `key` is a color key shown while the layer is on.
 */
export const LAYERS = [
  {
    id: 'bus-routes', group: 'Getting around', label: 'Bus routes', color: '#993399', on: true, level: 8, credit: THERIDE,
    styles: [
      { type: 'line', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 2, 15, 5], 'line-opacity': 0.75 } },
    ],
    about: (p) => `Line ${p.line}: ${p.name}`,
  },
  {
    id: 'bus-stops', group: 'Getting around', label: 'Bus stops', color: '#14110f', level: 9, credit: THERIDE,
    styles: [{ type: 'circle', paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 11, 1.5, 15, 6], 'circle-color': '#ffffff', 'circle-stroke-color': '#14110f', 'circle-stroke-width': 1.5 } }],
    about: (p) => `Stop: ${p.name} (lines ${p.lines})`,
  },
  {
    id: 'paths', group: 'Getting around', label: 'Bike and walking paths', color: '#2f7d32', level: 7, credit: CITY, key: PATH_GROUPS,
    styles: [{ type: 'line', paint: { 'line-color': byGroup(PATH_GROUPS), 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 1.2, 15, 3] } }],
    about: (p) => PATH_GROUPS.find((g) => g.id === p.group).label,
  },
  { id: 'shops', group: 'Places', label: 'Shopping', color: '#7a3b00', level: 10, labels: (p) => p.chain },
  { id: 'parks', group: 'Places', label: 'Parks', color: '#3f8f3a', on: true, level: 2, credit: CITY, styles: area('#3f8f3a'), about: (p) => p.name },
  { id: 'schools', group: 'Places', label: 'Public schools', color: '#c2640c', level: 4, credit: CITY, styles: area('#c2640c', 0.4), about: (p) => p.name },
  { id: 'university', group: 'Places', label: 'University land', color: '#00538a', level: 3, credit: CITY, styles: area('#00538a'), about: (p) => p.name },
  { id: 'boundary', group: 'City', label: 'City limits', color: '#5b6170', on: true, level: 6, credit: CITY, styles: [{ type: 'line', paint: { 'line-color': '#5b6170', 'line-width': 1.5, 'line-dasharray': [4, 2] } }] },
  { id: 'neighborhoods', group: 'City', label: 'Neighborhoods', color: '#8a4fa3', level: 5, credit: CITY, styles: area('#8a4fa3', 0.08), about: (p) => `Neighborhood: ${p.name}` },
  { id: 'downtown', group: 'City', label: 'Downtown district', color: '#b4237a', level: 5, credit: CITY, styles: area('#b4237a', 0.12), about: () => 'Downtown district' },
  { id: 'historic', group: 'City', label: 'Historic districts', color: '#8b5a2b', level: 5, credit: CITY, styles: area('#8b5a2b'), about: (p) => p.name },
  { id: 'zoning', group: 'City', label: 'Zoning', color: '#e08a3c', level: 1, credit: CITY, key: ZONING_GROUPS, styles: area(byGroup(ZONING_GROUPS), 0.45), about: (p) => `Zoning ${p.code}: ${ZONING_GROUPS.find((g) => g.id === p.group).label}` },
  { id: 'floodplain', group: 'Flooding', label: 'Floodplain', color: '#3d8fd1', level: 3, credit: CITY, styles: area('#3d8fd1', 0.35), about: () => 'Floodplain' },
  { id: 'floodway', group: 'Flooding', label: 'Floodway (main flood channel)', color: '#0b3d91', level: 4, credit: CITY, styles: area('#0b3d91', 0.4), about: () => 'Floodway' },
]

const defaults = LAYERS.filter((l) => l.on).map((l) => l.id)

/** Layer ids for the link: null when they're the defaults. */
export const layersToParam = (on) => {
  const ids = LAYERS.map((l) => l.id).filter((id) => on.has(id))
  return ids.join() === defaults.join() ? null : ids.join() || 'none'
}

export const layersFromParam = (text) =>
  new Set(text === null ? defaults : LAYERS.map((l) => l.id).filter((id) => text.split(',').includes(id)))
