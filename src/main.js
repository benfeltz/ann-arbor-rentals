import raw from '../data/listings.geojson?raw'
import companies from '../data/companies.json'
import places from '../data/places.json'
import { card } from './card.js'
import { compareTable } from './compare.js'
import { money, pinLabel } from './describe.js'
import { el } from './dom.js'
import {
  DEFAULTS, TIERS, filterListings, fromGeoJSON, fromParams, sortListings, toParams,
} from './listings.js'
import { createLayerPanel } from './layer-panel.js'
import { layersFromParam, layersToParam } from './layers.js'
import { createMap } from './map.js'
import { inView, parseShortlist, update } from './shortlist.js'

const POINT_KEY = 'my-point'
const SHORTLIST_KEY = 'shortlist'
const LIST_KEY = 'list-hidden'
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
let shortlist = readShortlist()
let show = 'open'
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

function readShortlist() {
  try {
    return parseShortlist(localStorage.getItem(SHORTLIST_KEY))
  } catch {
    return {}
  }
}

function changeShortlist(name, change) {
  // Start from what's stored, so another open tab's changes aren't lost.
  const stored = readShortlist()
  shortlist = update(Object.keys(stored).length ? stored : shortlist, name, change)
  try {
    localStorage.setItem(SHORTLIST_KEY, JSON.stringify(shortlist))
    $('save-warning').textContent = ''
  } catch {
    $('save-warning').textContent = 'This browser isn’t storing data, so your shortlist will be lost when you close the page.'
  }
}

const noteOf = (name) => shortlist[name]?.note ?? ''

function cardOptions(l) {
  const company = companyOf.get(l.name)
  return {
    today, point,
    mark: shortlist[l.name]?.mark ?? null,
    note: noteOf(l.name),
    ownSite: company?.floorplans_url ?? company?.site_url,
    onMark(name, mark) {
      changeShortlist(name, { mark })
      render()
    },
    onNote: (name, note) => changeShortlist(name, { note }),
  }
}

const listCard = (l) => card(l, {
  ...cardOptions(l),
  open: l.name === selected,
  onName(name) {
    pick(name)
    if (!selected) return
    map?.reveal(l)
    showCard(name)
  },
})

/** On a phone, or with the list hidden, the chosen building's card sits over the map. */
function renderPeek(l) {
  const action = document.activeElement?.closest?.('#peek') && document.activeElement.dataset.action
  if (!l) return $('peek').replaceChildren()
  const close = el('button', 'close', '×')
  close.type = 'button'
  close.setAttribute('aria-label', 'Close')
  close.addEventListener('click', () => pick(l.name))
  $('peek').replaceChildren(card(l, {
    ...cardOptions(l),
    onName(name) {
      setScreen('list')
      setListHidden(false)
      showCard(name)
      cardFor(name)?.querySelector('.name').focus({ preventScroll: true })
    },
  }), close)
  if (action) $('peek').querySelector(`[data-action=${action}]`)?.focus()
}

function renderCompare() {
  const saved = sortListings(inView(listings, shortlist, 'saved'), filters.sort, point)
  $('compare-help').textContent = saved.length < 2 ? 'Save two or more buildings to see them side by side.'
    : point ? '' : 'To add distances, close this and set your point.'
  $('compare-table').replaceChildren(...(saved.length ? [compareTable(saved, {
    today, point, noteOf,
    onRemove(name) {
      changeShortlist(name, { mark: null })
      render()
      $('compare-close').focus()
    },
  })] : []))
}

/** Phones show the list or the map, one at a time. Wider screens show both. */
function setScreen(screen) {
  document.body.dataset.screen = screen
  for (const b of $('screens').children) b.setAttribute('aria-pressed', String(b.value === screen))
}

function pick(name) {
  selected = selected === name ? null : name
  render()
}

