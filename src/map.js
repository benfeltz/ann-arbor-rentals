import { AttributionControl, Map, NavigationControl, setWorkerUrl } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'

// MapLibre looks for its worker beside its own file, which bundling moves.
setWorkerUrl(workerUrl)

const status = document.getElementById('map-status')

try {
  const map = new Map({
    container: 'map',
    style: 'https://tiles.openfreemap.org/styles/positron',
    center: [-83.7485, 42.2785],
    zoom: 11.5,
    attributionControl: false,
  })
  map.addControl(new NavigationControl({ showCompass: false }), 'top-right')
  map.addControl(new AttributionControl({ compact: false }))
  map.once('load', () => { status.textContent = '' })
  map.on('error', (e) => {
    console.error(e.error)
    if (!map.isStyleLoaded()) status.textContent = 'The background map couldn’t load. Try again later.'
  })
} catch (err) {
  console.error(err)
  status.textContent = 'This browser couldn’t start the map.'
}
