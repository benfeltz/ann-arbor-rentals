import raw from '../data/listings.geojson?raw'
import companies from '../data/companies.json'
import places from '../data/places.json'
import { el, link } from './dom.js'
import {
  DEFAULTS, TIERS, filterListings, fromGeoJSON, fromParams, miles, priceStatus, sortListings, tierOf, toParams,
} from './listings.js'
import { createLayerPanel } from './layer-panel.js'
import { layersFromParam, layersToParam } from './layers.js'
import { createMap } from './map.js'

const POINT_KEY = 'my-point'
const $ = (id) => document.getElementById(id)
const form = $('filters')
const listings = fromGeoJSON(JSON.parse(raw)).map((l) => ({ ...l, ...places[l.name] }))
const companyOf = new Map(companies.map((c) => [c.property, c]))
const today = new Date().toLocaleDateString('en-CA')

const params = new URLSearchParams(location.search)
let filters = fromParams(params)
let selected = listings.some((l) => l.name === params.get('building')) ? params.get('building') : null
let view = readView(params.get('map'))
let point = readPoint()
let picking = false
let busLine = params.get('line') ?? ''
const layersOn = layersFromParam(params.get('layers'))
let map = null

function readView(text) {
  const parts = (text ?? '').split('/').map(Number)
  if (parts.length !== 3 || !parts.every(Number.isFinite)) return null
  const [zoom, lat, lng] = parts
  return Math.abs(lat) <= 85 && Math.abs(lng) <= 180 ? { zoom, lat, lng } : null
}

// The personal point stays in this browser. It is never put in the link.
function readPoint() {
  try {
    const p = JSON.parse(localStorage.getItem(POINT_KEY))
    return Number.isFinite(p?.lat) && Number.isFinite(p?.lng) ? p : null
  } catch {
    return null
  }
}

function savePoint(next) {
  point = next
  try {
    if (point) localStorage.setItem(POINT_KEY, JSON.stringify(point))
    else localStorage.removeItem(POINT_KEY)
  } catch { /* Storage is off: the point lasts until the page closes. */ }
  map?.setPoint(point)
}