function render() {
  const visible = sortListings(filterListings(inView(listings, shortlist, show), filters), filters.sort, point)
  const marked = (mark) => inView(listings, shortlist, mark).length
  $('count').textContent = `${visible.length} of ${listings.length} buildings`
  for (const [value, label] of [['saved', 'Saved'], ['ruled_out', 'Ruled out']]) {
    form.elements.show.querySelector(`[value=${value}]`).textContent = `${label} (${marked(value)})`
  }
  $('max-text').textContent = money(filters.max)
  $('reset').hidden = toParams({ ...filters, sort: DEFAULTS.sort }).size === 0
  $('clear-point').hidden = !point
  $('set-point').textContent = picking ? 'Cancel' : point ? 'Move my point' : 'Set my point'
  form.elements.sort.querySelector('[value=distance]').disabled = !point
  $('point-help').textContent = picking ? 'Choose a spot on the map for your point. It’s saved only in this browser.' : ''
  $('compare').textContent = `Compare saved (${marked('saved')})`

  const focused = document.activeElement?.closest?.('#listings .card')
  const action = document.activeElement?.dataset.action
  const position = focused ? [...$('listings').children].indexOf(focused) : -1
  const empty = show === 'saved' && !marked('saved') ? 'Nothing saved yet. Press Save on a building to add it.' : 'No buildings match.'
  $('listings').replaceChildren(...(visible.length ? visible.map(listCard) : [el('li', 'empty', empty)]))
  if (focused) {
    // Keep the keyboard's place. When the card has gone, move to the one that took its spot.
    const same = cardFor(focused.dataset.name)
    const next = same ?? $('listings').children[Math.min(position, visible.length - 1)]
    const target = (same && action && same.querySelector(`[data-action=${action}]`)) || next?.querySelector('.name') || form.elements.show
    target.focus({ preventScroll: true })
  }
  map?.show(visible, selected, new Set(listings.filter((l) => shortlist[l.name]?.mark === 'saved').map((l) => l.name)))
  map?.setPicking(picking)
  renderPeek(visible.find((l) => l.name === selected))
  if ($('compare-box').open) renderCompare()
  saveLink()
}

const cardFor = (name) => [...$('listings').children].find((c) => c.dataset.name === name)
const showCard = (name) => cardFor(name)?.scrollIntoView({ block: 'nearest' })

/** Wider screens can hide the list to give the map the whole page. */
function setListHidden(hidden) {
  document.body.classList.toggle('list-hidden', hidden)
  $('toggle-list').textContent = hidden ? 'Show list' : 'Hide list'
  $('toggle-list').setAttribute('aria-expanded', String(!hidden))
  try {
    if (hidden) localStorage.setItem(LIST_KEY, '1')
    else localStorage.removeItem(LIST_KEY)
  } catch { /* Storage is off: the choice lasts until the page closes. */ }
}

function listWasHidden() {
  try {
    return localStorage.getItem(LIST_KEY) === '1'
  } catch {
    return false
  }
}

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
  show = e.show.value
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
addEventListener('storage', (e) => {
  if (e.key !== SHORTLIST_KEY && e.key !== null) return
  shortlist = readShortlist()
  render()
})
$('set-point').addEventListener('click', () => {
  picking = !picking
  if (picking) setScreen('map')
  render()
})
$('clear-point').addEventListener('click', () => {
  savePoint(null)
  if (filters.sort === 'distance') filters.sort = DEFAULTS.sort
  fillForm()
  render()
})

for (const b of $('screens').children) b.addEventListener('click', () => setScreen(b.value))
$('compare').addEventListener('click', () => {
  renderCompare()
  $('compare-box').showModal()
})
$('compare-close').addEventListener('click', () => $('compare-box').close())

$('toggle-list').addEventListener('click', () => {
  setListHidden(!document.body.classList.contains('list-hidden'))
  if (selected) showCard(selected)
})

setScreen('map')
setListHidden(listWasHidden())
fillForm()
$('more').open = toParams({ ...filters, sort: DEFAULTS.sort }).size > 0
const setStatus = (text) => { $('map-status').textContent = text }
try {
  map = createMap({
    listings, view, setStatus,
    labelOf: (l) => pinLabel(l, today),
    clearOf: $('layers'),
    onPick(name) {
      pick(name)
      if (!selected) return
      showCard(name)
      map.liftAbove(listings.find((l) => l.name === name), $('peek'))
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
  map.fit()
} catch (err) {
  console.error(err)
  setStatus('This browser couldn’t start the map. The list still works.')
  $('set-point').disabled = true
  $('layers').hidden = true
  setScreen('list')
  setListHidden(false)
  $('toggle-list').hidden = true
}
render()
if (selected) showCard(selected)
