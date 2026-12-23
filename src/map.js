import { AttributionControl, LngLatBounds, Map, Marker, NavigationControl, setWorkerUrl } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { el } from './dom.js'
import { tierOf } from './listings.js'
import { createOverlays } from './overlays.js'
import { spread } from './spread.js'

// MapLibre looks for its worker beside its own file, which bundling moves.
setWorkerUrl(workerUrl)

/**
 * Draws the map and its pins. `view` is {zoom, lat, lng}, or null to fit every listing.
 * `onClick` returns true when it has used the click itself.
 * `labelOf` gives a pin's text. `clearOf` is a panel in the top left corner that pins shouldn't start under.
 * Throws when the browser can't run the map.
 */
export function createMap({ listings, view, setStatus, labelOf, clearOf, onPick, onClick, onMove }) {
  const bounds = new LngLatBounds()
  listings.forEach((l) => bounds.extend([l.lng, l.lat]))
  const map = new Map({
    container: 'map',
    style: 'https://tiles.openfreemap.org/styles/positron',
    ...(view ? { center: [view.lng, view.lat], zoom: view.zoom } : { bounds }),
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
  // Until someone moves the map, it keeps every listing in view and the link leaves the view out.
  let fitted = !view
  function fit() {
    if (!fitted) return
    const box = map.getContainer()
    const credits = box.querySelector('.maplibregl-ctrl-bottom-right')
    // Beside a tall panel, start to its right. Under a small one, start below it.
    const tall = clearOf.offsetHeight > box.clientHeight / 3
    const padding = {
      top: tall ? 32 : clearOf.offsetHeight + 32, bottom: credits.offsetHeight + 28, right: 60,
      left: tall ? clearOf.offsetLeft + clearOf.offsetWidth + 36 : 36,
    }
    map.fitBounds(bounds, { padding, animate: false })
  }
  map.on('resize', fit)
  map.on('moveend', (e) => {
    if (fitted && !e.originalEvent) return
    fitted = false
    const c = map.getCenter()
    onMove({ zoom: map.getZoom(), lat: c.lat, lng: c.lng })
  })

  const pins = listings.map((l) => {
    const pin = el('button', `pin tier-${tierOf(l)}`)
    pin.type = 'button'
    pin.addEventListener('click', (e) => {
      e.stopPropagation()
      onPick(l.name)
    })
    const stem = el('span', 'stem')
    const box = el('div', 'spot', pin)
    // A stem is its own marker, so that every stem sits under every pin.
    for (const element of [el('div', 'stem-spot', stem), box]) new Marker({ element }).setLngLat([l.lng, l.lat]).addTo(map)
    return { listing: l, pin, stem, box }
  })

  /** Moves crowded pins apart. A stem joins each moved pin to its real spot. */
  function spreadPins() {
    const shown = pins.filter((p) => !p.box.hidden)
    const boxes = shown.map(({ listing, pin }) => {
      const { x, y } = map.project([listing.lng, listing.lat])
      return { x, y, w: pin.offsetWidth, h: pin.offsetHeight }
    })
    spread(boxes).forEach(({ dx, dy }, i) => {
      const { pin, stem } = shown[i]
      pin.style.translate = `calc(-50% + ${dx}px) calc(-50% + ${dy}px)`
      const far = Math.hypot(dx, dy)
      stem.hidden = far < 4
      stem.style.width = `${far}px`
      stem.style.rotate = `${Math.atan2(dy, dx)}rad`
    })
  }
  map.on('zoomend', spreadPins)

  let pointMarker = null
  return {
    overlays,
    fit,
    show(visible, selected, saved) {
      const names = new Set(visible.map((l) => l.name))
      for (const { listing, pin, stem, box } of pins) {
        const star = saved.has(listing.name)
        box.hidden = !names.has(listing.name)
        if (box.hidden) stem.hidden = true
        box.classList.toggle('chosen', listing.name === selected)
        pin.textContent = `${star ? '★ ' : ''}${labelOf(listing)}`
        pin.title = listing.name
        pin.setAttribute('aria-pressed', String(listing.name === selected))
        pin.setAttribute('aria-label', `${listing.name}, ${labelOf(listing)}${star ? ', saved' : ''}`)
      }
      spreadPins()
    },
    reveal(listing) {
      if (map.getBounds().contains([listing.lng, listing.lat])) return
      fitted = false
      map.panTo([listing.lng, listing.lat])
    },
    /** Moves a pin up when the card at the bottom would cover it. */
    liftAbove(listing, card) {
      const limit = map.getContainer().clientHeight - card.offsetHeight - 80
      const { x, y } = map.project([listing.lng, listing.lat])
      if (!card.offsetHeight || y <= limit || x < card.offsetLeft - 40) return
      fitted = false
      map.panBy([0, y - limit])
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