const money = (n) => `$${n.toLocaleString('en-US')}`
const range = (min, max, format) => (min === max ? format(min) : `${format(min)} to ${format(max)}`)
const day = (iso) => new Date(`${iso}T12:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const LAUNDRY = { yes: 'In unit', no: 'Shared', some: 'In some units', unknown: 'Not listed' }

function rentLines(l) {
  const status = priceStatus(l.price_date, today)
  if (status === 'expired') return [el('p', 'rent', 'Rent out of date'), el('p', 'warn', `Last seen ${day(l.price_date)}. Check with the building.`)]
  const lines = [
    el('p', 'rent', range(l.rent_min, l.rent_max, money)),
    el('p', 'meta', `${l.rent_basis === 'total' ? 'Includes required fees' : 'Base rent, fees extra'} · as of ${day(l.price_date)}`),
  ]
  if (status === 'old') lines.push(el('p', 'warn', 'This price is over 30 days old.'))
  return lines
}

function card(l) {
  const name = el('button', 'name', l.name)
  name.type = 'button'
  name.setAttribute('aria-pressed', String(l.name === selected))
  name.addEventListener('click', () => {
    pick(l.name)
    if (selected) map?.reveal(l)
  })

  const facts = el('dl')
  const fact = (term, text) => text && facts.append(el('dt', '', term), el('dd', '', text))
  const number = (n) => n.toLocaleString('en-US')
  fact('Size', l.sqft_min ? `${range(l.sqft_min, l.sqft_max, number)} sq ft` : 'Not listed')
  fact('Baths', l.baths_min ? range(l.baths_min, l.baths_max, number) : 'Not listed')
  fact('Laundry', LAUNDRY[l.laundry])
  fact('Parking', l.parking)
  fact('Available', l.availability)
  fact('Area', l.in_city ? l.neighborhood : 'Outside city limits')
  fact('Bus', `${l.bus_stop_mi} mi to ${l.bus_stop}${l.bus_lines.length ? ` · lines ${l.bus_lines.join(', ')}` : ''}`)
  fact('Park', `${l.park_mi} mi to ${l.park}`)
  fact('Shopping', Object.entries(l.shops_mi).map(([shop, mi]) => `${shop} ${mi} mi`).join(' · '))
  fact('Flooding', l.in_floodplain && 'The pin is in a mapped floodplain')
  fact('Offer', l.special)

  const company = companyOf.get(l.name)
  const links = el('div', 'links', link(l.price_url, `Price source: ${l.price_source}`))
  const own = company?.floorplans_url ?? company?.site_url
  if (own && own !== l.price_url) links.append(link(own, 'Building site'))

  const where = [l.area, l.address.replace(/, Ann Arbor, MI$/, ''), point && `${miles(l, point).toFixed(1)} mi from my point`]
  const item = el('li', `card tier-${tierOf(l)}`, el('h2', '', name), el('p', 'meta', where.filter(Boolean).join(' · ')), ...rentLines(l), facts)
  if (l.notes) item.append(el('p', '', l.notes))
  item.append(links)
  item.dataset.name = l.name
  return item
}

function pick(name) {
  selected = selected === name ? null : name
  render()
}

function render() {
  const visible = sortListings(filterListings(listings, filters), filters.sort, point)
  $('count').textContent = `${visible.length} of ${listings.length} buildings`
  $('max-text').textContent = money(filters.max)
  $('reset').hidden = toParams({ ...filters, sort: DEFAULTS.sort }).size === 0
  $('clear-point').hidden = !point
  $('set-point').textContent = picking ? 'Cancel' : point ? 'Move my point' : 'Set my point'
  form.elements.sort.querySelector('[value=distance]').disabled = !point
  if (picking) $('point-help').textContent = 'Click the map to place your point. It’s saved only in this browser.'
  else $('point-help').textContent = ''

  const focused = document.activeElement?.closest?.('.card')?.dataset.name
  $('listings').replaceChildren(...(visible.length ? visible.map(card) : [el('li', 'empty', 'No buildings match these filters.')]))
  if (focused) cardFor(focused)?.querySelector('.name').focus({ preventScroll: true })
  map?.show(visible, selected)
  map?.setPicking(picking)
  saveLink()
}

const cardFor = (name) => [...$('listings').children].find((c) => c.dataset.name === name)

function saveLink() {
  const p = toParams(filters)
  // The distance sort means nothing to anyone without the point.
  if (filters.sort === 'distance') p.delete('sort')
  if (selected) p.set('building', selected)
  const layers = layersToParam(layersOn)
  if (layers) p.set('layers', layers)
  if (busLine) p.set('line', busLine)
  if (view) p.set('map', `${view.zoom.toFixed(2)}/${view.lat.toFixed(4)}/${view.lng.toFixed(4)}`)
  history.replaceState(null, '', p.size ? `?${p}` : location.pathname)
}

function startLayers(overlays) {
  const setBusLines = createLayerPanel($('layer-list'), {
    on: layersOn,
    busLine,
    async onToggle(id, on) {
      layersOn[on ? 'add' : 'delete'](id)
      saveLink()
      if (!on) return overlays.hide(id)
      await overlays.show(id)
      if (id === 'bus-routes') listBusLines(await overlays.load(id))
    },
    onBusLine(line) {
      busLine = line
      overlays.setBusLine(line)
      saveLink()
    },
  })
  let listed = false
  function listBusLines(data) {
    if (listed) return
    listed = true
    const routes = data.features.map((f) => f.properties)
    if (!routes.some((r) => r.line === busLine)) busLine = ''
    setBusLines(routes)
    overlays.setBusLine(busLine)
    saveLink()
  }
  $('layers').open = matchMedia('(min-width: 801px)').matches
}

function fillForm() {
  for (const key of ['max', 'area', 'baths', 'sqft', 'sort']) form.elements[key].value = String(filters[key])
  for (const key of ['laundry', 'garage', 'bus']) form.elements[key].checked = filters[key]
  for (const box of form.querySelectorAll('[name=tier]')) box.checked = filters.tiers.includes(Number(box.value))
}

function readForm() {
  const e = form.elements
  filters = {
    tiers: [...form.querySelectorAll('[name=tier]:checked')].map((box) => Number(box.value)),
    max: Number(e.max.value), area: e.area.value, baths: Number(e.baths.value), sqft: Number(e.sqft.value),
    laundry: e.laundry.checked, garage: e.garage.checked, bus: e.bus.checked, sort: e.sort.value,
  }
}

for (const t of TIERS) {
  const box = el('input')
  Object.assign(box, { type: 'checkbox', name: 'tier', value: t.id })
  $('tiers').append(el('label', '', box, el('span', `dot tier-${t.id}`), t.label))
  $('legend').append(el('li', '', el('span', `dot tier-${t.id}`), t.label))
}
for (const area of [...new Set(listings.map((l) => l.area))].sort()) form.elements.area.append(new Option(area, area))
if (!listings.some((l) => l.area === filters.area)) filters.area = ''
if (filters.sort === 'distance' && !point) filters.sort = DEFAULTS.sort

form.addEventListener('submit', (e) => e.preventDefault())
form.addEventListener('input', () => {
  readForm()
  render()
})
$('reset').addEventListener('click', () => {
  filters = { ...DEFAULTS, sort: filters.sort }
  fillForm()
  render()
})
$('set-point').addEventListener('click', () => {
  picking = !picking
  render()
})
$('clear-point').addEventListener('click', () => {
  savePoint(null)
  if (filters.sort === 'distance') filters.sort = DEFAULTS.sort
  fillForm()
  render()
})

fillForm()
$('more').open = toParams({ ...filters, sort: DEFAULTS.sort }).size > 0
const setStatus = (text) => { $('map-status').textContent = text }
try {
  map = createMap({
    listings, view, setStatus,
    onPick(name) {
      pick(name)
      if (selected) cardFor(name)?.scrollIntoView({ block: 'nearest' })
    },
    onClick(at) {
      if (!picking) return false
      picking = false
      savePoint(at)
      render()
      return true
    },
    onMove(next) {
      view = next
      saveLink()
    },
  })
  map.setPoint(point)
  startLayers(map.overlays)
} catch (err) {
  console.error(err)
  setStatus('This browser couldn’t start the map. The list still works.')
  $('set-point').disabled = true
  $('layers').hidden = true
}
render()
if (selected) cardFor(selected)?.scrollIntoView({ block: 'nearest' })
