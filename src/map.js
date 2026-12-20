import { AttributionControl, LngLatBounds, Map, Marker, NavigationControl, setWorkerUrl } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { el } from './dom.js'
import { tierOf } from './listings.js'
import { createOverlays } from './overlays.js'

// MapLibre looks for its worker beside its own file, which bundling moves.
setWorkerUrl(workerUrl)

/**
 * Draws the map and its pins. `view` is {zoom, lat, lng}, or null to fit every listing.
 * `onClick` returns true when it has used the click itself.
 * Throws when the browser can't run the map.
 */
export function createMap({ listings, view, setStatus, onPick, onClick, onMove }) {
  const bounds = new LngLatBounds()
  listings.forEach((l) => bounds.extend([l.lng, l.lat]))
  const map = new Map({
    container: 'map',
    style: 'https://tiles.openfreemap.org/styles/positron',
    ...(view ? { center: [view.lng, view.lat], zoom: view.zoom } : { bounds, fitBoundsOptions: { padding: 40 } }),
    attributionControl: false,
  })
  map.addControl(new NavigationControl({ showCompass: false }), 'top-right')
  map.addControl(new AttributionControl({ compact: true }))
  const overlays = createOverlays(map)
  let background = 'loading'
  map.on('style.load', () => {
    if (background === 'loading') {
      background = 'ready'
      setStatus('')
    }
    overlays.start()
  })
  map.on('error', (e) => {
    console.error(e.error)
    if (background !== 'loading') return
    // Without a style nothing can be drawn, so fall back to a plain one for the data layers.
    background = 'failed'
    setStatus('The background map couldn’t load. The pins, layers and list still work.')
    map.setStyle({ version: 8, sources: {}, layers: [{ id: 'plain', type: 'background', paint: { 'background-color': '#f2f0eb' } }] })
  })
  map.on('click', (e) => onClick({ lat: e.lngLat.lat, lng: e.lngLat.lng }) || overlays.describe(e))
  map.on('moveend', () => {
    const c = map.getCenter()
    onMove({ zoom: map.getZoom(), lat: c.lat, lng: c.lng })
  })

  const pins = listings.map((l) => {
    const pin = el('button', `pin tier-${tierOf(l)}`)
    pin.type = 'button'
    pin.title = l.name
    pin.addEventListener('click', (e) => {
      e.stopPropagation()
      onPick(l.name)
    })
    new Marker({ element: pin }).setLngLat([l.lng, l.lat]).addTo(map)
    return { listing: l, pin }
  })

  let pointMarker = null
  return {
    overlays,
    show(visible, selected, saved) {
      const names = new Set(visible.map((l) => l.name))
      for (const { listing, pin } of pins) {
        pin.hidden = !names.has(listing.name)
        pin.setAttribute('aria-pressed', String(listing.name === selected))
        pin.classList.toggle('saved', saved.has(listing.name))
        pin.setAttribute('aria-label', saved.has(listing.name) ? `${listing.name}, saved` : listing.name)
      }
    },
    reveal(listing) {
      if (!map.getBounds().contains([listing.lng, listing.lat])) map.panTo([listing.lng, listing.lat])
    },
    setPoint(point) {
      pointMarker?.remove()
      pointMarker = point && new Marker({ element: el('div', 'my-point', 'My point') }).setLngLat([point.lng, point.lat]).addTo(map)
    },
    setPicking(on) {
      map.getCanvas().style.cursor = on ? 'crosshair' : ''
    },
  }
}
