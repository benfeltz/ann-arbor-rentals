import { Marker, Popup } from 'maplibre-gl'
import { el } from './dom.js'
import { LAYERS } from './layers.js'

const byId = new Map(LAYERS.map((l) => [l.id, l]))

/** Switchable data layers. Each file is downloaded the first time its layer is shown. */
export function createOverlays(map) {
  const files = new Map()
  const wanted = new Set()
  const labels = new Map()
  let busLine = ''
  let ready = false

  const styleIds = (l) => (l.styles ?? []).map((_, i) => `${l.id}-${i}`)

  function load(id) {
    if (!files.has(id)) {
      const file = fetch(`./layers/${id}.geojson`).then((r) => {
        if (!r.ok) throw new Error(`${id}: ${r.status}`)
        return r.json()
      })
      file.catch(() => files.delete(id))
      files.set(id, file)
    }
    return files.get(id)
  }

  /** The map layer this one must sit under: the next level up, or the place names. */
  function above(l) {
    const higher = LAYERS.filter((o) => o.level > l.level).sort((a, b) => a.level - b.level)
      .flatMap(styleIds).find((id) => map.getLayer(id))
    return higher ?? map.getStyle().layers.find((s) => s.type === 'symbol')?.id
  }

  function drawLabels(l, data) {
    if (!labels.has(l.id)) {
      labels.set(l.id, data.features.map((f) => {
        const label = el('div', 'shop', l.labels(f.properties))
        label.title = [f.properties.name, f.properties.address].filter(Boolean).join(', ')
        return new Marker({ element: label }).setLngLat(f.geometry.coordinates)
      }))
    }
    labels.get(l.id).forEach((m) => m.addTo(map))
  }

  function draw(l, data) {
    if (l.labels) return drawLabels(l, data)
    if (!map.getSource(l.id)) map.addSource(l.id, { type: 'geojson', data, attribution: l.credit })
    const before = above(l)
    l.styles.forEach((style, i) => {
      if (!map.getLayer(`${l.id}-${i}`)) map.addLayer({ ...style, id: `${l.id}-${i}`, source: l.id }, before)
    })
    filterLine()
  }

  function erase(l) {
    labels.get(l.id)?.forEach((m) => m.remove())
    styleIds(l).forEach((id) => map.getLayer(id) && map.removeLayer(id))
    // Removing the source also removes its credit.
    if (map.getSource(l.id)) map.removeSource(l.id)
  }

  /** Narrows the routes and stops to the chosen line. */
  function filterLine() {
    const filters = {
      'bus-routes-0': ['==', ['get', 'line'], busLine],
      // Stops list their lines as "22, 23", so match whole entries.
      'bus-stops-0': ['in', `, ${busLine},`, ['concat', ', ', ['get', 'lines'], ',']],
    }
    for (const [id, filter] of Object.entries(filters)) {
      if (map.getLayer(id)) map.setFilter(id, busLine ? filter : null)
    }
  }

  async function show(id) {
    wanted.add(id)
    const data = await load(id)
    if (ready && wanted.has(id)) draw(byId.get(id), data)
  }

  return {
    load,
    show,
    hide(id) {
      wanted.delete(id)
      if (ready) erase(byId.get(id))
    },
    setBusLine(line) {
      busLine = line
      if (ready) filterLine()
    },
    /** Call whenever the background style is ready or has been replaced. */
    start() {
      ready = true
      return Promise.allSettled([...wanted].map(show))
    },
    /** Opens a popup describing the shapes under a click. */
    describe(e) {
      const ids = [...wanted].flatMap((id) => styleIds(byId.get(id))).filter((id) => map.getLayer(id))
      if (!ids.length) return
      const { x, y } = e.point
      const found = map.queryRenderedFeatures([[x - 5, y - 5], [x + 5, y + 5]], { layers: ids })
      const lines = [...new Set(found.map((f) => byId.get(f.source).about?.(f.properties)).filter(Boolean))]
      if (!lines.length) return
      const list = el('ul', 'popup', ...lines.slice(0, 8).map((t) => el('li', '', t)))
      if (lines.length > 8) list.append(el('li', '', `and ${lines.length - 8} more`))
      new Popup({ maxWidth: '280px' }).setLngLat(e.lngLat).setDOMContent(list).addTo(map)
    },
  }
}
